import { useState, type ChangeEvent } from "react";
import { extractWordsFromPdf } from "../utils/pdfExtract";

type UploadProps = {
  onLoaded: (words: string[], documentId: string, fileName: string) => void;
  onError: (message: string) => void;
  onLoadingChange: (loading: boolean) => void;
};

export default function Upload({
  onLoaded,
  onError,
  onLoadingChange,
}: UploadProps) {
  const [fileName, setFileName] = useState("");

  const handleChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    onError("");
    onLoadingChange(true);

    try {
      const words = await extractWordsFromPdf(file);
      const documentId = `${file.name}${file.size}`;
      onLoaded(words, documentId, file.name);
      if (words.length === 0) {
        onError("This PDF contains no readable text.");
      }
    } catch {
      onError("Failed to read PDF. Please try another file.");
    } finally {
      onLoadingChange(false);
      event.target.value = "";
    }
  };

  return (
    <label className="inline-flex cursor-pointer items-center rounded-md border border-slate-500 px-4 py-2 text-sm font-medium text-slate-100 transition hover:border-slate-200">
      Upload PDF
      <input type="file" accept="application/pdf" className="hidden" onChange={handleChange} />
      {fileName ? <span className="ml-3 max-w-48 truncate text-slate-300">{fileName}</span> : null}
    </label>
  );
}
