// Updated to compatible model names. Note: Image generation models (nano banana series) 
// usually require a paid API key on some projects.
export const MODELS = {
  text: "gemini-3.5-flash",
  image: "gemini-2.5-flash-image", 
  pro: "gemini-3.5-flash"
};

interface GeminiResponse {
  candidates: any[];
  usageMetadata?: any;
  text?: string;
}

export const ai = {
  models: {
    generateContent: async (params: {
      model: string;
      contents: any;
      config?: any;
      systemInstruction?: any;
    }): Promise<GeminiResponse> => {
      const response = await fetch("/api/gemini", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: params.model,
          contents: params.contents,
          generationConfig: params.config,
          systemInstruction: params.systemInstruction,
        }),
      });

      if (!response.ok) {
        let errMsg = "Failed to generate content";
        try {
          const text = await response.text();
          try {
            const errorObj = JSON.parse(text);
            errMsg = errorObj.error || text || errMsg;
          } catch {
            errMsg = text || errMsg;
          }
        } catch (e) {
          // ignore
        }
        throw new Error(errMsg);
      }

      return response.json();
    },
  },
};
