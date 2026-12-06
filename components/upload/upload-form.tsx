'use client'

import React, { useRef, useState } from 'react'
import UploadFormInput from './upload-form-input'
import { z } from "zod"
import { generateReactHelpers } from '@uploadthing/react';
import { OurFileRouter } from '@/app/api/uploadthing/core';
import { toast } from 'sonner';
import { generatePdfSummary, storePdfSummaryction } from '@/actions/upload-action';
import { useRouter } from 'next/navigation';

const { useUploadThing } = generateReactHelpers<OurFileRouter>();

const schema = z.object({
  file: z
    .instanceof(File, { message: "Invalid file" })
    .refine((file) => file.size <= 20 * 1024 * 11024, {
      message: 'File size must be less than 20MB',
    })
    .refine((file) => file.type.startsWith('application/pdf'), { message: 'File must be a PDF' })

})


function UploadForm() {


  const formRef = useRef<HTMLFormElement>(null);

  const [isLoading, setIsloading] = useState(false);

  const router = useRouter();

  const { startUpload } = useUploadThing('pdfUploader', {
    onClientUploadComplete: () => {
      toast("Uploaded Successfully")
    },
    onUploadError: (err: Error) => {
      console.log("Error occurred while uploading", err);
      toast.error(err.message)
    },
    onUploadBegin: (file: string) => {
      toast.success(`Uploading ${file}`)
    },
  });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {



    // Prevent default form submission behavior
    e.preventDefault();


    try {

      setIsloading(true);

      // Get the file from the form data
      const formData = new FormData(e.currentTarget);
      const file = formData.get('file') as File;

      // Validate the file using Zod schema
      const validatedFields = schema.safeParse({ file });
      if (!validatedFields.success) {
        toast.error(validatedFields.error.flatten().fieldErrors.file?.[0] ?? 'Invalid file ');
        console.log(validatedFields.error.flatten().fieldErrors.file?.[0] ?? 'Invalid file ');
        setIsloading(false)
        return;
      }

      // If validation passes, upload the file using UploadThing
      const resp = await startUpload([file]);

      console.log("This is resp ", resp)

      if (!resp) {
        toast.error("Something went wrong")
        setIsloading(false);
        return;
      }

      //parse teh pdf using lang chain
      const result = await generatePdfSummary(resp)
      const { data = null, message = null } = result || {};
      if (!data) {
        toast.error(message ?? "Failed to generate summary")
        setIsloading(false)
        return
      }

      if (data) {
        toast.success(`Uploading this: ${file.name}`)
        formRef.current?.reset();

        console.log("This is data after parsign the data ", data)

        if (data) {
          let storeResult: { data?: { id?: string } | null; message?: string } | undefined;
          toast("Saving PDF. Hold On")
          //save summary to db

          if (data.summary) {
            storeResult = await storePdfSummaryction({
              fileUrl: resp && resp[0]?.ufsUrl ? resp[0].ufsUrl : "",
              summary: typeof data.summary === 'string' ? data.summary : JSON.stringify(data.summary),
              title: data.title,
              fileName: file.name
            })
          }

          if (storeResult?.data?.id) {
            toast.success("Summary Generated");
            formRef.current?.reset();
            router.push(`/summaries/${storeResult.data.id}`);
          } else {
            toast.error(storeResult?.message ?? "Failed to save PDF summary");
          }

        }
      }

      setIsloading(false)

    } catch {
      setIsloading(false);
      console.error("Error occured")
      formRef.current?.reset();

    }
    finally {
      setIsloading(false);
    }
  };
  return (
    <div className='flex flex-col gap-8 w-full max-w-2xl mx-auto'>

      <div className='relative'>
        <div className='absolute inset-0 flex items-center aria-hidden:true'>
          <div className='w-full border-t  border-gray-200 dark:border-gray-800' />
        </div>

        <div className='relative flex justify-center'>
          <span className=' px-3 text-muted-foreground text-sm'>Uplaod Pdf</span>

        </div>
      </div>

      <UploadFormInput isLoading={isLoading} ref={formRef} onSubmit={handleSubmit} />



      {
        isLoading && (

          <>
            <div className='relative'>
              <div className='absolute inset-0 flex items-center aria-hidden:true'>
                <div className='w-full border-t border-gray-200 dark:border-gray-800' />
              </div>
              <div className='relative flex justify-center'>
                <span className='bg-background px-3 text-muted-foreground text-sm'>Processing</span>
              </div>
            </div>
          </>
        )
      }
    </div>
  )
}

export default UploadForm
