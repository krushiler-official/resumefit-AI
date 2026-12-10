import { Check, X } from "lucide-react";

const STATUS_STYLE = {
  matched: "bg-emerald-50 text-emerald-700 border-emerald-100",
  partial: "bg-blue-50 text-blue-700 border-blue-100",
  missing: "bg-amber-50 text-amber-700 border-amber-100",
};

const STATUS_LABEL = {
  matched: "Matched",
  partial: "Partially matched",
  missing: "Missing evidence",
};

function SkillChips({ skills, variant }) {
  if (!skills.length) return null;

  const chipClass =
    variant === "matched"
      ? "inline-flex items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700"
      : variant === "partial"
      ? "rounded-full border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700"
      : "inline-flex items-center gap-1.5 rounded-full border border-amber-100 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-700";

  return (
    <div className="flex flex-wrap gap-2">
      {skills.map((skill, i) => (
        <span key={`${skill}-${i}`} className={chipClass}>
          {variant === "matched" && <Check size={13} />}
          {variant === "missing" && <X size={13} />}
          {skill}
        </span>
      ))}
    </div>
  );
}

export default function RequirementList({ matchedSkills, partialMatches, missingSkills, requirements }) {
  return (
    <>
      {/* Matched */}
      <div className="mb-5">
        <h3 className="mb-3 text-sm font-bold">Matched requirements ({matchedSkills.length})</h3>
        {matchedSkills.length > 0 ? (
          <SkillChips skills={matchedSkills} variant="matched" />
        ) : (
          <p className="text-sm text-slate-500">No requirements were classified as fully matched.</p>
        )}
      </div>

      {/* Partial */}
      <div className="mb-5">
        <h3 className="mb-3 text-sm font-bold">Partially matched ({partialMatches.length})</h3>
        {partialMatches.length > 0 ? (
          <SkillChips skills={partialMatches} variant="partial" />
        ) : (
          <p className="text-sm text-slate-500">No partially matched requirements were identified.</p>
        )}
      </div>

      {/* Missing */}
      <div className="mb-6">
        <h3 className="mb-3 text-sm font-bold">Missing evidence ({missingSkills.length})</h3>
        {missingSkills.length > 0 ? (
          <SkillChips skills={missingSkills} variant="missing" />
        ) : (
          <p className="text-sm text-slate-500">No unsupported requirements were identified.</p>
        )}
        <p className="mt-2 text-xs leading-5 text-slate-400">
          Missing evidence means the resume doesn't demonstrate the requirement. It doesn't necessarily mean you lack that skill.
        </p>
      </div>

      {/* Full breakdown */}
      {requirements.length > 0 && (
        <div className="mb-6">
          <h3 className="mb-3 text-sm font-bold">Job requirement breakdown</h3>
          <div className="space-y-3">
            {requirements.map((item, i) => (
              <div key={`${item.requirement}-${i}`} className="rounded-xl border border-slate-200 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold">{item.requirement}</p>
                  <span
                    className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${
                      STATUS_STYLE[item.status] || "border-slate-200 bg-slate-50 text-slate-600"
                    }`}
                  >
                    {STATUS_LABEL[item.status] || item.status}
                  </span>
                </div>
                {item.evidence && (
                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    <strong>Resume evidence:</strong> {item.evidence}
                  </p>
                )}
                {item.explanation && (
                  <p className="mt-2 text-sm leading-6 text-slate-500">{item.explanation}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
