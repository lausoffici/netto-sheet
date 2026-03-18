'use client';

import { useState, useCallback } from 'react';
import { UploadCloud, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface FileUploadProps {
  onUpload: (file: File) => void;
  loading: boolean;
}

export default function FileUpload({ onUpload, loading }: FileUploadProps) {
  const [dragOver, setDragOver] = useState(false);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file?.name.endsWith('.pdf')) {
        onUpload(file);
      }
    },
    [onUpload]
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onUpload(file);
  };

  return (
    <div
      onDragOver={e => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      className={cn(
        'border-2 border-dashed rounded-xl p-12 text-center transition-colors',
        dragOver
          ? 'border-primary bg-primary/5'
          : 'border-muted-foreground/25 hover:border-muted-foreground/50',
        loading && 'opacity-50 pointer-events-none'
      )}
    >
      {loading ? (
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-sm">Procesando PDF...</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <div className="p-4 bg-muted rounded-full">
            <UploadCloud className="w-8 h-8 text-muted-foreground" />
          </div>
          <div>
            <p className="font-medium text-foreground">Arrastrá el PDF aquí</p>
            <p className="text-sm text-muted-foreground mt-1">o hacé clic para seleccionar</p>
          </div>
          <Button asChild variant="secondary">
            <label className="cursor-pointer">
              Seleccionar archivo
              <input
                type="file"
                accept=".pdf"
                onChange={handleChange}
                className="hidden"
              />
            </label>
          </Button>
        </div>
      )}
    </div>
  );
}
