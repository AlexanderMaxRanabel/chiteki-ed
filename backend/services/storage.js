const fs = require('fs');
const path = require('path');
const { S3Client } = require('@aws-sdk/client-s3');
const { Upload } = require('@aws-sdk/lib-storage');
require('dotenv').config();

const PROVIDER = process.env.STORAGE_PROVIDER || 'local'; // 'local', 's3', 'r2'

// Initialize S3 Client (only if needed)
let s3Client = null;
if (PROVIDER === 's3' || PROVIDER === 'r2') {
    s3Client = new S3Client({
        region: process.env.STORAGE_REGION || 'auto',
        endpoint: process.env.STORAGE_ENDPOINT,
        credentials: {
            accessKeyId: process.env.STORAGE_ACCESS_KEY,
            secretAccessKey: process.env.STORAGE_SECRET_KEY,
        }
    });
}

const BUCKET_NAME = process.env.STORAGE_BUCKET;

/**
 * Uploads a file buffer to the configured storage provider.
 * @param {Buffer} buffer File content
 * @param {string} filename Desired filename
 * @param {string} mimetype MIME type
 * @returns {Promise<string>} Public URL or relative path
 */
async function uploadFile(buffer, filename, mimetype) {
    if (PROVIDER === 'local') {
        const uploadDir = path.join(process.cwd(), 'uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }

        const filePath = path.join(uploadDir, filename);
        await fs.promises.writeFile(filePath, buffer);

        return `uploads/${filename}`;
    } else {
        // S3 or R2
        try {
            const parallelUploads3 = new Upload({
                client: s3Client,
                params: {
                    Bucket: BUCKET_NAME,
                    Key: filename,
                    Body: buffer,
                    ContentType: mimetype,
                    // ACL: 'public-read' // R2 typically manages access via bucket settings or worker
                },
            });

            await parallelUploads3.done();

            // Return Public URL
            if (process.env.STORAGE_PUBLIC_URL) {
                return `${process.env.STORAGE_PUBLIC_URL}/${filename}`;
            }
            // Fallback for R2/S3 generic URL construction could be added here, 
            // but for R2 usually a custom domain or worker URL is used.
            return `${process.env.STORAGE_ENDPOINT}/${BUCKET_NAME}/${filename}`;
        } catch (err) {
            console.error("Storage Upload Error:", err);
            throw new Error("Failed to upload to cloud storage");
        }
    }
}

/**
 * Resolves the full URL for a file key
 * @param {string} key 
 */
function getPublicUrl(key) {
    if (key.startsWith('http')) return key;
    if (PROVIDER === 'local') return `/${key}`; // Relative path for frontend proxy

    if (process.env.STORAGE_PUBLIC_URL) {
        return `${process.env.STORAGE_PUBLIC_URL}/${key.replace(/^uploads\//, '')}`;
    }
    return key;
}

module.exports = {
    uploadFile,
    getPublicUrl,
    PROVIDER
};
