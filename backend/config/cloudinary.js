import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";

dotenv.config();

// Ensure public directory exists
const publicDir = path.join(process.cwd(), "public");

if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
  console.log("Created /public directory for multer temp storage");
}

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_API_KEY,
  api_secret: process.env.CLOUD_API_SECRET,
});

/**
 * Upload file to Cloudinary from file path
 * @param {string} filePath - Path to the uploaded file
 * @returns {Promise<string>} - Returns secure_url
 */
const uploadOnCloudinary = async (filePath) => {
  try {
    console.log("[UPLOAD] Starting upload for:", filePath);

    if (!filePath) {
      throw new Error("File path is required");
    }

    if (!fs.existsSync(filePath)) {
      throw new Error(`File not found at path: ${filePath}`);
    }

    console.log("[UPLOAD] File validated, uploading to Cloudinary...");

    const uploadResult = await cloudinary.uploader.upload(filePath, {
      resource_type: "auto",
    });

    console.log("[UPLOAD] Success! URL:", uploadResult.secure_url);

    // Delete temporary file after successful upload
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log("[UPLOAD] Temp file deleted:", filePath);
    }

    return uploadResult.secure_url;
  } catch (error) {
    console.error("\n========== CLOUDINARY ERROR ==========");

    console.log("Error name:", error.name);
    console.log("Error message:", error.message);
    console.log("HTTP status:", error.http_code);

    if (error.error) {
      console.log("Cloudinary error details:", error.error);
    }

    if (error.response?.data) {
      console.log("Response data:", error.response.data);
    }

    if (error.response?.headers?.["x-cld-error"]) {
      console.log(
        "Cloudinary response:",
        error.response.headers["x-cld-error"],
      );
    }

    console.dir(error, { depth: 5 });

    console.error("======================================");

    // Delete temporary file even when upload fails
    try {
      if (filePath && fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        console.log("[UPLOAD] Temp file deleted on error:", filePath);
      }
    } catch (deleteError) {
      console.error("[UPLOAD] Error deleting temp file:", deleteError.message);
    }

    throw error;
  }
};

export default uploadOnCloudinary;
export { cloudinary };
