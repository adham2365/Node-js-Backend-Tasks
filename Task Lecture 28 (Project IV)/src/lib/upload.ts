import multer, { MulterError } from "multer";
import path from "path";
import fs from "node:fs/promises";
import { v4 as uuidv4 } from "uuid";
import type { Request, RequestHandler } from "express";
import { ValidationError } from "./errors.ts";

const UPLOAD_DIR = path.resolve("uploads");
const imageTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];

const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
    filename: (_req, file, cb) => cb(null, uuidv4() + path.extname(file.originalname))
});

const upload = multer({
    storage,
    limits: {fileSize: 5 * 1024 * 1024}, // max 5MB
    fileFilter: (_req, file, cb) => {
        // check type
        if(imageTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new ValidationError("Image file type must be jpeg, png, webp, or gif"));
        }
    }
});

const cardImages = upload.fields([
    { name: "frontImage", maxCount: 1 },
    { name: "backImage", maxCount: 1 }
]);

export function uploadImages(): RequestHandler {
    return (req, res, next) => {
        cardImages(req, res, (err) => {

            if (err instanceof MulterError) {
                const message =
                    err.code === "LIMIT_FILE_SIZE" ? "Image file exceeds 5MB limit" : err.message;
                return next(new ValidationError(message));
            }
            next(err); // undefined on success

        });
    }
}

export function getUploadedImages(req: Request) {
    const files = req.files as Record<string, Express.Multer.File[]> | undefined;

    return {
        front: files?.frontImage?.[0]?.filename,
        back: files?.backImage?.[0]?.filename
    };
}

export async function deleteImage(image: string | null) {
    if (!image) return;

    const filePath = path.join(UPLOAD_DIR, path.basename(image));
    try {
        await fs.unlink(filePath);
    } catch (err) {
        if ((err as NodeJS.ErrnoException).code !== "ENOENT") {
            console.error("Failed to delete image:", filePath, err);
        }
    }
}