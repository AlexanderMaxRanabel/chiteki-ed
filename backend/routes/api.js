const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { processDocument, searchContext } = require('../services/rag');
const getAIClient = require('../services/aiFactory');
const { renderFlashcard } = require('../services/render/canvas');

// Initialize AI Client
const { uploadFile, getPublicUrl } = require('../services/storage');

// Initialize AI Client
const aiService = getAIClient();

// Configure Multer (Memory Storage for Cloud Compat)
const storage = multer.memoryStorage();
const upload = multer({ storage });

// Routes
router.post('/upload', upload.single('file'), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
    }

    try {
        // 1. Process for RAG (from buffer)
        // We need to update rag.js to support buffers
        const chunkCount = await processDocument(req.file.buffer, req.file.originalname);

        // 2. Upload to Storage (Local/S3/R2)
        const filename = `${Date.now()}${path.extname(req.file.originalname)}`;
        const publicPath = await uploadFile(req.file.buffer, filename, req.file.mimetype);

        res.json({
            message: 'File uploaded and processed',
            file: {
                ...req.file,
                path: publicPath // Return the storage path/URL
            },
            chunks: chunkCount
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to process document' });
    }
});

router.post('/chat', async (req, res) => {
    const { message, history } = req.body;

    try {
        // 1. Search Context
        const context = await searchContext(message);

        // 2. Chat with Gemini (or configured provider)
        const answer = await aiService.chatWithRag(history || [], message, context);

        res.json({ answer, context });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Chat failed' });
    }
});

router.post('/generate/flashcards', async (req, res) => {
    const { topic, context } = req.body; // Context can be explicit text or we search for it

    try {
        // 1. Generate JSON Content
        // use passed context or default search on topic
        let textToUse = context;
        if (!textToUse) {
            textToUse = await searchContext(topic);
        }

        const cardsData = await aiService.generateFlashcards(textToUse, topic);

        // 2. Render Images
        const renderedCards = await Promise.all(cardsData.map(async (card) => {
            const frontPath = await renderFlashcard('front', card.front, topic);
            const backPath = await renderFlashcard('back', card.back, topic);
            return {
                ...card,
                frontImage: frontPath,
                backImage: backPath
            };
        }));

        res.json({ cards: renderedCards });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Flashcard generation failed' });
    }
});

router.post('/generate/microapp', async (req, res) => {
    const { topic } = req.body;
    try {
        const code = await aiService.generateMicroApp(topic);
        res.json({ code });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Micro-App generation failed' });
    }
});

router.post('/generate/graph', (req, res) => {
    res.json({ message: 'Graph endpoint placeholder (TODO)' });
});

module.exports = router;
