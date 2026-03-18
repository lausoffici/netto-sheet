'use client';

import { useState } from 'react';
import FileUpload from '@/components/FileUpload';
import DiffReview from '@/components/DiffReview';
import { DiffResult } from '@/lib/types';

interface UploadResponse {
  filename: string;
  date: string;
  total_parsed: number;
  diff: DiffResult;
}

export default function UploadPage() {
  const [uploading, setUploading] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [result, setResult] = useState<UploadResponse | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async (file: File) => {
    setUploading(true);
    setError(null);
    setSuccess(null);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Error al procesar el PDF');
        return;
      }

      setResult(data);
    } catch {
      setError('Error de conexión');
    } finally {
      setUploading(false);
    }
  };

  const handleConfirm = async () => {
    if (!result) return;
    setConfirming(true);
    setError(null);

    try {
      const res = await fetch('/api/upload/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: result.filename }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Error al aplicar cambios');
        return;
      }

      setSuccess(`Se cargaron ${data.product_count} productos correctamente.`);
      setResult(null);
    } catch {
      setError('Error de conexión');
    } finally {
      setConfirming(false);
    }
  };

  const handleCancel = () => {
    setResult(null);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Subir Lista de Precios</h1>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg">
          {success}
        </div>
      )}

      {!result && <FileUpload onUpload={handleUpload} loading={uploading} />}

      {result && (
        <div className="bg-white rounded-lg border p-6">
          <div className="mb-4">
            <span className="text-sm text-gray-500">Fecha de la lista: </span>
            <span className="font-medium">{result.date}</span>
          </div>
          <DiffReview
            diff={result.diff}
            totalParsed={result.total_parsed}
            onConfirm={handleConfirm}
            onCancel={handleCancel}
            loading={confirming}
          />
        </div>
      )}
    </div>
  );
}
