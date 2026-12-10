const express = require("express");
const mongoose = require("mongoose");
const requireAuth = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");
const { extractResumeText } = require("../services/documentParser");
const { analyzeResumeWithAI } = require("../services/aiAnalysisService");
const Analysis = require("../models/Analysis");

const router = express.Router();

// All routes require a valid JWT.
router.use(requireAuth);

// POST /api/analyses/analyze
// Auth runs before upload so unauthenticated requests never touch multer.
router.post("/analyze", (req, res, next) => {
  upload.single("resume")(req, res, async (error) => {
    if (error) return next(error);

    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "Please upload a resume.",
        });
      }

      const jobDescription = req.body.jobDescription;

      if (
        typeof jobDescription !== "string" ||
        jobDescription.trim().length < 30
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide a job description of at least 30 characters.",
        });
      }

      const resumeText = await extractResumeText(req.file);
      const match = await analyzeResumeWithAI(resumeText, jobDescription.trim());

      const savedAnalysis = await Analysis.create({
        userId: req.user.id,          // always from verified JWT, never from client
        fileName: req.file.originalname,
        jobDescription: jobDescription.trim(),
        resumeTextLength: resumeText.length,
        score: match.score,
        requirements: match.requirements,
        matchedSkills: match.matchedSkills,
        partialMatches: match.partialMatches,
        missingSkills: match.missingSkills,
        strengths: match.strengths,
        improvementAreas: match.improvementAreas,
        suggestions: match.suggestions,
        summary: match.summary,
        disclaimer: match.disclaimer,
      });

      return res.status(201).json({
        success: true,
        analysisId: savedAnalysis._id,
        fileName: savedAnalysis.fileName,
        extractedTextLength: resumeText.length,
        match,
      });
    } catch (error) {
      next(error);
    }
  });
});

// GET /api/analyses/history
// Returns only the authenticated user's reports, newest first.
router.get("/history", async (req, res, next) => {
  try {
    const analyses = await Analysis.find({ userId: req.user.id })
      .select("-jobDescription -requirements.evidence -userId")
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    return res.json({
      success: true,
      count: analyses.length,
      analyses,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/analyses/history/:id
// Returns one report only if it belongs to the authenticated user.
router.get("/history/:id", async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid analysis ID.",
      });
    }

    const analysis = await Analysis.findOne({
      _id: id,
      userId: req.user.id,
    })
      .select("-userId")
      .lean();

    if (!analysis) {
      return res.status(404).json({
        success: false,
        message: "Analysis not found.",
      });
    }

    return res.json({
      success: true,
      analysis,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
