import { parsePracticeStructure, flattenProblems } from "@/lib/parsePracticeStructure";
import { LogbookDashboard, ProblemProgressLink } from "./components/CompletionTracker";
import { CollapsibleMonth, CollapsibleWeek } from "./components/CollapsibleSection";
import { DailyQuote } from "./components/DailyQuote";

export default function Home() {
  const tree = parsePracticeStructure();
  const allProblems = flattenProblems();
  const totalCount = allProblems.length;
  const dashboardProblems = allProblems.map(({ slug, title, href, day, month, week }) => ({
    slug,
    title,
    href,
    day,
    month,
    week,
  }));

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            {
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "Algorithm Logbook",
              url: "https://algo.ppradosh.com",
              description:
                "Practice data structures and algorithms with free daily coding problems, clear explanations, Python solutions, and complexity analysis.",
            },
            {
              "@context": "https://schema.org",
              "@type": "ItemList",
              name: "DSA Problems",
              numberOfItems: totalCount,
              itemListElement: allProblems.map((p, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: p.title,
                url: `https://algo.ppradosh.com${p.href}`,
              })),
            },
          ]).replace(/</g, "\\u003c"),
        }}
      />
      <article>
        <LogbookDashboard problems={dashboardProblems}>
          <DailyQuote />

          <section className="mt-8" aria-labelledby="curriculum-title">
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <h2 id="curriculum-title" className="text-xl font-bold tracking-tight">Your curriculum</h2>
                <p className="text-sm text-muted mt-1">A guided sequence, organized by week.</p>
              </div>
              <span className="shrink-0 rounded-full border border-card-border px-3 py-1 text-xs font-medium text-muted">
                {totalCount} entries
              </span>
            </div>

            {tree.map((month) => (
              <CollapsibleMonth key={month.month} monthNumber={month.month}>
                {month.weeks.map((week) => (
                  <CollapsibleWeek
                    key={week.week}
                    monthNumber={month.month}
                    weekNumber={week.week}
                  >
                    <div className="grid gap-2">
                      {week.problems.map((problem) => (
                        <ProblemProgressLink key={problem.slug} problem={problem} />
                      ))}
                    </div>
                  </CollapsibleWeek>
                ))}
              </CollapsibleMonth>
            ))}
          </section>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-card-border pt-5 text-xs text-muted">
            <a className="hover:text-accent transition-colors" href="https://github.com/prpigitcse/dsa-daily-practice" target="_blank" rel="noopener noreferrer">Project on GitHub</a>
            <a className="hover:text-accent transition-colors" href="https://github.com/prpigitcse/dsa-daily-practice/issues" target="_blank" rel="noopener noreferrer">Report an issue</a>
            <a className="hover:text-accent transition-colors" href="https://github.com/prpigitcse/dsa-daily-practice/discussions" target="_blank" rel="noopener noreferrer">Join discussions</a>
          </div>
        </LogbookDashboard>
      </article>
    </>
  );
}
