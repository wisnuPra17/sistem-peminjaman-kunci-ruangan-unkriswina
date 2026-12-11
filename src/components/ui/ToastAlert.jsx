"use client";

import { useEffect } from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";

export default function ToastAlert({ feedback, onClose, duration = 4000 }) {
  useEffect(() => {
    if (!feedback || !onClose) return;

    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [feedback, onClose, duration]);

  if (!feedback) return null;

  const isError = feedback.type === "error";

  return (
    <div
      role={isError ? "alert" : "status"}
      aria-live="polite"
      className={`fixed top-5 right-5 z-50 max-w-sm w-[calc(100%-2.5rem)] sm:w-auto bg-white border rounded-xl p-4 shadow-lg flex items-start gap-3 transition-all duration-300 ${
        isError
          ? "border-red-200 border-l-4 border-l-red-600"
          : "border-green-200 border-l-4 border-l-green-600"
      }`}
    >
      <div
        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
          isError ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"
        }`}
      >
        {isError ? (
          <AlertCircle className="w-5 h-5" />
        ) : (
          <CheckCircle2 className="w-5 h-5" />
        )}
      </div>

      <div className="flex-1 pr-1">
        <p
          className={`text-xs font-bold ${
            isError ? "text-red-800" : "text-green-800"
          }`}
        >
          {isError ? "Terjadi Kesalahan" : "Berhasil"}
        </p>
        <p className="text-xs text-ink-secondary mt-0.5 leading-relaxed">
          {feedback.message}
        </p>
      </div>

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-lg text-slate-400 hover:text-ink-primary hover:bg-slate-100 transition-colors"
          aria-label="Tutup notifikasi"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
