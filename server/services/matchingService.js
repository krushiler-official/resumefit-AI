
const SKILL_ALIASES = {
  JavaScript: ["javascript"],
  TypeScript: ["typescript"],
  React: ["react", "react.js", "reactjs"],
  "Node.js": ["node.js", "nodejs"],
  "Express.js": ["express", "express.js", "expressjs"],
  MongoDB: ["mongodb"],
  PostgreSQL: ["postgresql", "postgres"],
  SQL: ["sql"],
  Python: ["python"],
  FastAPI: ["fastapi"],
  Django: ["django"],
  "REST API": ["rest api", "rest apis"],
  Git: ["git"],
  Docker: ["docker"],
  "Tailwind CSS": ["tailwind css", "tailwindcss"],
  HTML: ["html", "html5"],
  CSS: ["css", "css3"],
};

function normalizeText(text = "") {
  return String(text)
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function containsAlias(text, alias) {
  const escaped = escapeRegex(alias);

  // Match complete terms, not partial words.
  const pattern = new RegExp(
    `(^|[^a-z0-9])${escaped}($|[^a-z0-9])`,
    "i"
  );

  return pattern.test(text);
}

function findSkills(text) {
  const normalized = normalizeText(text);
  const detectedSkills = [];

  for (const [canonicalSkill, aliases] of Object.entries(SKILL_ALIASES)) {
    const found = aliases.some((alias) =>
      containsAlias(normalized, alias)
    );

    if (found) {
      detectedSkills.push(canonicalSkill);
    }
  }

  return detectedSkills;
}

function calculateMatch(resumeText, jobDescription) {
  const resumeSkills = findSkills(resumeText);
  const requiredSkills = findSkills(jobDescription);

  const resumeSkillSet = new Set(resumeSkills);

  const matchedSkills = requiredSkills.filter((skill) =>
    resumeSkillSet.has(skill)
  );

  const missingSkills = requiredSkills.filter(
    (skill) => !resumeSkillSet.has(skill)
  );

  const score =
    requiredSkills.length > 0
      ? Math.round(
          (matchedSkills.length / requiredSkills.length) * 100
        )
      : 0;

  return {
    score,
    matchedSkills,
    missingSkills,
    resumeSkills,
    requiredSkills,
    message:
      requiredSkills.length > 0
        ? "Preliminary skill overlap score based on detected technologies."
        : "No supported skills were detected in the job description.",
  };
}

module.exports = { calculateMatch };
