import { useId } from "react";
import { getDBConnection } from "./db";

export async function getSummaries(userId: string) {
    const sql = await getDBConnection();

    const summaries = await sql`SELECT * from pdf_summaries where user_id = ${userId} ORDER By created_at DESC`;
    return summaries
}


export async function getSummaryById(id: string) {
    try {
        const sql = await getDBConnection();
        const [summary] = await sql`SELECT
      id,
      user_id,
      title,
      original_file_url,
      summary_text,
      status,
      created_at,
      updated_at,
      file_name,
      LENGTH(summary_text) - LENGTH(REPLACE(summary_text, ' ', '')) + 1 as word_count
    FROM pdf_summaries WHERE id = ${id}`;

        return summary;
    } catch (err) {
        console.error('Error fetching summary by id', err);
        return null;
    }
}



export async function getUserUploadCount(userId: string) {
    const sql = await getDBConnection();
    try {

        const [result] = await sql`SELECT COUNT(*)  as count from pdf_summaries where user_id = ${userId}`;
        console.log("THis si suplaod cout", result?.count)
        return result?.count || 0;
    } catch (error) {
        console.error("Error fetching user upload coutn:", error)
        return 0;
    }

}
