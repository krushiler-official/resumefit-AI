export default function Footer() {
  return (
    <footer className="flex flex-col justify-between gap-3 border-t border-slate-200 py-7 text-xs text-slate-400 sm:flex-row sm:items-center">
      <p>© {new Date().getFullYear()} ResumeFit AI · Learning project</p>
      <p>Match scores estimate resume alignment, not hiring probability.</p>
    </footer>
  );
}
