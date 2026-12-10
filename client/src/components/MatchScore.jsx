export default function MatchScore({ score, summary, fileName, matchedSkills, partialMatches, missingSkills }) {
  const safeScore = Math.max(0, Math.min(100, score));

  return (
    <>
      <div className="my-6 flex items-center gap-5">
        <div
          className="flex h-28 w-28 shrink-0 items-center justify-center rounded-full border-8 border-violet-100 bg-violet-50"
          aria-label={`Match score ${safeScore}%`}
        >
          <span className="text-3xl font-extrabold text-violet-700">{safeScore}%</span>
        </div>
        <div className="min-w-0">
          <p className="font-bold">Overall job alignment</p>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            {summary || "Review the requirement breakdown and recommendations below."}
          </p>
          {fileName && (
            <p className="mt-2 break-all text-xs text-slate-400">File: {fileName}</p>
          )}
        </div>
      </div>

      <div className="mb-6">
        <div className="mb-2 flex justify-between text-xs">
          <span className="text-slate-500">Requirement alignment</span>
          <span className="font-semibold text-violet-700">{safeScore}%</span>
        </div>
        <div
          className="h-2 overflow-hidden rounded-full bg-slate-100"
          role="progressbar"
          aria-valuenow={safeScore}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Resume match score"
        >
          <div
            className="h-full rounded-full bg-violet-600 transition-all"
            style={{ width: `${safeScore}%` }}
          />
        </div>
      </div>

      <div className="mb-6 grid grid-cols-3 gap-2">
        <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-center">
          <p className="text-2xl font-extrabold text-emerald-700">{matchedSkills.length}</p>
          <p className="mt-1 text-xs text-emerald-700">Matched</p>
        </div>
        <div className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-center">
          <p className="text-2xl font-extrabold text-blue-700">{partialMatches.length}</p>
          <p className="mt-1 text-xs text-blue-700">Partial</p>
        </div>
        <div className="rounded-xl border border-amber-100 bg-amber-50 p-3 text-center">
          <p className="text-2xl font-extrabold text-amber-700">{missingSkills.length}</p>
          <p className="mt-1 text-xs text-amber-700">Missing</p>
        </div>
      </div>
    </>
  );
}
