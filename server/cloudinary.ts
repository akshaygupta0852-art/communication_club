import { v2 as cloudinary } from 'cloudinary';

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET,
  );
}

let configured = false;

function ensureCloudinaryConfigured() {
  if (!configured && isCloudinaryConfigured()) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    configured = true;
  }
}

export async function uploadPdfToCloudinary(
  buffer: Buffer,
  publicId: string,
): Promise<{ secureUrl: string } | null> {
  if (!isCloudinaryConfigured()) {
    return null;
  }
  ensureCloudinaryConfigured();

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'communication-club/pdfs',
        public_id: publicId.replace(/[^a-zA-Z0-9_-]/g, '_'),
        resource_type: 'raw',
        format: 'pdf',
        overwrite: true,
      },
      (error, result) => {
        if (error) return reject(error);
        if (!result?.secure_url) return reject(new Error('Cloudinary upload returned no URL.'));
        resolve({ secureUrl: result.secure_url });
      },
    );
    stream.end(buffer);
  });
}
