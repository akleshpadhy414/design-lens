import { useRef, useState } from "react";
import { Upload, ArrowRight, SkipForward, Loader2, FileText } from "lucide-react";
import { extractPdfText } from "../lib/api.js";

export default function PrdUpload({ prdText, setPrdText, onNext }) {
  const canProceed = prdText.trim().length > 20;
  const fileInputRef = useRef(null);
  const [pdfState, setPdfState] = useState({
    status: "idle", // "idle" | "extracting" | "done" | "error"
    fileName: null,
    pages: null,
    error: null,
  });

  async function handlePdfChange(e) {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow picking the same file again later
    if (!file) return;
    if (!/\.pdf$/i.test(file.name) && file.type !== "application/pdf") {
      setPdfState({ status: "error", fileName: file.name, pages: null, error: "That doesn't look like a PDF." });
      return;
    }
    setPdfState({ status: "extracting", fileName: file.name, pages: null, error: null });
    try {
      const { text, pages } = await extractPdfText(file);
      setPrdText(text);
      setPdfState({ status: "done", fileName: file.name, pages, error: null });
    } catch (err) {
      setPdfState({ status: "error", fileName: file.name, pages: null, error: err.message || "Couldn't read this PDF." });
    }
  }

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Start with context
        </h2>
        <p className="text-gray-500">
          Paste your PRD, spec, or requirements doc for a more targeted review.
          Or skip to review designs based on visual principles alone.
        </p>
      </div>

      <div className="relative">
        <textarea
          value={prdText}
          onChange={(e) => setPrdText(e.target.value)}
          placeholder={`Paste your PRD content here...\n\nInclude:\n• Problem statement and goals\n• Feature requirements (P0/P1/P2)\n• User flows and edge cases\n• Success metrics`}
          className="w-full h-64 p-4 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none resize-none text-sm text-gray-800 bg-white transition-all placeholder-gray-300"
        />
        <div className="absolute bottom-3 right-3 text-xs text-gray-300">
          {prdText.length} characters
        </div>
      </div>

      <div className="mt-4 flex items-center gap-3 flex-wrap">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={pdfState.status === "extracting"}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
            pdfState.status === "extracting"
              ? "text-gray-400 bg-gray-50 border-gray-200 cursor-wait"
              : "text-gray-700 bg-white border-gray-200 hover:bg-gray-50"
          }`}
        >
          {pdfState.status === "extracting" ? (
            <>
              <Loader2 size={16} className="animate-spin" /> Extracting…
            </>
          ) : (
            <>
              <Upload size={16} /> Upload PDF
            </>
          )}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf,.pdf"
          onChange={handlePdfChange}
          className="hidden"
        />
        {pdfState.status === "done" && (
          <span className="inline-flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-1 rounded-md">
            <FileText size={12} />
            <span className="truncate max-w-[260px]" title={pdfState.fileName}>
              {pdfState.fileName}
            </span>
            {pdfState.pages != null && <span className="text-emerald-500">· {pdfState.pages} pages</span>}
          </span>
        )}
        {pdfState.status === "error" && (
          <span className="text-xs text-red-600 bg-red-50 border border-red-200 px-2 py-1 rounded-md">
            {pdfState.error}
          </span>
        )}
      </div>

      <div className="mt-8 flex justify-end items-center gap-4">
        <button
          onClick={onNext}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-blue-600 transition-colors"
        >
          <SkipForward size={14} /> Skip — review designs only
        </button>
        <button
          onClick={() => canProceed && onNext()}
          disabled={!canProceed}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${
            canProceed
              ? "bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-200"
              : "bg-gray-100 text-gray-400 cursor-not-allowed"
          }`}
        >
          Next: Add Designs <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
