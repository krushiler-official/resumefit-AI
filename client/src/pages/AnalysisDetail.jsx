import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, CircleHelp, Download, LoaderCircle, XCircle } from "lucide-react";
import { getAnalysisById } from "../services/api";
import { generateAnalysisPdf } from "../utils/generateAnalysisPdf";

const statusConfig = {
  matched: { label: "Matched", icon: CheckCircle2, color: "text-emerald-700 bg-emerald-50" },
  partial: { label: "Partial match", icon: CircleHelp, color: "text-amber-700 bg-amber-50" },
  missing: { label: "Not found", icon: XCircle, color: "text-rose-700 bg-rose-50" },
};

function FeedbackSection({ title, items, color }) {
  if (!items?.length) return null;
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-lg font-bold">{title}</h2>
      <ul className="space-y-3">
        {items.map((item, index) => (
          <li key={`${index}-${item}`} className={`rounded-xl p-3 text-sm leading-6 ${color}`}>
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function AnalysisDetail() {
  const { id } = useParams();
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pdfError, setPdfError] = useState("");
  const [pdfLoading, setPdfLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadReport() {
      setLoading(true);
      setError("");
      try {
        const data = await getAnalysisById(id);
        if (!cancelled) setAnalysis(data.analysis);
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || "Could not load this saved report.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadReport();
    return () => { cancelled = true; };
  }, [id]);

  async function handleDownloadPdf() {
    setPdfError("");
    setPdfLoading(true);
    try {
      generateAnalysisPdf(analysis);
    } catch {
      setPdfError("PDF generation failed. Please try again.");
    } finally {
      setPdfLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <Link
          to="/history"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Back to history
        </Link>

        {loading && (
          <p className="rounded-2xl bg-white p-8 text-slate-500">Loading saved report...</p>
        )}

        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
            <h1 className="text-xl font-bold text-red-800">Unable to open report</h1>
            <p className="mt-2 text-red-700">{error}</p>
            <Link to="/history" className="mt-4 inline-block font-semibold text-red-800 underline">
              Return to history
            </Link>
          </div>
        )}

        {!loading && analysis && (
          <div className="space-y-6">
            {/* Header */}
            <header className="rounded-3xl bg-slate-900 p-7 text-white sm:p-10">
              <p className="text-sm font-semibold text-blue-300">RESUMEFIT AI · SAVED REPORT</p>
              <h1 className="mt-3 wrap-break-word text-2xl font-bold sm:text-3xl">{analysis.fileName}</h1>
              <p className="mt-2 text-sm text-slate-300">
                Analyzed{" "}
                {analysis.createdAt
                  ? new Date(analysis.createdAt).toLocaleString()
                  : "date unavailable"}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-6">
                <div>
                  <p className="text-sm text-slate-300">Match score</p>
                  <p className="mt-1 text-5xl font-bold">{analysis.score}%</p>
                </div>
                <div className="h-14 w-px bg-slate-700" />
                <div className="text-sm leading-6 text-slate-300">
                  {analysis.summary || "Saved resume analysis"}
                </div>
              </div>

              {/* Download button */}
              <div className="mt-6">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={pdfLoading}
                  className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-violet-900/40 transition hover:bg-violet-500 disabled:opacity-70"
                >
                  {pdfLoading ? (
                    <LoaderCircle size={16} className="animate-spin" />
                  ) : (
                    <Download size={16} />
                  )}
                  Download PDF Report
                </button>
                {pdfError && (
                  <p className="mt-2 text-sm text-red-300">{pdfError}</p>
                )}
              </div>
            </header>

            {/* Requirements */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-5 text-lg font-bold">Requirement-by-requirement analysis</h2>
              <div className="space-y-4">
                {(analysis.requirements || []).map((item, index) => {
                  const status = statusConfig[item.status] || statusConfig.missing;
                  const StatusIcon = status.icon;
                  return (
                    <article
                      key={`${index}-${item.requirement}`}
                      className="rounded-xl border border-slate-200 p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <h3 className="font-semibold">{item.requirement}</h3>
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${status.color}`}>
                          <StatusIcon size={14} />
                          {status.label}
                        </span>
                      </div>
                      {item.explanation && (
                        <p className="mt-3 text-sm leading-6 text-slate-600">{item.explanation}</p>
                      )}
                      {item.evidence && (
                        <div className="mt-3 rounded-lg bg-slate-50 p-3">
                          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Resume evidence
                          </p>
                          <p className="mt-1 text-sm leading-6 text-slate-700">{item.evidence}</p>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>

            <div className="grid gap-6 md:grid-cols-2">
              <FeedbackSection title="Strengths" items={analysis.strengths} color="bg-emerald-50 text-emerald-900" />
              <FeedbackSection title="Areas to improve" items={analysis.improvementAreas} color="bg-amber-50 text-amber-900" />
            </div>

            <FeedbackSection title="Recommended next steps" items={analysis.suggestions} color="bg-blue-50 text-blue-900" />

            {analysis.disclaimer && (
              <p className="text-sm leading-6 text-slate-500">{analysis.disclaimer}</p>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
