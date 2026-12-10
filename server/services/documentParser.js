
const { PDFParse } = require("pdf-parse");
const mammoth = require("mammoth");

async function extractResumeText(file) {
  const fileName = file.originalname.toLowerCase();
  let text = "";

  if (fileName.endsWith(".pdf")) {
    const parser = new PDFParse({ data: file.buffer });

    try {
      const result = await parser.getText();
      text = result.text;
    } finally {
      await parser.destroy();
    }
  } else if (fileName.endsWith(".docx")) {
    const result = await mammoth.extractRawText({
      buffer: file.buffer,
    });

    text = result.value;
  } else {
    throw new Error("Unsupported document format.");
  }

  text = text.replace(/\s+/g, " ").trim();

  if (!text) {
    throw new Error(
      "No readable text found. The PDF may be scanned or image-based."
    );
  }

  return text;
}

module.exports = { extractResumeText };
