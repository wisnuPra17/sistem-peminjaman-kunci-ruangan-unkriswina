'use client';

import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export default function ToastAlert({ feedback, onClose }) {
  if (!feedback?.message) return null;

  const isSuccess = feedback.type === 'success';

  return (
    <div
      role="alert"
      className={`mb-5 flex items-center justify-between gap-3 px-4 py-3.5 rounded-xl border text-sm font-medium shadow-soft ${
        isSuccess
          ? 'bg-green-50 border-green-200 text-green-800'
          : 'bg-red-50 border-red-200 text-red-800'
      }`}
    >
      <div className="flex items-center gap-2.5">
        {isSuccess ? (
          <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
        ) : (
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
        )}
        <span>{feedback.message}</span>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-lg hover:bg-black/5 transition-colors"
          aria-label="Tutup notifikasi"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
