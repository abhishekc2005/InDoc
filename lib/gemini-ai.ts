import { GoogleGenerativeAI } from '@google/generative-ai';
import { SUMMARY_SYSTEM_PROMPT } from "@/utils/prompts";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export const generateSummaryFromGemini = async (pdfText: string) => {
    const model = genAI.getGenerativeModel({
        model: "gemini-1.5-flash", // ✅ switch from "pro" to "flash"
        generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1500,
        },
    });

    const prompt = [{ text: `${SUMMARY_SYSTEM_PROMPT}\n\n${pdfText}` }];

    for (let attempt = 0; attempt < 3; attempt++) {
        try {
            const result = await model.generateContent(prompt);
            const response = await result.response;

            const text = response.text();
            if (!text) throw new Error("Empty response from Gemini API");
            return text;
        } catch (err: unknown) {
            const error = err as {
                status?: number;
                errorDetails?: Array<{ "@type"?: string; retryDelay?: string }>;
            };
            if (error.status === 429 && attempt < 2) {
                const retryDelaySec = parseInt(
                    error?.errorDetails?.find((e) => e["@type"]?.includes("RetryInfo"))?.retryDelay?.replace(/\D/g, "") || "30"
                );
                console.warn(`Gemini quota hit. Retrying in ${retryDelaySec}s...`);
                await new Promise(res => setTimeout(res, retryDelaySec * 1000));
                continue;
            }
            console.error("Gemini API error", err);
            throw err;
        }
    }
    throw new Error("Gemini API failed after retries");
};
