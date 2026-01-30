const fs = require('fs');
const pdf = require('pdf-parse');
const { generateEmbeddings } = require('./gemini');
const db = require('../db');

/**
 * Process document: Chunk text, generate embeddings, and save to DB
 */
async function processDocument(input, filename, userId = null) {
    let dataBuffer;

    if (Buffer.isBuffer(input)) {
        dataBuffer = input;
    } else {
        dataBuffer = fs.readFileSync(input);
    }

    let text = '';

    if (filename.endsWith('.pdf')) {
        const data = await pdf(dataBuffer);
        text = data.text;
    } else {
        text = dataBuffer.toString();
    }

    // Chunking
    const chunks = chunkText(text, 1000); // ~1000 chars

    // 1. Save Document
    // Note: In a real app, you'd want to attach this to a specific user
    // For MVP/Demo without strict auth on upload, we might leave user_id null or use a default
    // We used to rely on db returning created_at, but we only need ID now
    const docResult = await db.query(
        'INSERT INTO documents (filename, file_path, chunks_count, user_id) VALUES ($1, $2, $3, $4) RETURNING id',
        [filename, 'uploads/' + filename, chunks.length, userId]
    );
    const documentId = docResult.rows[0].id;

    // 2. Process Chunks & Save
    for (const chunk of chunks) {
        const embedding = await generateEmbeddings(chunk);

        // Format embedding for pgvector: plain array string "[0.1,0.2,...]"
        const vectorStr = JSON.stringify(embedding);

        await db.query(
            'INSERT INTO document_chunks (document_id, content, embedding) VALUES ($1, $2, $3)',
            [documentId, chunk, vectorStr]
        );
    }

    return chunks.length;
}

function chunkText(text, size) {
    const chunks = [];
    for (let i = 0; i < text.length; i += size) {
        chunks.push(text.substring(i, i + size));
    }
    return chunks;
}

/**
 * Search for relevant context using Vector Similarity
 */
async function searchContext(query) {
    const queryEmbedding = await generateEmbeddings(query);
    const vectorStr = JSON.stringify(queryEmbedding);

    try {
        // Use pgvector cosine distance operator <=>
        // ORDER BY embedding <=> $1
        const result = await db.query(
            `SELECT content, 1 - (embedding <=> $1) as similarity 
             FROM document_chunks 
             ORDER BY embedding <=> $1 ASC 
             LIMIT 3`,
            [vectorStr]
        );

        return result.rows.map(row => row.content).join('\n---\n');
    } catch (err) {
        console.error("Vector search failed:", err);
        // Fallback or friendly error
        if (err.message.includes("operator does not exist")) {
            return "Error: pgvector extension missing or not enabled in database.";
        }
        throw err;
    }
}

module.exports = {
    processDocument,
    searchContext
};
