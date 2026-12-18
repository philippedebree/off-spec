// Page shell: a sticky "stage" panel on the left (the glass, kinetic type or the
// ingredient picker) and a scrolling content panel on the right with the nav.
// No hooks, so it can be used from server and client components alike.
import Link from "next/link";
import SiteNav from "./SiteNav";
import ThemeToggle from "./ThemeToggle";

export default function Split({
  stage,
  stageFooter,
  children,
  stageOnMobile = "top",
  scrollStage = false,
}: {
  stage: React.ReactNode;
  /** Left side of the stage's bottom bar (the right side is the theme toggle). */
  stageFooter?: React.ReactNode;
  children: React.ReactNode;
  /** On phones: show the stage above the content, or leave it out. */
  stageOnMobile?: "top" | "hidden";
  /** Let tall stage content (the picker) scroll inside the panel. */
  scrollStage?: boolean;
}) {
  return (
    <div className="grid min-h-[calc(100vh-12px)] gap-1.5 sm:min-h-[calc(100vh-16px)] sm:gap-2 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <aside
        className={`panel relative flex-col overflow-hidden lg:sticky lg:top-2 lg:flex lg:h-[calc(100vh-16px)] ${
          stageOnMobile === "hidden" ? "hidden" : "flex"
        }`}
      >
        <div className={`relative min-h-0 flex-1 ${scrollStage ? "overflow-y-auto" : ""}`}>{stage}</div>
        <div className="mono flex items-center justify-between gap-4 px-5 py-4 text-ink-60 sm:px-6">
          <span className="min-w-0 truncate">{stageFooter ?? "Off-Spec · cocktail repository"}</span>
          <ThemeToggle />
        </div>
      </aside>

      <div className="panel flex min-w-0 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 pt-5 sm:px-8 sm:pt-6">
          <SiteNav />
          <Link href="/" className="mono hidden text-ink sm:inline-block">
            <span className="roll">
              <span data-text="Off-Spec ↗">Off-Spec ↗</span>
            </span>
          </Link>
        </header>
        <main className="flex-1 px-5 pt-12 pb-16 sm:px-8 sm:pt-20">{children}</main>
        <footer className="mono flex flex-wrap justify-between gap-2 border-t border-line px-5 py-4 text-ink-60 sm:px-8">
          <span>Specs are facts; method text is our own</span>
          <span>© 2026 Off-Spec</span>
        </footer>
      </div>
    </div>
  );
}
