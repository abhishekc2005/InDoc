import BgGradient from "@/components/common/bg-gradient";
import SourceInfo from "@/components/summaries/source-info";
import { SummaryHeader } from "@/components/summaries/summary-detail/summary-header";
import { SummaryViewer } from "@/components/summaries/summary-detail/summary-viewer";
import { getSummaryById } from "@/lib/summaries";
import { notFound } from "next/navigation";

export default async function SummaryPage(props: {
    params: Promise<{ id: string }>;
}) {
    const params = await props.params;
    const id = params.id;

    const summary = await getSummaryById(id);

    if (!summary) {
        return notFound();
    }

    const { title, summary_text, file_name, word_count, created_at, original_file_url } =
        summary;

    const parsedWordCount = Number(word_count || 0);
    const readingTime = Math.max(1, Math.ceil(parsedWordCount / 200));

    return (
        <div className="relative isolate min-h-[calc(100vh-4rem)] bg-slate-50/50">
            <BgGradient className="opacity-45" />

            <div className="container mx-auto max-w-4xl py-8 sm:py-12">
                <div className="flex flex-col gap-6">
                    <SummaryHeader
                        title={title || "Document Summary"}
                        createdAt={created_at}
                        readingTime={readingTime}
                        wordCount={parsedWordCount}
                    />

                    {file_name && (
                        <SourceInfo
                            fileName={file_name}
                            originalFileUrl={original_file_url}
                            title={title || "Document Summary"}
                            summaryText={summary_text}
                            createdAt={created_at}
                        />
                    )}

                    <SummaryViewer summary={summary_text} />
                </div>
            </div>
        </div>
    );
}
