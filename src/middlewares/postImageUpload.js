const multer = require("multer");

const MAX_POST_IMAGE_SIZE_BYTES = 3 * 1024 * 1024;
const allowedMimeTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: MAX_POST_IMAGE_SIZE_BYTES
    },
    fileFilter: (req, file, callback) => {
        if (!allowedMimeTypes.has(file.mimetype)) {
            req.fileUploadErrorMessage = "La imagen debe ser JPG, PNG o WEBP.";
            return callback(null, false);
        }

        return callback(null, true);
    }
});

const MAX_POST_IMAGES_COUNT = 5;

const uploadPostImage = (req, res, next) => {
    upload.array("media_file", MAX_POST_IMAGES_COUNT)(req, res, (error) => {
        if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
            req.fileUploadErrorMessage = "Cada imagen no puede superar los 3 MB.";
            return next();
        }

        if (error instanceof multer.MulterError && error.code === "LIMIT_UNEXPECTED_FILE") {
            req.fileUploadErrorMessage = `Podés subir hasta ${MAX_POST_IMAGES_COUNT} imágenes por publicación.`;
            return next();
        }

        if (error) {
            return next(error);
        }

        return next();
    });
};

module.exports = {
    uploadPostImage,
    upload,
    MAX_POST_IMAGE_SIZE_BYTES,
    MAX_POST_IMAGES_COUNT
};
