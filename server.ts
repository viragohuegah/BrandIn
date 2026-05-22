import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Gemini Proxy Endpoint
app.post("/api/gemini", async (req, res) => {
  const { model: modelName, contents, generationConfig, systemInstruction } = req.body;

  const currentApiKey = process.env.GEMINI_API_KEY;
  if (!currentApiKey) {
    return res.status(500).json({ 
      error: "GEMINI_API_KEY is not configured on the server. Please add or update it via the Settings menu." 
    });
  }

  const genAI = new GoogleGenAI({
    apiKey: currentApiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  try {
    const response = await genAI.models.generateContent({
      model: modelName,
      contents,
      config: {
        systemInstruction,
        ...generationConfig
      }
    });

    res.json({ 
      candidates: response.candidates,
      usageMetadata: response.usageMetadata,
      text: response.text 
    });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    
    const errorStr = JSON.stringify(error) || "";
    let errorMessage = error.message || "Failed to generate content";
    let statusCode = 500;

    const isExpiredOrInvalid = 
      errorMessage.includes("expired") || 
      errorMessage.includes("API key") || 
      errorMessage.includes("API_KEY_INVALID") ||
      errorStr.includes("expired") || 
      errorStr.includes("API key") || 
      errorStr.includes("API_KEY_INVALID");

    // Check for specific error types or messages
    if (isExpiredOrInvalid) {
      errorMessage = "Your Gemini API key has expired or is invalid. Please update it in the Settings menu.";
      statusCode = 401;
    } else if (errorMessage.includes("quota") || errorMessage.includes("429") || errorStr.includes("quota")) {
      errorMessage = "Gemini API quota exceeded. Please try again later or check your billing status.";
      statusCode = 429;
    } else if (errorMessage.includes("permission") || errorMessage.includes("denied") || errorStr.includes("permission")) {
      errorMessage = "Gemini API access denied. Ensure your API key has the necessary permissions.";
      statusCode = 403;
    }

    res.status(statusCode).json({ error: errorMessage });
  }
});

async function startServer() {
  const isDev = process.env.NODE_ENV !== "production" && process.env.VITE_DEV === "true";
  
  if (isDev) {
    try {
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: "spa",
      });
      app.use(vite.middlewares);
      console.log("Vite middleware loaded");
    } catch (e) {
      console.error("Failed to load Vite middleware, falling back to static:", e);
      serveStatic();
    }
  } else {
    serveStatic();
  }

  function serveStatic() {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Static file serving loaded");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
