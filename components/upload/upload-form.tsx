'use client';

import React, { useRef, useState } from 'react';
import UploadFormInput from './upload-form-input';
import { z } from "zod";
import { generateReactHelpers } from '@uploadthing/react';
import { OurFileRouter } from '@/app/api/uploadthing/core';
import { toast } from 'sonner';
import { generatePdfSummary, storePdfSummaryction } from '@/actions/upload-action';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const { useUploadThing } = generateReactHelpers<OurFileRouter>();

const MAX_FILE_SIZE_BYTES = 32 * 1024 * 1024; // 32MB matching UploadThing core.ts

const schema = z.object({
  file: z
    .instanceof(File, { message: "Please select a valid PDF file" })
    .refine((file) => file.size > 0, {
      message: "Selected file is empty",
    })
    .refine((file) => file.size <= MAX_FILE_SIZE_BYTES, {
      message: "File size must be 32MB or less",
    })
    .refine(
      (file) =>
        file.type === "application/pdf" ||
        file.name.toLowerCase().endsWith(".pdf"),
      { message: "Only PDF files are supported" }
    ),
});

type ProcessingStep = "idle" | "uploading" | "extracting" | "saving" | "done";

const STEPS: Array<{ key: ProcessingStep; label: string }> = [
  { key: "uploading", label: "Uploading PDF securely" },
  { key: "extracting", label: "Extracting text & generating AI summary" },
  { key: "saving", label: "Saving summary to your workspace" },
];

function UploadForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [step, setStep] = useState<ProcessingStep>("idle");
  const [uploadProgress, setUploadProgress] = useState<number>(0);

  const router = useRouter();
  const isLoading = step !== "idle" && step !== "done";

  const { startUpload } = useUploadThing('pdfUploader', {
    onUploadProgress: (progress) => {
      setUploadProgress(progress);
    },
    onClientUploadComplete: () => {
      setUploadProgress(100);
      toast.success("PDF uploaded");
    },
    onUploadError: (err: Error) => {
      toast.error(err.message || "Failed to upload PDF");
    },
    onUploadBegin: (fileName: string) => {
      toast.info(`Uploading ${fileName}...`);
    },
  });

  const handleFileSelect = (file: File | null) => {
    setSelectedFile(file);
    if (!file) {
      setValidationError(null);
      return;
    }
    const parsed = schema.safeParse({ file });
    if (!parsed.success) {
      setValidationError(
        parsed.error.flatten().fieldErrors.file?.[0] ?? "Invalid PDF file"
      );
    } else {
      setValidationError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isLoading) return;

    const formData = new FormData(e.currentTarget);
    const inputFile = formData.get('file') as File | null;
    const file =
      selectedFile || (inputFile && inputFile.size > 0 ? inputFile : null);

    if (!file) {
      const msg = "Please choose a PDF file to upload";
      setValidationError(msg);
      toast.error(msg);
      return;
    }

    const validatedFields = schema.safeParse({ file });
    if (!validatedFields.success) {
      const msg =
        validatedFields.error.flatten().fieldErrors.file?.[0] ?? "Invalid PDF file";
      setValidationError(msg);
      toast.error(msg);
      return;
    }

    setValidationError(null);
    setUploadProgress(0);
    setStep("uploading");

    try {
      const resp = await startUpload([file]);

      if (!resp || resp.length === 0) {
        toast.error("File upload failed. Please try again.");
        setStep("idle");
        return;
      }

      setStep("extracting");
      const result = await generatePdfSummary(resp);
      const { data = null, message = null } = result || {};

      if (!data || !data.summary) {
        toast.error(message ?? "Failed to generate summary. Please try again.");
        setStep("idle");
        return;
      }

      setStep("saving");
      const storeResult = await storePdfSummaryction({
        fileUrl: resp[0]?.ufsUrl ?? "",
        summary:
          typeof data.summary === 'string'
            ? data.summary
            : JSON.stringify(data.summary),
        title: data.title,
        fileName: file.name,
      });

      if (storeResult?.data?.id) {
        setStep("done");
        toast.success("Summary generated and saved!");
        formRef.current?.reset();
        setSelectedFile(null);
        router.push(`/summaries/${storeResult.data.id}`);
      } else {
        toast.error(storeResult?.message ?? "Failed to save PDF summary");
        setStep("idle");
      }
    } catch (error) {
      console.error("Upload processing error:", error);
      toast.error("An unexpected error occurred while processing your PDF.");
      setStep("idle");
    }
  };

  const activeIdx = STEPS.findIndex((s) => s.key === step);

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs sm:p-7">
      <UploadFormInput
        ref={formRef}
        isLoading={isLoading}
        selectedFile={selectedFile}
        onFileSelect={handleFileSelect}
        validationError={validationError}
        onSubmit={handleSubmit}
      />

      {step !== "idle" && (
        <div
          aria-live="polite"
          className="mt-6 space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
            <span>Processing Document</span>
            {step === "uploading" && (
              <span className="font-mono text-rose-600">{uploadProgress}%</span>
            )}
          </div>

          {step === "uploading" && (
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-rose-600 transition-all duration-200"
                style={{ width: `${Math.max(5, uploadProgress)}%` }}
              />
            </div>
          )}

          <ol className="space-y-2.5">
            {STEPS.map((item, idx) => {
              const isDone = step === "done" || idx < activeIdx;
              const isCurrent = idx === activeIdx && step !== "done";

              return (
                <li
                  key={item.key}
                  className={cn(
                    "flex items-center gap-2.5 text-xs font-medium",
                    isDone
                      ? "text-emerald-700"
                      : isCurrent
                        ? "text-slate-950"
                        : "text-slate-400"
                  )}
                >
                  {isDone ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  ) : isCurrent ? (
                    <Loader2 className="h-4 w-4 shrink-0 animate-spin text-rose-600" />
                  ) : (
                    <span className="h-4 w-4 shrink-0 rounded-full border border-slate-300 bg-white" />
                  )}
                  <span>{item.label}</span>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </div>
  );
}

export default UploadForm;
