const crypto = require("crypto");
const fs = require("fs/promises");
const path = require("path");
const { createClient } = require("@supabase/supabase-js");

const requiredEnvironmentVariables = [
    "SUPABASE_URL",
    "SUPABASE_SERVICE_ROLE_KEY",
    "SUPABASE_STORAGE_BUCKET"
];

const imageExtensionsByMimeType = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp"
};

const hasRealSupabaseConfig = () => {
    return requiredEnvironmentVariables.every((varName) => Boolean(process.env[varName]))
        && !process.env.SUPABASE_URL.includes("dummy")
        && !process.env.SUPABASE_URL.includes("your-project")
        && !process.env.SUPABASE_SERVICE_ROLE_KEY.includes("dummy")
        && !process.env.SUPABASE_SERVICE_ROLE_KEY.includes("your_service_role_key");
};

// Storage is always configured because we support automatic local filesystem fallback
const isSupabaseStorageConfigured = () => true;

const getSupabaseClient = () => {
    return createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
        auth: {
            autoRefreshToken: false,
            persistSession: false
        }
    });
};

const saveLocalFile = async (subfolder, userId, filename, buffer) => {
    const uploadDir = path.resolve(__dirname, "..", "..", "public", "uploads", subfolder, String(userId));
    await fs.mkdir(uploadDir, { recursive: true });
    const fullPath = path.join(uploadDir, filename);
    await fs.writeFile(fullPath, buffer);
    return `/uploads/${subfolder}/${userId}/${filename}`;
};

const uploadPostImage = async ({ file, userId }) => {
    const extension = imageExtensionsByMimeType[file.mimetype];

    if (!extension) {
        throw new Error("El tipo de archivo de imagen no es compatible.");
    }

    const filename = `${Date.now()}-${crypto.randomUUID()}.${extension}`;
    const storagePath = `posts/${userId}/${filename}`;

    if (hasRealSupabaseConfig()) {
        try {
            const client = getSupabaseClient();
            const bucketName = process.env.SUPABASE_STORAGE_BUCKET;
            const { error: uploadError } = await client.storage.from(bucketName).upload(storagePath, file.buffer, {
                contentType: file.mimetype,
                cacheControl: "3600",
                upsert: false
            });

            if (!uploadError) {
                const { data } = client.storage.from(bucketName).getPublicUrl(storagePath);
                return {
                    publicUrl: data.publicUrl,
                    storagePath
                };
            }
            console.warn("Supabase upload returned error, falling back to local storage:", uploadError.message);
        } catch (err) {
            console.warn("Supabase client failed, falling back to local storage:", err.message);
        }
    }

    const localUrl = await saveLocalFile("posts", userId, filename, file.buffer);
    return {
        publicUrl: localUrl,
        storagePath: `local:${storagePath}`
    };
};

const removePostImage = async (storagePath) => {
    if (!storagePath) {
        return;
    }

    if (storagePath.startsWith("local:posts/")) {
        try {
            const relPath = storagePath.replace("local:posts/", "");
            const localFile = path.resolve(__dirname, "..", "..", "public", "uploads", "posts", relPath);
            await fs.unlink(localFile);
        } catch (e) {
            // Ignore missing local file
        }
        return;
    }

    if (hasRealSupabaseConfig()) {
        try {
            const client = getSupabaseClient();
            const bucketName = process.env.SUPABASE_STORAGE_BUCKET;
            await client.storage.from(bucketName).remove([storagePath]);
        } catch (e) {
            // Ignore Supabase removal error
        }
    }
};

const uploadAvatar = async ({ file, userId }) => {
    if (!file || !file.buffer) {
        throw new Error("No se proporcionó un archivo de avatar válido.");
    }

    const extension = imageExtensionsByMimeType[file.mimetype];
    if (!extension) {
        throw new Error("El tipo de archivo de avatar no es compatible.");
    }

    const filename = `${Date.now()}-${crypto.randomUUID()}.${extension}`;
    const storagePath = `avatars/${userId}/${filename}`;

    if (hasRealSupabaseConfig()) {
        try {
            const client = getSupabaseClient();
            const bucketName = process.env.SUPABASE_STORAGE_BUCKET;
            const { error: uploadError } = await client.storage.from(bucketName).upload(storagePath, file.buffer, {
                contentType: file.mimetype,
                cacheControl: "3600",
                upsert: false
            });

            if (!uploadError) {
                const { data } = client.storage.from(bucketName).getPublicUrl(storagePath);
                return {
                    publicUrl: data.publicUrl,
                    storagePath
                };
            }
            console.warn("Supabase upload returned error for avatar, falling back to local storage:", uploadError.message);
        } catch (err) {
            console.warn("Supabase client failed for avatar, falling back to local storage:", err.message);
        }
    }

    const localUrl = await saveLocalFile("avatars", userId, filename, file.buffer);
    return {
        publicUrl: localUrl,
        storagePath: `local:${storagePath}`
    };
};

const removeAvatar = async (storagePath) => {
    if (!storagePath) {
        return;
    }

    if (storagePath.startsWith("local:avatars/")) {
        try {
            const relPath = storagePath.replace("local:avatars/", "");
            const localFile = path.resolve(__dirname, "..", "..", "public", "uploads", "avatars", relPath);
            await fs.unlink(localFile);
        } catch (e) {
            // Ignore missing local file
        }
        return;
    }

    if (hasRealSupabaseConfig()) {
        try {
            const client = getSupabaseClient();
            const bucketName = process.env.SUPABASE_STORAGE_BUCKET;
            await client.storage.from(bucketName).remove([storagePath]);
        } catch (e) {
            // Ignore Supabase removal error
        }
    }
};

module.exports = {
    isSupabaseStorageConfigured,
    uploadPostImage,
    removePostImage,
    uploadAvatar,
    removeAvatar
};
