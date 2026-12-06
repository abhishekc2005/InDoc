import { MotionDiv } from "@/components/common/motion-wrapper";
import { containerVariants, itemVariants } from "@/utils/constants";
import { parseEmojiPoint, parsePoint } from "@/utils/summary-helper";

const EmojiPoint = ({ point }: { point: string }) => {
    const { emoji, text } = parseEmojiPoint(point);

    return (
        <MotionDiv
            variants={itemVariants}
            className="group relative rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 transition-all duration-150 hover:border-rose-200/80 hover:bg-white hover:shadow-xs"
        >
            <div className="flex items-start gap-3">
                {emoji && (
                    <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200/70 bg-white text-base shadow-2xs"
                        aria-hidden="true"
                    >
                        {emoji}
                    </span>
                )}
                <p className="pt-0.5 text-sm leading-relaxed text-slate-700 sm:text-base break-words">
                    {text}
                </p>
            </div>
        </MotionDiv>
    );
};

const RegularPoint = ({ point }: { point: string }) => {
    const cleanText = point.replace(/^[-•*]\s*/, "").trim();
    return (
        <MotionDiv
            variants={itemVariants}
            className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 text-sm leading-relaxed text-slate-700 transition-all duration-150 hover:border-slate-300 hover:bg-white sm:text-base break-words"
        >
            {cleanText}
        </MotionDiv>
    );
};

const ContentSection = ({
    points,
}: {
    title?: string;
    points: string[];
}) => {
    if (!points || points.length === 0) {
        return (
            <p className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                No details available for this section.
            </p>
        );
    }

    return (
        <MotionDiv
            variants={containerVariants}
            key={points.join("")}
            initial="hidden"
            animate="visible"
            className="space-y-3"
        >
            {points.map((point, index) => {
                const { isMainPoint, hasEmoji } = parsePoint(point);

                if (hasEmoji || isMainPoint) {
                    return <EmojiPoint key={`point-${index}`} point={point} />;
                }
                return <RegularPoint key={`point-${index}`} point={point} />;
            })}
        </MotionDiv>
    );
};

export default ContentSection;
