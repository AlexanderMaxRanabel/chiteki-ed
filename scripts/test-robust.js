const assert = require('assert');
const path = require('path');

// --- HELPER ---
function resolveInBackend(moduleName) {
    try {
        return require.resolve(moduleName, { paths: [path.join(__dirname, '../backend')] });
    } catch (e) {
        return null; // Fail gracefully
    }
}

// --- MOCKS ---
console.log("🛠️  Setting up Mocks...");

try {
    // Mock PDF Parse
    const pdfPath = resolveInBackend('pdf-parse');
    if (pdfPath) {
        require.cache[pdfPath] = {
            exports: async () => ({ text: "This is a sample document about photosynthesis. Plants use sunlight." })
        };
        console.log("✅ Mocked pdf-parse");
    } else {
        console.log("⚠️  Skipping pdf-parse mock (not found)");
    }

    // Mock Canvas
    const canvasPath = resolveInBackend('canvas');
    if (canvasPath) {
        require.cache[canvasPath] = {
            exports: {
                createCanvas: () => ({
                    getContext: () => ({
                        fillStyle: '',
                        fillRect: () => { },
                        strokeStyle: '',
                        strokeRect: () => { },
                        font: '',
                        textAlign: '',
                        fillText: () => { },
                        measureText: () => ({ width: 10 })
                    }),
                    createPNGStream: () => ({
                        pipe: (out) => { out.emit('finish'); }
                    })
                })
            }
        };
        console.log("✅ Mocked canvas");
    } else {
        console.log("⚠️  Skipping canvas mock (not found)");
    }

    // Mock GoogleGenerativeAI
    const mockGenerateContent = async () => ({
        response: {
            text: () => `
            \`\`\`json
            [
                { "front": "What do plants use?", "back": "Sunlight" }
            ]
            \`\`\`
            `
        }
    });
    const mockEmbedContent = async () => ({
        embedding: { values: [0.1, 0.2, 0.3] }
    });

    const geminiPath = resolveInBackend('@google/generative-ai');
    if (geminiPath) {
        require.cache[geminiPath] = {
            exports: {
                GoogleGenerativeAI: class {
                    constructor() { }
                    getGenerativeModel({ model }) {
                        if (model.includes('embedding')) {
                            return { embedContent: mockEmbedContent };
                        }
                        return {
                            generateContent: mockGenerateContent,
                            startChat: () => ({
                                sendMessage: async () => ({ response: { text: () => "I am a helpful AI." } })
                            })
                        };
                    }
                }
            }
        };
        console.log("✅ Mocked @google/generative-ai");
    } else {
        console.log("⚠️  Skipping @google/generative-ai mock (not found)");
    }

} catch (err) {
    console.error("❌ MOCK SETUP ERROR:", err);
    process.exit(1);
}

// --- IMPORTS (Must come after mocks) ---
console.log("📥 Importing Services...");
let gemini, rag, render;
try {
    gemini = require('../backend/services/gemini');
    rag = require('../backend/services/rag');
    render = require('../backend/services/render/canvas');
} catch (err) {
    console.error("❌ IMPORT ERROR:", err);
    process.exit(1);
}

// --- TESTS ---
async function runTests() {
    console.log("\n🚀 Starting Robust Analysis & Tests...\n");
    let passed = 0;
    let failed = 0;

    const test = async (name, fn) => {
        try {
            await fn();
            console.log(`✅ [PASS] ${name}`);
            passed++;
        } catch (e) {
            console.error(`❌ [FAIL] ${name}`);
            console.error(e);
            failed++;
        }
    };

    // 1. Test RAG Chunking
    await test('RAG Process Document', async () => {
        // Create dummy file
        const fs = require('fs');
        fs.writeFileSync('dummy.pdf', 'dummy content');

        // This might fail if pdf-parse mock was skipped and real one fails on text content
        // But for testing robustness, let's try.
        if (resolveInBackend('pdf-parse')) {
            await rag.processDocument('dummy.pdf', 'test.pdf');
        } else {
            console.log("   (Skipping RAG test - Dependency missing)");
        }

        fs.unlinkSync('dummy.pdf');
    });

    // 2. Test RAG Search
    await test('RAG Search Context', async () => {
        // Only run if processDocument populated it or we manually populate
        // Let's manually populate to be safe
        const store = require('../backend/services/rag').processDocument; // Accessing module logic
        // Wait, rag.js doesn't export the store array. 
        // We rely on searchContext finding what processDocument added.
        // If the mock worked, we have vectors.
        try {
            const context = await rag.searchContext("photosynthesis");
            assert.ok(typeof context === 'string', "Context should be string");
        } catch (e) {
            if (!resolveInBackend('@google/generative-ai')) console.log("   (Skipping - Gemini missing)");
            else throw e;
        }
    });

    // 3. Test Flashcard Generation
    await test('Gemini Flashcard Generation', async () => {
        if (!resolveInBackend('@google/generative-ai')) return;
        const cards = await gemini.generateFlashcards("context", "topic");
        assert.ok(Array.isArray(cards), "Should return array");
        if (cards.length > 0) {
            assert.ok(cards[0].front, "Card should have front");
        }
    });

    // 4. Test Micro-App Generation
    await test('Gemini Micro-App Generation', async () => {
        if (!resolveInBackend('@google/generative-ai')) return;
        assert.strictEqual(typeof gemini.generateMicroApp, 'function', "generateMicroApp exported");
        // Mock returns flashcard JSON usually, but we check logic exists
        const code = await gemini.generateMicroApp("counter");
        assert.ok(typeof code === 'string', "Should return code string");
    });

    // 5. Test Canvas Rendering
    await test('Canvas Render Engine', async () => {
        if (!resolveInBackend('canvas')) return;
        const p = await render.renderFlashcard('front', 'Test Content', 'Test Topic');
        assert.ok(p.startsWith('uploads/') || p.includes('uploads'), "Should return uploads path");
    });

    console.log(`\n-----------------------------------`);
    console.log(`Test Results: ${passed} Passed, ${failed} Failed`);
    if (failed > 0) process.exit(1);
}

runTests();
