import React, { useState } from 'react';
import { SearchBox } from '@mapbox/search-js-react';
import { Input } from '@/components/ui/input';
import { MapPin } from 'lucide-react';

const ACCESS_TOKEN = process.env.MAPBOX_ACCESS_TOKEN || '';
const hasValidKey = Boolean(ACCESS_TOKEN) && ACCESS_TOKEN !== 'YOUR_MAPBOX_TOKEN';

interface AutocompleteProps {
  value: string;
  onChange: (value: string, latitude?: number, longitude?: number) => void;
  placeholder?: string;
  className?: string;
}

export function MapboxAutocomplete({ value, onChange, placeholder, className }: AutocompleteProps) {
  const [inputValue, setInputValue] = useState(value);

  const handleRetrieve = (res: any) => {
    const feature = res?.features?.[0];
    const address = feature?.properties?.full_address;
    const coords = feature?.geometry?.coordinates; // [lng, lat]
    
    if (address) {
      onChange(address, coords?.[1], coords?.[0]);
      setInputValue(address);
    }
  };

  if (!hasValidKey) {
    return (
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={className}
      />
    );
  }

  return (
    <div className="w-full relative mapbox-search-container">
      <SearchBox 
        accessToken={ACCESS_TOKEN}
        onRetrieve={handleRetrieve}
        value={inputValue}
        onChange={(val) => {
           setInputValue(val);
           onChange(val);
        }}
        placeholder={placeholder}
        theme={{
          variables: {
            fontFamily: 'inherit',
            unit: '14px',
            borderRadius: '12px',
            border: '1px solid #e5e7eb',
            boxShadow: 'none',
          }
        }}
      />
    </div>
  );
}

export function MapboxWrapper({ children }: { children: React.ReactNode }) {
  if (!hasValidKey) {
    return (
      <div className="space-y-4">
        {children}
        <div className="p-4 bg-zinc-50 rounded-2xl border border-dashed border-zinc-200 text-center">
          <p className="text-[10px] text-muted-foreground font-medium">To enable address autocomplete, add <code>MAPBOX_ACCESS_TOKEN</code> in Settings &gt; Secrets.</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {children}
    </>
  );
}
