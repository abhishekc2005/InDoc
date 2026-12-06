import { SUMMARY_SYSTEM_PROMPT } from '@/utils/prompts';
import OpenAI from 'openai';

export async function generateSummaryFromOpenAi(pdfText: string) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
        throw new Error('OPENAI_API_KEY is not configured');
    }

    const openai = new OpenAI({
        apiKey
    });
    const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
        { role: 'system', content: SUMMARY_SYSTEM_PROMPT },
        {
            role: 'user',
            content: `Transform this document into an engaging, ready-to-read summary with contextually relevant emojis and proper markdown formatting:\n\n${pdfText}`,
        },
    ];

    const maxRetries = 3;

    for (let attempt = 0; attempt < maxRetries; attempt++) {
        try {
            const completion = await openai.chat.completions.create({
                model: 'gpt-4o',
                messages,
                temperature: 0.7,
                max_tokens: 1500,
            });

            console.log("✅ OpenAI success:", completion.choices[0].message);
            return completion.choices[0].message.content ?? "";
        } catch (error: unknown) {
            const err = error as { status?: number; code?: string };
            if (err?.status === 429 && err?.code !== 'insufficient_quota' && attempt < maxRetries - 1) {
                // Exponential backoff with jitter
                const baseDelay = 1000; // 1 second
                const delay = baseDelay * 2 ** attempt + Math.floor(Math.random() * 500); // Add jitter
                console.warn(`⚠️ OpenAI rate limit hit. Retrying in ${delay}ms...`);
                await new Promise(res => setTimeout(res, delay));
            } else if (err?.status === 429) {
                console.error("❌ OpenAI failed after max retries");
                throw new Error('RATE_LIMIT_EXCEED');
            } else {
                console.error("❌ OpenAI error:", error);
                throw error;
            }
        }
    }

    throw new Error("Failed to generate summary from OpenAI");
}
