import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import crypto from 'node:crypto';

const r2 = new S3Client({
    region: 'auto',
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
    },
});

export const uploadCoinToR2 = async (imageUrl) => {
    const matches = imageUrl.match(/^data:image\/(png|jpeg|jpg);base64,(.+)$/);

    if (!matches) {
        throw new Error('Invalid image data URL');
    }

    const extension = matches[1] === 'jpeg' ? 'jpg' : matches[1];
    const buffer = Buffer.from(matches[2], 'base64');

    const key = `generated_coins/${crypto.randomUUID()}.${extension}`;

    await r2.send(new PutObjectCommand({
        Bucket: process.env.R2_BUCKET_NAME,
        Key: key,
        Body: buffer,
        ContentType: `image/${extension === 'jpg' ? 'jpeg' : extension}`,
    }));

    return `${process.env.R2_PUBLIC_URL}/${key}`;
};

export const uploadPdfToR2 = async (pdfBase64) => {
    const buffer = Buffer.from(pdfBase64, 'base64');

    const key = `generated_pdfs/${crypto.randomUUID()}.pdf`;

    const res = await r2.send(new PutObjectCommand({
        Bucket: process.env.R2_BUCKET_NAME,
        Key: key,
        Body: buffer,
        ContentType: 'application/pdf',
        ContentDisposition: 'attachment; filename="arrival-to-gaia.pdf"',
    }));

    console.log('pdf', res)

    return `${process.env.R2_PUBLIC_URL}/${key}`;
};

export const deleteFromR2 = async (fileUrl) => {
    if (!fileUrl) return;

    const publicUrl = process.env.R2_PUBLIC_URL.replace(/\/$/, '');

    if (!fileUrl.startsWith(`${publicUrl}/`)) {
        throw new Error('Invalid R2 file URL');
    }

    const key = decodeURIComponent(
        fileUrl.slice(publicUrl.length + 1)
    );

    const res =await r2.send(
        new DeleteObjectCommand({
            Bucket: process.env.R2_BUCKET_NAME,
            Key: key,
        })
    );

    console.log('delete', res)
};