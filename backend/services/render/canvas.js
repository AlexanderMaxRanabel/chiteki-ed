const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');

// Constants for Flashcard Design
const CARD_WIDTH = 600;
const CARD_HEIGHT = 400;

function wrapText(context, text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let currentY = y;

    for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + ' ';
        const metrics = context.measureText(testLine);
        const testWidth = metrics.width;
        if (testWidth > maxWidth && n > 0) {
            context.fillText(line, x, currentY);
            line = words[n] + ' ';
            currentY += lineHeight;
        } else {
            line = testLine;
        }
    }
    context.fillText(line, x, currentY);
}

/**
 * Renders a flashcard image.
 * @param {string} type 'front' | 'back'
 * @param {string} text Content text
 * @param {string} topic Topic header
 * @returns {Promise<string>} Relative path to generated image
 */
async function renderFlashcard(type, text, topic) {
    const canvas = createCanvas(CARD_WIDTH, CARD_HEIGHT);
    const ctx = canvas.getContext('2d');

    // Background
    ctx.fillStyle = type === 'front' ? '#ffffff' : '#f0f9ff'; // White for front, light blue for back
    ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

    // Border
    ctx.strokeStyle = '#3b82f6'; // Blue-500
    ctx.lineWidth = 10;
    ctx.strokeRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

    // Header (Topic)
    ctx.fillStyle = '#1e3a8a'; // Blue-900
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(topic.toUpperCase(), CARD_WIDTH / 2, 50);

    // Content
    ctx.fillStyle = '#000000';
    ctx.font = '30px Arial';
    // Simple vertical centering approximation
    wrapText(ctx, text, CARD_WIDTH / 2, CARD_HEIGHT / 2 - 20, CARD_WIDTH - 100, 40);

    // Footer / Type
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'italic 20px Arial';
    ctx.fillText(type.toUpperCase(), CARD_WIDTH / 2, CARD_HEIGHT - 30);

    // Generate Buffer instead of direct file write
    const buffer = canvas.toBuffer('image/png');
    const filename = `flashcard_${type}_${Date.now()}.png`;

    // Upload via Storage Service
    const { uploadFile } = require('../../storage');
    const publicPath = await uploadFile(buffer, filename, 'image/png');

    return publicPath;
}

module.exports = { renderFlashcard };
