'use client';

import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { Button } from '../ui/button';
import { cn } from '@/lib/utils';
import { AlertCircle, FileText, Loader2, Sparkles, UploadCloud, X } from 'lucide-react';

interface UploadFormInputProps {
    onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
    isLoading: boolean;
    selectedFile: File | null;
    onFileSelect: (file: File | null) => void;
    validationError?: string | null;
}

function formatBytes(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const UploadFormInput = forwardRef<HTMLFormElement, UploadFormInputProps>(
    ({ onSubmit, isLoading, selectedFile, onFileSelect, validationError }, ref) => {
        const formInnerRef = useRef<HTMLFormElement>(null);
        const fileInputRef = useRef<HTMLInputElement>(null);
        const [isDragging, setIsDragging] = useState(false);

        useImperativeHandle(ref, () => formInnerRef.current as HTMLFormElement);

        const syncInputFile = (file: File | null) => {
            onFileSelect(file);
            if (!file && fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        };

        const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            const file = e.target.files?.[0] ?? null;
            onFileSelect(file);
        };

        const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
            e.preventDefault();
            e.stopPropagation();
            setIsDragging(false);
            if (isLoading) return;

            const file = e.dataTransfer.files?.[0] ?? null;
            if (file && fileInputRef.current) {
                try {
                    const dt = new DataTransfer();
                    dt.items.add(file);
                    fileInputRef.current.files = dt.files;
                } catch {
                    // Fallback: selectedFile state still holds the dropped file
                }
            }
            onFileSelect(file);
        };

        return (
            <form
                ref={formInnerRef}
                onSubmit={onSubmit}
                className="flex flex-col gap-5"
                noValidate
            >
                <div
                    role="button"
                    tabIndex={isLoading ? -1 : 0}
                    aria-label="Drop a PDF file here or click to browse"
                    aria-disabled={isLoading}
                    onClick={() => !isLoading && fileInputRef.current?.click()}
                    onKeyDown={(e) => {
                        if (!isLoading && (e.key === 'Enter' || e.key === ' ')) {
                            e.preventDefault();
                            fileInputRef.current?.click();
                        }
                    }}
                    onDragEnter={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        if (!isLoading) setIsDragging(true);
                    }}
                    onDragOver={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        if (!isLoading) setIsDragging(true);
                    }}
                    onDragLeave={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setIsDragging(false);
                    }}
                    onDrop={handleDrop}
                    className={cn(
                        'group relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40',
                        isDragging
                            ? 'border-rose-500 bg-rose-50/70'
                            : 'border-slate-300 bg-slate-50/60 hover:border-rose-300 hover:bg-white',
                        isLoading && 'pointer-events-none opacity-60'
                    )}
                >
                    <input
                        ref={fileInputRef}
                        type="file"
                        id="file"
                        name="file"
                        accept="application/pdf,.pdf"
                        disabled={isLoading}
                        onChange={handleInputChange}
                        className="sr-only"
                    />

                    <span
                        className={cn(
                            'flex h-12 w-12 items-center justify-center rounded-2xl border transition-colors',
                            isDragging
                                ? 'border-rose-200 bg-rose-600 text-white'
                                : 'border-slate-200 bg-white text-rose-600 shadow-2xs group-hover:border-rose-200 group-hover:bg-rose-50'
                        )}
                    >
                        <UploadCloud className="h-6 w-6" />
                    </span>

                    <p className="mt-4 text-sm font-semibold text-slate-900 sm:text-base">
                        {isDragging ? 'Drop your PDF here' : 'Drag and drop your PDF here'}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                        or{' '}
                        <span className="font-semibold text-rose-600 underline underline-offset-2">
                            browse from your computer
                        </span>
                    </p>
                    <p className="mt-3 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-medium text-slate-500">
                        PDF format only · Max 32MB
                    </p>
                </div>

                {/* Selected File Preview */}
                {selectedFile && (
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3">
                        <div className="flex min-w-0 items-center gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                                <FileText className="h-4 w-4" />
                            </span>
                            <div className="min-w-0">
                                <p
                                    className="truncate text-sm font-semibold text-slate-900"
                                    title={selectedFile.name}
                                >
                                    {selectedFile.name}
                                </p>
                                <p className="font-mono text-xs text-slate-500">
                                    {formatBytes(selectedFile.size)}
                                </p>
                            </div>
                        </div>

                        {!isLoading && (
                            <button
                                type="button"
                                onClick={() => syncInputFile(null)}
                                aria-label="Remove selected file"
                                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        )}
                    </div>
                )}

                {/* Validation Error */}
                {validationError && (
                    <div
                        role="alert"
                        className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
                    >
                        <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                        <span>{validationError}</span>
                    </div>
                )}

                <Button
                    type="submit"
                    disabled={isLoading || !selectedFile}
                    className="h-11 w-full rounded-xl bg-rose-600 text-sm font-semibold text-white shadow-sm shadow-rose-500/20 transition-all hover:bg-rose-700 disabled:opacity-50"
                >
                    {isLoading ? (
                        <span className="inline-flex items-center gap-2">
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Processing PDF...</span>
                        </span>
                    ) : (
                        <span className="inline-flex items-center gap-2">
                            <Sparkles className="h-4 w-4" />
                            <span>Generate AI Summary</span>
                        </span>
                    )}
                </Button>
            </form>
        );
    }
);

UploadFormInput.displayName = 'UploadFormInput';

export default UploadFormInput;
