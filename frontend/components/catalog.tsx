"use client";

import SiteHeader from "@/components/site-header";
import { useEffect, useMemo, useState } from "react";
import {
    ArrowDownUp,
    ArrowRight,
    ChevronDown,
    Code2,
    Database,
    GitBranch,
    Search,
    Server,
    TerminalSquare,
} from "lucide-react";
import type { Category, Project } from "@/lib/types";

function ChallengeIcon({ title }: { title: string }) {
    const normalized = title.toLowerCase();
    const props = { size: 21, strokeWidth: 1.7 };
    if (normalized.includes("server") || normalized.includes("network"))
        return <Server {...props} />;
    if (normalized.includes("shell") || normalized.includes("terminal"))
        return <TerminalSquare {...props} />;
    if (normalized.includes("database")) return <Database {...props} />;
    if (normalized.includes("git")) return <GitBranch {...props} />;
    return <Code2 {...props} />;
}

function formatDifficulty(value: string) {
    return value
        .replaceAll("_", " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function Catalog() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [query, setQuery] = useState("");
    const [category, setCategory] = useState("");
    const [sortDescending, setSortDescending] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;
        fetch("/api/v1/categories", { cache: "no-store" })
            .then(async (response) => {
                if (!response.ok) throw new Error("Could not load categories.");
                return (await response.json()) as Category[];
            })
            .then((data) => {
                if (active) setCategories(data);
            })
            .catch(() => {
                if (active) setError("Could not load catalog categories.");
            });
        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        let active = true;
        const controller = new AbortController();
        const timer = window.setTimeout(async () => {
            setLoading(true);
            setError("");
            const params = new URLSearchParams();
            if (query.trim()) params.set("q", query.trim());
            if (category) params.set("category", category);
            try {
                const response = await fetch(
                    `/api/v1/projects?${params.toString()}`,
                    {
                        cache: "no-store",
                        signal: controller.signal,
                    },
                );
                if (!response.ok) {
                    const payload = await response.json().catch(() => null);
                    throw new Error(
                        payload?.detail || "Could not load projects.",
                    );
                }
                const data = (await response.json()) as Project[];
                if (active) setProjects(data);
            } catch (err) {
                if (
                    active &&
                    !(err instanceof Error && err.name === "AbortError")
                ) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Something went wrong while loading projects.",
                    );
                    setProjects([]);
                }
            } finally {
                if (active) setLoading(false);
            }
        }, 180);

        return () => {
            active = false;
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [query, category]);

    const sortedProjects = useMemo(() => {
        return [...projects].sort((a, b) => {
            const result = a.title.localeCompare(b.title);
            return sortDescending ? -result : result;
        });
    }, [projects, sortDescending]);

    return (
        <main className="site-shell">
            <SiteHeader active="catalog" />

            <section className="catalog-wrap">
                <div className="eyebrow">
                    <span className="eyebrow-line" /> THE BUILD CATALOG
                </div>
                <div className="page-heading-row">
                    <div>
                        <h1>Challenges</h1>
                        <p className="page-intro">
                            Build real technologies from scratch. One stage at a
                            time.
                        </p>
                    </div>
                    <div className="catalog-count">
                        <strong>
                            {String(projects.length).padStart(2, "0")}
                        </strong>
                        <span>CHALLENGES</span>
                    </div>
                </div>

                <div className="toolbar">
                    <label className="search-box">
                        <Search size={16} />
                        <input
                            type="search"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Find a challenge..."
                            aria-label="Find a challenge"
                        />
                        <kbd>/</kbd>
                    </label>
                    <label className="filter-select-wrap">
                        <select
                            className="filter-button"
                            value={category}
                            onChange={(event) =>
                                setCategory(event.target.value)
                            }
                            aria-label="Filter by category"
                        >
                            <option value="">All categories</option>
                            {categories.map((item) => (
                                <option value={item.slug} key={item.id}>
                                    {item.name}
                                </option>
                            ))}
                        </select>
                        <ChevronDown className="filter-chevron" size={14} />
                    </label>
                    <button
                        className="sort-button"
                        type="button"
                        aria-label="Sort projects by title"
                        title={`Sort ${sortDescending ? "ascending" : "descending"}`}
                        onClick={() => setSortDescending((value) => !value)}
                    >
                        <ArrowDownUp size={15} />
                    </button>
                </div>

                <div className="section-label">
                    <span>AVAILABLE BUILDS</span>
                    <span className="section-rule" />
                    <span className="muted-label">
                        {loading
                            ? "LOADING"
                            : `${String(sortedProjects.length).padStart(2, "0")} RESULTS`}
                    </span>
                </div>

                {error ? (
                    <div className="catalog-message error-message">
                        <strong>Catalog unavailable</strong>
                        <p>{error}</p>
                        <span>
                            Check that the BuildLab backend is running at
                            http://127.0.0.1:8000.
                        </span>
                    </div>
                ) : loading ? (
                    <div className="catalog-message">
                        Loading challenges from BuildLab…
                    </div>
                ) : sortedProjects.length === 0 ? (
                    <div className="catalog-message">
                        <strong>No challenges found.</strong>
                        <p>
                            Try another search term or choose a different
                            category.
                        </p>
                    </div>
                ) : (
                    <div className="challenge-grid">
                        {sortedProjects.map((project, index) => (
                            <article
                                className="challenge-card"
                                key={project.id}
                            >
                                <div className="card-topline">
                                    <span className="card-number">
                                        BL /{" "}
                                        {String(index + 1).padStart(2, "0")}
                                    </span>
                                    <span
                                        className="status-dot"
                                        title="Available"
                                    />
                                </div>
                                <div className="challenge-icon">
                                    <ChallengeIcon title={project.title} />
                                </div>
                                <div className="card-content">
                                    <div className="category">
                                        {project.category.name.toUpperCase()}
                                    </div>
                                    <h2>{project.title}</h2>
                                    <p>{project.summary}</p>
                                </div>
                                <div className="card-footer">
                                    <div className="card-meta">
                                        <span>
                                            {project.stage_count} stages
                                        </span>
                                        <span className="meta-separator">
                                            /
                                        </span>
                                        <span>{project.language}</span>
                                        <span className="meta-separator">
                                            /
                                        </span>
                                        <span>
                                            {formatDifficulty(
                                                project.difficulty,
                                            )}
                                        </span>
                                    </div>
                                    {project.challenge_slug ? (
                                        <a
                                            className="card-action"
                                            href={`/challenges/${encodeURIComponent(project.challenge_slug)}`}
                                            aria-label={`Explore ${project.title}`}
                                        >
                                            <ArrowRight size={17} />
                                        </a>
                                    ) : (
                                        <span className="coming-soon">
                                            DETAILS SOON
                                        </span>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                )}

                <footer className="catalog-footer" id="how-it-works">
                    <div>
                        <span className="footer-mark">BL.</span>
                        <span>Learn by building. Understand by doing.</span>
                    </div>
                    <span className="footer-note">
                        BUILT FOR THE CURIOUS · BUILDLAB 2026
                    </span>
                </footer>
            </section>
        </main>
    );
}
