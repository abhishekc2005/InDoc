import { FileText, Upload } from 'lucide-react';
import Link from 'next/link';
import React from 'react';
import { Button } from '../../ui/button';

const EmptySummaryState = () => {
    return (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center shadow-2xs">
            <div className="mx-auto flex max-w-md flex-col items-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-100 bg-rose-50 text-rose-600">
                    <FileText className="h-7 w-7" />
                </span>
                <h3 className="mt-5 text-lg font-bold text-slate-950">
                    No summaries yet
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Upload your first PDF document to generate a clean, structured AI summary
                    in seconds.
                </p>
                <Button
                    asChild
                    className="mt-6 h-10 rounded-xl bg-rose-600 px-5 text-white hover:bg-rose-700"
                >
                    <Link href="/upload" className="inline-flex items-center gap-2">
                        <Upload className="h-4 w-4" />
                        <span>Create Your First Summary</span>
                    </Link>
                </Button>
            </div>
        </div>
    );
};

export default EmptySummaryState;
