
const { GoogleGenAI } = require("@google/genai");

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("GEMINI_API_KEY is missing from server/.env");
}

const ai = new GoogleGenAI({ apiKey });

async function testGeminiConnection() {
  const response = await ai.models.generateContent({
    model: "gemini-3.8-flash",
    contents: "Reply with exactly: ResumeFit AI connected",
  });

  return response.text;
}

module.exports = { testGeminiConnection };
