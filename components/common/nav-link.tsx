'use client';

import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavLink({
    href,
    children,
    className,
    onClick,
}: {
    href: string;
    children: React.ReactNode;
    className?: string;
    onClick?: () => void;
}) {
    const pathName = usePathname();
    const isHashLink = href.includes("#");
    const isActive =
        !isHashLink &&
        (href === "/"
            ? pathName === "/"
            : pathName === href || pathName.startsWith(`${href}/`));

    return (
        <Link
            href={href}
            onClick={onClick}
            className={cn(
                "rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors duration-150 hover:bg-slate-100/80 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40",
                isActive && "bg-rose-50 text-rose-600 hover:bg-rose-50 hover:text-rose-700",
                className
            )}
        >
            {children}
        </Link>
    );
}
