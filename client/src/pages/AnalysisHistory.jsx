
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, FileText, RefreshCw } from "lucide-react";
import { getAnalysisHistory } from "../services/api";

export default function AnalysisHistory() {
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadHistory() {
    setLoading(true);
    setError("");

    try {
      const data = await getAnalysisHistory();
      setAnalyses(data.analyses || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not load your analysis history."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHistory();
  }, []);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Back to dashboard
        </Link>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-600">
              ResumeFit AI
            </p>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Analysis History
            </h1>
            <p className="mt-2 text-slate-500">
              Revisit your previous resume match reports.
            </p>
          </div>

          <button
            onClick={loadHistory}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold shadow-sm hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {loading && (
          <p className="rounded-2xl bg-white p-8 text-slate-500 shadow-sm">
            Loading your saved reports...
          </p>
        )}

        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
            <p className="text-red-700">{error}</p>
            <button
              onClick={loadHistory}
              className="mt-4 font-semibold text-red-700 underline"
            >
              Try again
            </button>
          </div>
        )}

        {!loading && !error && analyses.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
            <FileText className="mx-auto mb-4 text-slate-400" size={40} />
            <h2 className="text-xl font-semibold">No reports yet</h2>
            <p className="mt-2 text-slate-500">
              Analyze a resume to see your first report here.
            </p>
            <Link
              to="/"
              className="mt-6 inline-flex rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
            >
              Analyze a resume
            </Link>
          </div>
        )}

        {!loading && !error && analyses.length > 0 && (
          <>
            <p className="mb-4 text-sm text-slate-500">
              Showing {analyses.length} recent report
              {analyses.length === 1 ? "" : "s"}
            </p>

            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {analyses.map((item) => (
                <article
                  key={item._id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="mb-5 flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                        <FileText size={22} />
                      </div>
                      <div className="min-w-0">
                        <h2
                          title={item.fileName}
                          className="truncate font-semibold"
                        >
                          {item.fileName}
                        </h2>
                        <p className="mt-1 text-xs text-slate-500">
                          {item.createdAt
                            ? new Date(item.createdAt).toLocaleDateString(
                                undefined,
                                {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                }
                              )
                            : "Date unavailable"}
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 rounded-lg bg-blue-50 px-3 py-2 text-lg font-bold text-blue-700">
                      {item.score}%
                    </span>
                  </div>

                  <div className="mb-5 grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-xl bg-emerald-50 p-3">
                      <p className="text-lg font-bold text-emerald-700">
                        {item.matchedSkills?.length || 0}
                      </p>
                      <p className="text-xs text-emerald-800">Matched</p>
                    </div>
                    <div className="rounded-xl bg-amber-50 p-3">
                      <p className="text-lg font-bold text-amber-700">
                        {item.partialMatches?.length || 0}
                      </p>
                      <p className="text-xs text-amber-800">Partial</p>
                    </div>
                    <div className="rounded-xl bg-rose-50 p-3">
                      <p className="text-lg font-bold text-rose-700">
                        {item.missingSkills?.length || 0}
                      </p>
                      <p className="text-xs text-rose-800">Missing</p>
                    </div>
                  </div>

                  <p className="mb-5 line-clamp-3 text-sm leading-6 text-slate-600">
                    {item.summary || "Resume analysis report"}
                  </p>

                  <Link
                    to={`/history/${item._id}`}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    View full report
                    <ArrowRight size={16} />
                  </Link>
                </article>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
