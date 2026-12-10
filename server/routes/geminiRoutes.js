const express = require("express");
const { testGeminiConnection } = require("../services/geminiService");

const router = express.Router();

router.get("/test", async (req, res) => {
  try {
    const message = await testGeminiConnection();

    res.json({
      success: true,
      message,
    });
  
} catch (error) {
  console.error("Gemini error name:", error.name);
  console.error("Gemini error message:", error.message);
  console.error("Gemini error status:", error.status);

  res.status(500).json({
    success: false,
    message: "Gemini request failed. Check the backend terminal.",
  });
}

});

module.exports = router;
