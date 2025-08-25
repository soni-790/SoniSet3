import dotenv from "dotenv";
import connectDB from "./config/dbConnect.js";
import express from "express";
import authRoutes from "./routes/authRoutes.js";
import fileRoutes from "./routes/fileRoutes.js";
import emailRoutes from "./routes/emailRoutes.js";

dotenv.config();

const app = express();
app.use(express.json());
 
connectDB();

app.get('/', (req, res) => {
  res.send('Welcome to MY SITE');
});

app.use("/api/auth", authRoutes);
app.use("/api/files", fileRoutes);
app.use('/api/send-email', emailRoutes);

app.get("/", (req, res) => {
  res.send("File Sharing Backend Running...");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));