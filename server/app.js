const express = require("express");
const cors = require("cors");
const analysisRoutes = require("./routes/analysisRoutes");
const geminiRoutes = require("./routes/geminiRoutes");
const authRoutes = require("./routes/authRoutes");

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json({ limit: "1mb" }));

app.use("/api/auth", authRoutes);
app.use("/api/analyses", analysisRoutes);
app.use("/api/gemini", geminiRoutes);

app.get("/api/health", (_req, res) => {
  res.json({ status: "OK", message: "ResumeFit AI API is running" });
});

// Global error handler — never expose stack traces to the client.
app.use((error, _req, res, _next) => {
  const status =
    error.status ||
    (error instanceof URIError ? 400 : 500);

  const message =
    status < 500
      ? error.message || "Bad request."
      : "Something went wrong. Please try again.";

  if (status >= 500) {
    console.error("[server error]", error.message);
  }

  if (res.headersSent) return;
  res.status(status).json({ success: false, message });
});

module.exports = app;
