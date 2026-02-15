type ReaderProps = {
  words: string[];
  currentIndex: number;
  chunkSize: number;
};

export default function Reader({ words, currentIndex, chunkSize }: ReaderProps) {
  const chunk = words.slice(currentIndex, currentIndex + chunkSize).join(" ");
  return (
    <div className="flex min-h-[40vh] items-center justify-center rounded-xl border border-slate-800 bg-slate-900/60 px-6 py-10">
      <p className="text-center text-3xl font-semibold leading-snug text-slate-50 sm:text-5xl md:text-6xl">
        {chunk || "Upload a PDF to start reading"}
      </p>
    </div>
  );
}
