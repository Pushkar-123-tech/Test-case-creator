import express from "express"
import cors from "cors"
import morgan from "morgan"
import path from "path"
import fs from "fs"
import { fileURLToPath } from "url"
import aiRoutes from "./routes/aiRoutes.js"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app=express();
app.use(cors({
  origin: ["https://test-case-creator-70ae3.web.app", "http://localhost:5173"],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({extended:true}));
app.use(morgan("dev"));

// Serve static files from the frontend build directory
const frontendDistPath = path.join(__dirname, "../frontend/dist")
app.use(express.static(frontendDistPath))

// Root route
app.get("/", (req, res) => {
  res.send("API is running 🚀");
});

// Health check endpoint
app.get("/health",(req,res)=>{
    res.json({
        success:true,
        message:"API is running",
    });
});

// AI Routes
app.use("/api/ai", aiRoutes);

// Dashboard endpoint
app.get("/dashboard", (req, res) => {
    res.json({
        success: true,
        message: "Dashboard endpoint"
    });
});

// Catch-all route for unknown API requests
app.use("/api/*path", (req, res) => {
    res.status(404).json({
        success: false,
        message: "API endpoint not found"
    });
});

// For all other routes, send the running message or redirect (optional)
app.get("*path", (req, res) => {
    res.send("API is running 🚀 - Visit the frontend at https://test-case-creator-70ae3.web.app");
});

export default app;
