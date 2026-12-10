import { useState } from "react";
import {
  BriefcaseBusiness,
  Gauge,
  LayoutDashboard,
  LoaderCircle,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";

import { analyzeResume } from "./services/api";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ResumeUpload from "./components/ResumeUpload";
import MatchScore from "./components/MatchScore";
import RequirementList from "./components/RequirementList";
import FeedbackSection from "./components/FeedbackSection";

const FILE_LIMIT = 5 * 1024 * 1024;

function App() {
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function selectFile(selected) {
    if (!selected) return;
    if (!/\.(pdf|docx)$/i.test(selected.name)) {
      setError("Please select a PDF or DOCX resume.");
      return;
    }
    if (selected.size > FILE_LIMIT) {
      setError("Your file must be smaller than 5 MB.");
      return;
    }
    setFile(selected);
    setReport(null);
    setError("");
  }

  function removeFile() {
    setFile(null);
    setReport(null);
    setError("");
  }

  async function handleAnalyze(e) {
    e.preventDefault();
    setError("");
    setReport(null);

    if (!file) { setError("Please upload your resume first."); return; }
    if (jobDescription.trim().length < 30) {
      setError("Please enter a job description of at least 30 characters.");
      return;
    }

    setLoading(true);
    try {
      const result = await analyzeResume(file, jobDescription.trim());
      const match = result?.match;

      if (
        !result?.success || !match ||
        typeof match.score !== "number" ||
        !Array.isArray(match.requirements) ||
        !Array.isArray(match.matchedSkills) ||
        !Array.isArray(match.partialMatches) ||
        !Array.isArray(match.missingSkills) ||
        !Array.isArray(match.strengths) ||
        !Array.isArray(match.improvementAreas) ||
        !Array.isArray(match.suggestions)
      ) {
        throw new Error("The AI report format was unexpected. Check your backend response.");
      }

      setReport(result);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Could not analyze your resume. Check that the backend is running."
      );
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setFile(null);
    setJobDescription("");
    setReport(null);
    setError("");
  }

  const match = report?.match;

  return (
    <div className="min-h-screen bg-[#f8f9fc] text-[#191932]">
      <Navbar />

      <main id="top" className="mx-auto max-w-7xl px-5 py-9 sm:px-8 lg:px-12 lg:py-12">
        {/* Hero */}
        <section className="mb-10 grid gap-8 lg:grid-cols-[1.3fr_0.7fr] lg:items-center">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-100 bg-white px-3 py-2 text-xs font-semibold text-violet-700 shadow-sm">
              <Sparkles size={14} />
              Your AI career assistant
            </div>
            <h1 className="max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-[58px]">
              Your next job starts with a{" "}
              <span className="text-violet-600">better match.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-500 sm:text-lg">
              Compare your resume with a job description, discover skill gaps, understand your strengths,
              and get practical AI-powered recommendations to improve your application.
            </p>
          </div>

          {/* Illustrative card */}
          <div className="relative hidden min-h-64 items-center justify-center lg:flex">
            <div className="absolute h-56 w-56 rounded-full bg-violet-200/50 blur-3xl" />
            <div className="relative w-full max-w-sm rounded-2xl border border-white bg-white p-6 shadow-xl shadow-violet-100/70">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-medium text-slate-400">RESUMEFIT AI</div>
                  <div className="mt-1 text-lg font-bold">Smarter job matching</div>
                </div>
                <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
                  <Gauge size={23} />
                </div>
              </div>
              <div className="mt-6 space-y-4">
                {[
                  { label: "Skills and requirements", value: 90 },
                  { label: "Resume evidence", value: 78 },
                  { label: "Actionable feedback", value: 85 },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="mb-1.5 flex justify-between text-xs">
                      <span className="text-slate-500">{item.label}</span>
                      <span className="font-semibold">{item.value}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-violet-500" style={{ width: `${item.value}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-xs text-slate-400">Illustrative graphic — not a real analysis.</p>
            </div>
          </div>
        </section>

        {/* Analyzer + Report */}
        <section id="analyzer" className="grid scroll-mt-28 gap-6 xl:grid-cols-[1fr_0.95fr]">
          <ResumeUpload
            file={file}
            jobDescription={jobDescription}
            loading={loading}
            error={error}
            onFileSelect={selectFile}
            onFileRemove={removeFile}
            onJobDescriptionChange={(val) => { setJobDescription(val); setError(""); setReport(null); }}
            onSubmit={handleAnalyze}
          />

          {/* Report panel */}
          <aside id="report" className="scroll-mt-28 space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Your report</p>
                  <h2 className="mt-1 text-xl font-extrabold">AI match insights</h2>
                </div>
                <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
                  <Target size={23} />
                </div>
              </div>

              {loading ? (
                <div className="flex min-h-80 flex-col items-center justify-center text-center">
                  <div className="mb-4 rounded-2xl bg-violet-50 p-4 text-violet-600">
                    <LoaderCircle size={32} className="animate-spin" />
                  </div>
                  <h3 className="font-bold">Analyzing your resume</h3>
                  <p className="mt-2 max-w-xs text-sm leading-6 text-slate-500">
                    AI is comparing your resume with the job requirements and preparing personalized feedback.
                  </p>
                </div>
              ) : match ? (
                <div className="mt-6">
                  <div className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-xs leading-5 text-blue-800">
                    {match.disclaimer || "This score estimates alignment with the supplied job description, not your probability of being hired."}
                  </div>

                  <MatchScore
                    score={match.score}
                    summary={match.summary}
                    fileName={report.fileName}
                    matchedSkills={match.matchedSkills}
                    partialMatches={match.partialMatches}
                    missingSkills={match.missingSkills}
                  />

                  <RequirementList
                    matchedSkills={match.matchedSkills}
                    partialMatches={match.partialMatches}
                    missingSkills={match.missingSkills}
                    requirements={match.requirements}
                  />

                  <FeedbackSection title="Your strengths" items={match.strengths} variant="strengths" />
                  <FeedbackSection title="Areas to improve" items={match.improvementAreas} variant="improvements" />
                  <FeedbackSection title="Recommended next steps" items={match.suggestions} variant="suggestions" />

                  <button
                    type="button"
                    onClick={resetForm}
                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold transition hover:bg-slate-50"
                  >
                    Start a new analysis
                  </button>
                </div>
              ) : (
                <div className="mt-6 flex min-h-80 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-5 text-center">
                  <div className="mb-4 rounded-2xl bg-white p-4 text-violet-500 shadow-sm">
                    <LayoutDashboard size={28} />
                  </div>
                  <h3 className="font-bold">Your AI report will appear here</h3>
                  <p className="mt-2 max-w-xs text-sm leading-6 text-slate-500">
                    Upload your resume and paste a job description to see your match score, evidence, strengths, and improvement plan.
                  </p>
                  <div className="mt-5 flex items-center gap-2 text-xs font-medium text-violet-600">
                    <ShieldCheck size={15} />
                    AI-powered resume analysis
                  </div>
                </div>
              )}
            </div>

            {/* Info card */}
            <div className="rounded-2xl bg-[#191932] p-6 text-white">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-white/10 p-3">
                  <Zap size={21} className="text-violet-300" />
                </div>
                <div>
                  <h3 className="font-bold">Built for better applications</h3>
                  <p className="mt-1 text-xs text-slate-300">Understand your fit and improve your resume with purpose.</p>
                </div>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-white/5 p-3">
                  <TrendingUp size={18} className="text-violet-300" />
                  <p className="mt-3 text-sm font-semibold">Skill insights</p>
                  <p className="mt-1 text-xs text-slate-400">Identify improvement areas</p>
                </div>
                <div className="rounded-xl bg-white/5 p-3">
                  <BriefcaseBusiness size={18} className="text-violet-300" />
                  <p className="mt-3 text-sm font-semibold">Role alignment</p>
                  <p className="mt-1 text-xs text-slate-400">Target relevant jobs</p>
                </div>
              </div>
            </div>
          </aside>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-28 py-16 sm:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[2px] text-violet-600">Simple workflow</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Three steps to better alignment
            </h2>
            <p className="mt-4 leading-7 text-slate-500">
              Turn a job description into an actionable resume improvement plan.
            </p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              { icon: Target, number: "01", title: "Upload your resume", text: "Start with your existing resume in PDF or DOCX format." },
              { icon: Target, number: "02", title: "Analyze the role", text: "AI compares your resume against the job requirements." },
              { icon: Sparkles, number: "03", title: "Improve your application", text: "Review your strengths, evidence, and personalized suggestions." },
            ].map((item) => (
              <article
                key={item.number}
                className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-200/50"
              >
                <div className="flex items-center justify-between">
                  <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
                    <item.icon size={23} />
                  </div>
                  <span className="text-2xl font-extrabold text-slate-200">{item.number}</span>
                </div>
                <h3 className="mt-5 text-lg font-bold">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">{item.text}</p>
              </article>
            ))}
          </div>
        </section>

        <Footer />
      </main>
    </div>
  );
}

export default App;
