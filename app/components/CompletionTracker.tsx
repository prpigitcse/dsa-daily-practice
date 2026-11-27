"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "dsa-completed";
const COMPLETION_EVENT = "dsa-completed-change";

export interface LogbookProblem {
    slug: string;
    title: string;
    href: string;
    day: number;
    month: number;
    week: number;
}

type CompletionContextValue = {
    completed: Set<string>;
    nextSlug: string | null;
    ready: boolean;
};

const CompletionContext = createContext<CompletionContextValue>({
    completed: new Set(),
    nextSlug: null,
    ready: false,
});

function readCompleted(): string[] {
    try {
        const value: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
        return Array.isArray(value) && value.every((slug) => typeof slug === "string")
            ? value
            : [];
    } catch {
        return [];
    }
}

export function LogbookDashboard({
    problems,
    children,
}: {
    problems: LogbookProblem[];
    children: React.ReactNode;
}) {
    const [completedSlugs, setCompletedSlugs] = useState<string[]>([]);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        const sync = () => {
            setCompletedSlugs(readCompleted());
            setReady(true);
        };

        sync();
        window.addEventListener("storage", sync);
        window.addEventListener(COMPLETION_EVENT, sync);
        window.addEventListener("pageshow", sync);
        return () => {
            window.removeEventListener("storage", sync);
            window.removeEventListener(COMPLETION_EVENT, sync);
            window.removeEventListener("pageshow", sync);
        };
    }, []);

    const knownSlugs = useMemo(() => new Set(problems.map((problem) => problem.slug)), [problems]);
    const completed = useMemo(
        () => new Set(completedSlugs.filter((slug) => knownSlugs.has(slug))),
        [completedSlugs, knownSlugs],
    );
    const nextProblem = ready ? problems.find((problem) => !completed.has(problem.slug)) : problems[0];
    const percent = problems.length ? Math.round((completed.size / problems.length) * 100) : 0;

    return (
        <CompletionContext.Provider
            value={{ completed, nextSlug: nextProblem?.slug ?? null, ready }}
        >
            <section className="mb-10 space-y-4" aria-labelledby="logbook-title">
                <div className="rounded-2xl border border-card-border bg-card p-5 sm:p-7 shadow-[var(--shadow)]">
                    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6">
                        <div className="max-w-xl">
                            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent mb-3">
                                Your study log
                            </p>
                            <h1 id="logbook-title" className="text-3xl sm:text-4xl font-bold tracking-tight mb-3">
                                Build your DSA practice, one day at a time.
                            </h1>
                            <p className="text-muted leading-relaxed">
                                A clear path through data structures and algorithms. Pick up the next problem whenever you’re ready.
                            </p>
                        </div>

                        <div className="sm:min-w-44 sm:text-right">
                            <p className="text-xs text-muted uppercase tracking-wider mb-1">Your progress</p>
                            <p className="text-3xl font-bold tracking-tight tabular-nums">
                                {ready ? completed.size : "—"}
                                <span className="text-muted text-lg font-medium"> / {problems.length}</span>
                            </p>
                            <p className="text-sm text-muted">problems completed</p>
                        </div>
                    </div>

                    <div className="mt-6">
                        <div
                            className="h-2.5 rounded-full bg-muted-bg overflow-hidden"
                            role="progressbar"
                            aria-label="Logbook completion"
                            aria-valuemin={0}
                            aria-valuemax={problems.length}
                            aria-valuenow={ready ? completed.size : 0}
                        >
                            <div
                                className="h-full rounded-full bg-accent transition-all duration-500 ease-out"
                                style={{ width: `${ready ? percent : 0}%` }}
                            />
                        </div>
                        <div className="flex justify-between text-xs text-muted mt-2">
                            <span>{ready ? `${percent}% complete` : "Loading progress…"}</span>
                            <span>{ready ? problems.length - completed.size : problems.length} to go</span>
                        </div>
                    </div>
                </div>

                {nextProblem ? (
                    <Link
                        href={nextProblem.href}
                        className="group flex items-center justify-between gap-4 rounded-2xl border border-accent/30 bg-accent-bg/50 px-5 py-4 sm:px-6 hover:border-accent/60 hover:shadow-[var(--shadow)] transition-all"
                    >
                        <div className="min-w-0">
                            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent mb-1">
                                {completed.size === 0 ? "Start your first entry" : "Continue your logbook"}
                            </p>
                            <p className="font-semibold truncate">Day {nextProblem.day}: {nextProblem.title}</p>
                            <p className="text-xs text-muted mt-1">Month {nextProblem.month} · Week {nextProblem.week}</p>
                        </div>
                        <span className="inline-flex items-center gap-2 shrink-0 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white group-hover:opacity-90">
                            Open problem
                            <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M5 12h14" />
                                <path d="m12 5 7 7-7 7" />
                            </svg>
                        </span>
                    </Link>
                ) : (
                    <div className="rounded-2xl border border-success/30 bg-success-bg/40 px-5 py-4">
                        <p className="font-semibold text-success">Every problem is complete.</p>
                        <p className="text-sm text-muted mt-1">Revisit any entry to review its approach or code.</p>
                    </div>
                )}
            </section>

            {children}
        </CompletionContext.Provider>
    );
}

export function ProblemProgressLink({ problem }: { problem: LogbookProblem }) {
    const { completed, nextSlug, ready } = useContext(CompletionContext);
    const isComplete = completed.has(problem.slug);
    const isNext = ready && problem.slug === nextSlug && !isComplete;

    return (
        <Link
            href={problem.href}
            className={`group flex items-center gap-3 rounded-xl border px-3 py-3 sm:px-4 transition-all duration-200 hover:shadow-[var(--shadow)] ${isComplete
                ? "border-success/20 bg-success-bg/10 hover:border-success/40"
                : isNext
                    ? "border-accent/40 bg-accent-bg/25 hover:border-accent/70"
                    : "border-card-border bg-card hover:border-accent/40"
                }`}
        >
            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold tabular-nums ${isComplete
                ? "bg-success-bg text-success"
                : isNext
                    ? "bg-accent text-white"
                    : "bg-muted-bg text-muted group-hover:bg-accent-bg group-hover:text-accent"
                }`}>
                {isComplete ? "✓" : String(problem.day).padStart(2, "0")}
            </span>
            <span className="min-w-0 flex-1 truncate text-sm font-medium group-hover:text-accent transition-colors">
                {problem.title}
            </span>
            <span className={`hidden sm:inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-semibold uppercase tracking-wide ${isComplete
                ? "bg-success-bg text-success"
                : isNext
                    ? "bg-accent-bg text-accent"
                    : "bg-muted-bg text-muted"
                }`}>
                {isComplete ? "Done" : isNext ? "Next" : "To do"}
            </span>
            <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 transition-transform group-hover:translate-x-0.5 ${isComplete ? "text-success/60" : isNext ? "text-accent" : "text-muted/40 group-hover:text-accent"}`}>
                <polyline points="9 18 15 12 9 6" />
            </svg>
        </Link>
    );
}
