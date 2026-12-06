'use server'

import { getDBConnection } from "@/lib/db";
import { generateSummaryFromGemini } from "@/lib/gemini-ai";
import { fetchAndExtractPdfText } from "@/lib/langchain";
import { generateSummaryFromOpenAi } from "@/lib/openai";
import { formatFileNameToTitle } from "@/utils/format-utils";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

interface PDFSummaryType {
    userId?: string,
    fileUrl: string,
    summary: string,
    title: string,
    fileName: string
}


export async function generatePdfSummary(resp: any[]) {
    if (!resp || !resp[0]) {
        return {
            success: false,
            message: "File upload failed",
            data: null,
        }
    }

    const fileData = resp[0];
    const userId = fileData.serverData?.uploadedBy;
    const pdfUrl = fileData.ufsUrl;
    const fileName = fileData.name;

    if (!pdfUrl) {
        return {
            success: false,
            message: "File upload failed",
            data: null
        }
    }
    try {
        const pdfText = await fetchAndExtractPdfText(pdfUrl);
        // console.log("This is pdf text ", pdfText)

        let summary;

        try {
            summary = await generateSummaryFromOpenAi(pdfText)
            console.log("This is summary from open ai  ", summary)
        } catch (error) {
            console.warn("OpenAI failed, falling back to Gemini:", error)
            try {
                summary = await generateSummaryFromGemini(pdfText)
            } catch (geminiError) {
                console.error('Gemini API failed after OpenAI fallback', geminiError);
                throw new Error("Failed to generate summary with available AI providers")
            }
        }

        if (!summary) {
            return {
                success: false,
                message: "Failed to generate summary. You may have hit the rate limit for both OpenAI and Gemini APIs. Please try again later or check your API quotas.",
                data: null
            }
        }

        const formattedFileName = formatFileNameToTitle(fileName);

        return {
            success: true,
            message: "Summary generated successfully",
            data: {
                title: formattedFileName,
                summary
            }
        }

    } catch (error) {
        return {
            success: false,
            message: "File upload failed",
            data: null
        }
    }
}



async function savedPdfSummary({ userId, fileUrl, summary, title, fileName }: PDFSummaryType) {

    //sql inserting pdf summary

    try {
        const sql = await getDBConnection();

        const [savedSummary] = await sql`
      INSERT INTO pdf_summaries (
        user_id,
        original_file_url,
        summary_text,
        status,
        title,
        file_name
      )
      VALUES (
        ${userId},
        ${fileUrl},
        ${summary},
        'completed',
        ${title},
        ${fileName}
      ) returning id, summary_text;
    `;

        return savedSummary;

    }
    catch (error) {
        console.error("Error saving PDF summary", error);
        throw error;
    }

}

export async function storePdfSummaryction({ fileUrl, summary, title, fileName }: PDFSummaryType) {

    //user is logged in and has a user id
    //save Summary 
    //save PDF Summary ()

    let savedSummary: any;

    try {
        const { userId } = await auth();

        if (!userId) {
            return {
                success: false,
                message: "Error saving PDF summary ",
                data: null
            }
        }

        savedSummary = await savedPdfSummary({ userId, fileUrl, summary, title, fileName });

        if (!savedSummary) {
            return {
                success: false,
                message: "Failed to save PDF Summary ,please try again ...."
            }
        }




    } catch (error) {
        return {
            success: false,
            message:
                error instanceof Error ? error.message : "Error saving PDF summary ",
            data: null
        }
    }

    // revalidatePath our cache
    revalidatePath(`/summaries/${savedSummary.id}`)
    revalidatePath('/dashboard')

    return {
        success: true,
        sucess: true,
        message: "PDF summary saved sucessfully",
        data: {
            id: savedSummary.id
        }
    }
}