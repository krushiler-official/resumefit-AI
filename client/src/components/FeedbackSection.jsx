import { CheckCircle2, Target } from "lucide-react";

/**
 * variant: "strengths" | "improvements" | "suggestions"
 */
export default function FeedbackSection({ title, items, variant }) {
  if (!items?.length) return null;

  if (variant === "suggestions") {
    return (
      <div className="mb-6 rounded-xl border border-violet-100 bg-violet-50/70 p-4">
        <h3 className="mb-3 text-sm font-bold text-violet-950">{title}</h3>
        <ol className="list-decimal space-y-2 pl-5 text-sm leading-6 text-slate-700">
          {items.map((item, i) => (
            <li key={`${i}-${item}`}>{item}</li>
          ))}
        </ol>
      </div>
    );
  }

  return (
    <div className="mb-6">
      <h3 className="mb-3 text-sm font-bold">{title}</h3>
      <ul className="space-y-3">
        {items.map((item, i) => (
          <li key={`${i}-${item}`} className="flex gap-2 text-sm leading-6 text-slate-600">
            {variant === "strengths" ? (
              <CheckCircle2 size={17} className="mt-1 shrink-0 text-emerald-500" />
            ) : (
              <Target size={17} className="mt-1 shrink-0 text-amber-500" />
            )}
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
