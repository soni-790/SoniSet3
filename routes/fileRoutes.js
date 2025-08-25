import express from "express";
import { uploadFile, downloadFile, uploadMiddleware } from "../controller/fileController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/upload", protect, uploadMiddleware, uploadFile);
router.get("/download/:id", downloadFile);

export default router;