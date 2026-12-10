import { useRef } from "react";
import {
  ArrowRight,
  FileText,
  FileUp,
  LoaderCircle,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";

export default function ResumeUpload({
  file,
  jobDescription,
  loading,
  error,
  onFileSelect,
  onFileRemove,
  onJobDescriptionChange,
  onSubmit,
}) {
  const fileInput = useRef(null);

  function handleFileChange(e) {
    onFileSelect(e.target.files?.[0]);
  }

  function handleDrop(e) {
    e.preventDefault();
    onFileSelect(e.dataTransfer.files?.[0]);
  }

  function handleRemove() {
    onFileRemove();
    if (fileInput.current) fileInput.current.value = "";
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-6 py-5 sm:px-8">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-violet-50 p-2.5 text-violet-600">
            <FileUp size={22} />
          </div>
          <div>
            <h2 className="text-lg font-bold">Analyze your resume</h2>
            <p className="mt-1 text-sm text-slate-500">
              Upload your resume and provide your target job.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={onSubmit} className="space-y-7 p-6 sm:p-8">
        {/* File input */}
        <div>
          <div className="mb-3 flex items-center justify-between gap-3">
            <label htmlFor="resume-file" className="text-sm font-bold">
              1. Upload your resume
            </label>
            <span className="text-xs text-slate-400">PDF or DOCX · Max 5 MB</span>
          </div>

          <input
            id="resume-file"
            ref={fileInput}
            type="file"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            className="hidden"
            onChange={handleFileChange}
          />

          {file ? (
            <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
              <div className="rounded-lg bg-white p-3 text-emerald-600">
                <FileText size={23} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-slate-800">{file.name}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {(file.size / 1024).toFixed(0)} KB · Selected locally
                </p>
              </div>
              <button
                type="button"
                onClick={handleRemove}
                className="rounded-lg p-2 text-slate-400 hover:bg-white hover:text-red-500"
                aria-label="Remove resume"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ) : (
            <label
              htmlFor="resume-file"
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              className="group flex min-h-44 w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/70 px-4 py-7 text-center transition hover:border-violet-400 hover:bg-violet-50/40"
            >
              <div className="mb-3 rounded-xl bg-white p-3 text-violet-600 shadow-sm transition group-hover:-translate-y-0.5">
                <Upload size={24} />
              </div>
              <span className="text-sm font-bold">Click to upload or drag your file here</span>
              <span className="mt-2 text-xs text-slate-400">PDF or Word document</span>
            </label>
          )}
        </div>

        {/* Job description */}
        <div>
          <div className="mb-3 flex items-center justify-between gap-3">
            <label htmlFor="job-description" className="text-sm font-bold">
              2. Paste the job description
            </label>
            <span className="text-xs text-slate-400">{jobDescription.length} characters</span>
          </div>
          <textarea
            id="job-description"
            value={jobDescription}
            onChange={(e) => onJobDescriptionChange(e.target.value)}
            placeholder="Example: We are looking for a Full Stack Developer with React.js, Node.js, Express.js, MongoDB and REST API experience..."
            rows={7}
            className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm leading-6 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-50"
          />
          <p className="mt-2 text-xs leading-5 text-slate-400">
            Include responsibilities, required skills, and qualifications for a more useful comparison.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm leading-6 text-red-600"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-4 text-sm font-bold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-700 disabled:cursor-wait disabled:opacity-70"
        >
          {loading ? (
            <>
              <LoaderCircle size={19} className="animate-spin" />
              Gemini is analyzing your resume...
            </>
          ) : (
            <>
              <Sparkles size={19} />
              Analyze with AI
              <ArrowRight size={18} />
            </>
          )}
        </button>

        <p className="text-center text-xs leading-5 text-slate-400">
          AI-generated feedback · Review suggestions before updating your resume.
        </p>
      </form>
    </div>
  );
}
