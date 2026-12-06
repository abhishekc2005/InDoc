import { cn } from "@/lib/utils";

export default function BgGradient({
    className,
}: {
    className?: string;
}) {
    return (
        <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-56"
        >
            <div
                className={cn(
                    "relative left-1/2 aspect-[1155/678] w-[36rem] -translate-x-1/2 rotate-[20deg] bg-linear-to-tr from-rose-200/45 via-orange-100/35 to-slate-200/40 opacity-70 sm:w-[70rem]",
                    className
                )}
            />
        </div>
    );
}
