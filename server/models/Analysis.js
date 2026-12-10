
const mongoose = require("mongoose");

const requirementSchema = new mongoose.Schema(
  {
    requirement: { type: String, required: true },
    status: {
      type: String,
      enum: ["matched", "partial", "missing"],
      required: true,
    },
    evidence: { type: String, default: "" },
    explanation: { type: String, default: "" },
  },
  { _id: false }
);

const analysisSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    fileName: {
      type: String,
      required: true,
      trim: true,
    },
    jobDescription: {
      type: String,
      required: true,
    },
    resumeTextLength: {
      type: Number,
      required: true,
    },
    score: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    requirements: {
      type: [requirementSchema],
      default: [],
    },
    matchedSkills: {
      type: [String],
      default: [],
    },
    partialMatches: {
      type: [String],
      default: [],
    },
    missingSkills: {
      type: [String],
      default: [],
    },
    strengths: {
      type: [String],
      default: [],
    },
    improvementAreas: {
      type: [String],
      default: [],
    },
    suggestions: {
      type: [String],
      default: [],
    },
    summary: {
      type: String,
      default: "",
    },
    disclaimer: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Analysis", analysisSchema);
