import multer from "multer";
import cloudinary from "../config/cloudinary.js";
import File from "../models/File.js";
import sendEmail from "../services/emailService.js";

const storage = multer.memoryStorage();
export const uploadMiddleware = multer({ storage }).single("file");

export const uploadFile = async (req, res) => {
  try {
    const buffer = req.file.buffer;
    const uploadResult = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { resource_type: "auto" },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      stream.end(buffer);
    });

    const expiryTime = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    const file = await File.create({
      filename: req.file.originalname,
      fileURL: uploadResult.secure_url,
      uploadedBy: req.user.id || req.user._id,
      expiryTime,
    });

    const downloadLink = `${req.protocol}://${req.get("host")}/api/files/download/${file._id}`;

    await sendEmail(req.user.email, "Your File Download Link", `Download here: ${downloadLink}`);

    res.json({ success: true, file, downloadLink });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const downloadFile = async (req, res) => {
  try {
    const file = await File.findById(req.params.id);
    if (!file) return res.status(404).json({ message: "File not found" });

    if (new Date() > file.expiryTime) {
      return res.status(403).json({ message: "Link expired" });
    }

    file.downloadCount += 1;
    await file.save();

    res.redirect(file.fileURL);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};