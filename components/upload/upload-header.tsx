import { Sparkles } from "lucide-react";

function UploadHeader() {
    return (
        <div className="flex flex-col gap-2">
            <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
                <Sparkles className="h-3.5 w-3.5 text-rose-500" />
                <span>AI Document Studio</span>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                Upload your PDF
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                Drop any PDF document up to 32MB. InDoc extracts the text and generates a
                structured, slide-by-slide summary you can read, copy, or export.
            </p>
        </div>
    );
}

export default UploadHeader;
