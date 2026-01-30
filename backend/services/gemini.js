const { GoogleGenerativeAI } = require('@google/generative-ai');
const dotenv = require('dotenv');

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Models
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
const embeddingModel = genAI.getGenerativeModel({ model: "text-embedding-004" });

async function generateEmbeddings(text) {
    try {
        const result = await embeddingModel.embedContent(text);
        return result.embedding.values;
    } catch (error) {
        console.error("Error generating embeddings:", error);
        throw error;
    }
}

async function chatWithRag(history, message, context) {
    // Simple RAG context injection
    const systemPrompt = `You are a helpful educational assistant named "Chiteki".
  Reference the following context to answer the user's question.
  Context: ${context}
  
  If the answer is not in the context, aim to answer helpfully but mention you are going outside the provided notes.`;

    const chat = model.startChat({
        history: history, // Expects standard Gemini history format
        generationConfig: {
            maxOutputTokens: 1000,
        },
    });

    const result = await chat.sendMessage(`${systemPrompt}\nUser: ${message}`);
    return result.response.text();
}

/**
 * Generates flashcard data from text.
 * Returns structured JSON.
 */
async function generateFlashcards(text, topic) {
    const prompt = `Create 5 flashcards for the topic "${topic}" based on the following text.
   Return strictly JSON in the format:
   [
     { "front": "Question", "back": "Answer" }
   ]
   Text: ${text.substring(0, 3000)}`; // Limit context for now

    const result = await model.generateContent(prompt);
    const response = result.response.text();

    // Robust JSON Cleanup
    // 1. Remove markdown code blocks
    let jsonString = response.replace(/```json/g, '').replace(/```/g, '').trim();
    // 2. Find first [ and last ] to handle extra text
    const firstBracket = jsonString.indexOf('[');
    const lastBracket = jsonString.lastIndexOf(']');

    if (firstBracket !== -1 && lastBracket !== -1) {
        jsonString = jsonString.substring(firstBracket, lastBracket + 1);
    }

    try {
        return JSON.parse(jsonString);
    } catch (e) {
        console.error("Failed to parse Flashcard JSON:", jsonString);
        return []; // Return empty array nicely instead of crashing
    }
}

/**
 * Generates a React Micro-App body.
 * Returns raw JavaScript string.
 */
async function generateMicroApp(description) {
    const prompt = `Create a simple interactive React Functional Component body (do NOT include the function signature, just the body) for: "${description}".
  You have access to: React, useState, useEffect.
  Do not include imports.
  Use TailwindCSS for styling.
  
  Example Input: "A counter"
  Example Output:
  const [count, setCount] = useState(0);
  return (
    <button onClick={() => setCount(c => c+1)} className="p-2 bg-blue-500 text-white rounded">
      Count: {count}
    </button>
  );
  
  Return ONLY the code, no markdown formatting.`;

    const result = await model.generateContent(prompt);
    let code = result.response.text();
    // Cleanup
    code = code.replace(/```javascript/g, '').replace(/```jsx/g, '').replace(/```/g, '').trim();
    return code;
}

module.exports = {
    generateEmbeddings,
    chatWithRag,
    generateFlashcards,
    generateMicroApp
};
