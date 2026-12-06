import dns from "node:dns";
import { GoogleGenerativeAI } from '@google/generative-ai';
import { SUMMARY_SYSTEM_PROMPT } from "@/utils/prompts";

dns.setDefaultResultOrder("ipv4first");

const GEMINI_MODELS = [
    "gemini-3.5-flash-lite",
    "gemini-3.5-flash",
    "gemini-flash-lite-latest",
    "gemini-flash-latest",
];

export const generateSummaryFromGemini = async (pdfText: string) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        throw new Error("GEMINI_API_KEY is not configured");
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const prompt = [{ text: `${SUMMARY_SYSTEM_PROMPT}\n\n${pdfText}` }];
    let lastError: unknown;

    for (const modelName of GEMINI_MODELS) {
        const model = genAI.getGenerativeModel({
            model: modelName,
            generationConfig: {
                temperature: 0.7,
                maxOutputTokens: 4096,
            },
        });

        for (let attempt = 0; attempt < 3; attempt++) {
            try {
                const result = await model.generateContent(prompt);
                const response = await result.response;

                const text = response.text();
                if (!text) throw new Error("Empty response from Gemini API");
                return text;
            } catch (err: unknown) {
                lastError = err;
                const error = err as {
                    status?: number;
                    errorDetails?: Array<{ "@type"?: string; retryDelay?: string }>;
                };
                if (error.status === 404 || error.status === 503) {
                    console.warn(`Gemini model ${modelName} unavailable (${error.status}), trying next model...`);
                    break;
                }
                if (error.status === 429 && attempt < 2) {
                    const retryDelaySec = Math.min(
                        parseInt(
                            error?.errorDetails?.find((e) => e["@type"]?.includes("RetryInfo"))?.retryDelay?.replace(/\D/g, "") || "10"
                        ) || 10,
                        30
                    );
                    console.warn(`Gemini quota hit on ${modelName}. Retrying in ${retryDelaySec}s...`);
                    await new Promise(res => setTimeout(res, retryDelaySec * 1000));
                    continue;
                }
                console.error(`Gemini API error (${modelName}):`, err);
                break;
            }
        }
    }

    throw lastError instanceof Error ? lastError : new Error("Gemini API failed after retries");
};
