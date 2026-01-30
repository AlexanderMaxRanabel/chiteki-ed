const gemini = require('./gemini');

// Experimental Stubs
const anthropicStub = {
    chatWithRag: async () => "Anthropic Support is experimental. Please install @anthropic-ai/sdk.",
    generateEmbeddings: async () => [],
    generateFlashcards: async () => [],
    generateMicroApp: async () => "// Anthropic code generation not yet implemented"
};

const openaiStub = {
    chatWithRag: async () => "OpenAI Support is experimental. Please install openai package.",
    generateEmbeddings: async () => [],
    generateFlashcards: async () => [],
    generateMicroApp: async () => "// OpenAI code generation not yet implemented"
};

/**
 * AI Provider Factory
 * Returns the configured AI service based on process.env.AI_PROVIDER
 */
function getAIClient() {
    const provider = process.env.AI_PROVIDER || 'gemini';

    console.log(`[AI Factory] Using provider: ${provider}`);

    switch (provider.toLowerCase()) {
        case 'anthropic':
        case 'claude':
            return anthropicStub; // Replace with real implementation if SDK present
        case 'openai':
        case 'chatgpt':
            return openaiStub;    // Replace with real implementation if SDK present
        case 'gemini':
        default:
            return gemini;
    }
}

module.exports = getAIClient;
