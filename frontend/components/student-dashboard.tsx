"use client";

import SiteHeader from "@/components/site-header";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    ArrowRight,
    BookOpen,
    CheckCircle2,
    Code2,
    Clock3,
    RefreshCw,
} from "lucide-react";
import type { Project } from "@/lib/types";

type StageProgress = {
    id: number | null;
    stage_id: number;
    title: string;
    position: number;
    status: "not_started" | "in_progress" | "completed";
    started_at: string | null;
    completed_at: string | null;
};

type ProjectProgress = {
    project_id: number;
    project_title: string;
    total_stages: number;
    completed_stages: number;
    progress_percent: number;
    stages: StageProgress[];
};

type DashboardProject = {
    project: Project;
    progress: ProjectProgress;
};

export default function StudentDashboard() {
    const router = useRouter();

    const [items, setItems] = useState<DashboardProject[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function loadDashboard() {
        setLoading(true);
        setError("");

        const token = localStorage.getItem("buildlab_access_token");

        if (!token) {
            router.replace("/login?next=/dashboard");
            return;
        }

        try {
            const projectsResponse = await fetch("/api/v1/projects", {
                cache: "no-store",
            });

            if (!projectsResponse.ok) {
                throw new Error("Could not load the project catalog.");
            }

            const projects = (await projectsResponse.json()) as Project[];

            const results = await Promise.all(
                projects.map(async (project) => {
                    const response = await fetch(
                        `/api/v1/progress/projects/${project.id}`,
                        {
                            cache: "no-store",
                            headers: {
                                Authorization: `Bearer ${token}`,
                            },
                        },
                    );

                    if (response.status === 401 || response.status === 403) {
                        throw new Error(
                            "Your session is invalid or expired. Please sign in again.",
                        );
                    }

                    if (!response.ok) {
                        throw new Error(
                            `Could not load progress for ${project.title}.`,
                        );
                    }

                    const progress = (await response.json()) as ProjectProgress;

                    return { project, progress };
                }),
            );

            setItems(results);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong while loading your dashboard.",
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadDashboard();
        // Load once when the dashboard opens.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);


    const totalStages = items.reduce(
        (total, item) => total + item.progress.total_stages,
        0,
    );

    const completedStages = items.reduce(
        (total, item) => total + item.progress.completed_stages,
        0,
    );

    const overallProgress =
        totalStages > 0 ? Math.round((completedStages / totalStages) * 100) : 0;

    return (
        <main className="site-shell">
            <SiteHeader active="workspace" />

            <section className="dashboard-wrap">
                <div className="dashboard-heading">
                    <div>
                        <div className="eyebrow">
                            <span className="eyebrow-line" />
                            STUDENT WORKSPACE
                        </div>
                        <h1>Your progress.</h1>
                        <p>
                            Keep track of what you have built and continue where
                            you left off.
                        </p>
                    </div>

                    <button
                        className="dashboard-refresh"
                        onClick={loadDashboard}
                        disabled={loading}
                    >
                        <RefreshCw size={14} />
                        Refresh
                    </button>
                </div>

                {loading ? (
                    <div className="catalog-message">
                        Loading your workspace…
                    </div>
                ) : error ? (
                    <div className="catalog-message error-message">
                        <strong>Dashboard unavailable</strong>
                        <p>{error}</p>
                        <button
                            className="inline-link dashboard-retry"
                            onClick={loadDashboard}
                        >
                            Try again <ArrowRight size={14} />
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="dashboard-stats">
                            <article className="dashboard-stat">
                                <span>PROJECTS</span>
                                <strong>{items.length}</strong>
                                <small>
                                    <BookOpen size={13} />
                                    Available projects
                                </small>
                            </article>

                            <article className="dashboard-stat">
                                <span>COMPLETED STAGES</span>
                                <strong>
                                    {completedStages}
                                    <small> / {totalStages}</small>
                                </strong>
                                <small>
                                    <CheckCircle2 size={13} />
                                    Accepted progress
                                </small>
                            </article>

                            <article className="dashboard-stat">
                                <span>OVERALL PROGRESS</span>
                                <strong>{overallProgress}%</strong>
                                <div className="dashboard-stat-track">
                                    <span
                                        style={{
                                            width: `${overallProgress}%`,
                                        }}
                                    />
                                </div>
                            </article>
                        </div>

                        <section className="dashboard-projects">
                            <div className="detail-section-heading">
                                <span>YOUR PROJECTS</span>
                                <span className="section-rule" />
                                <span className="muted-label">
                                    {String(items.length).padStart(2, "0")}{" "}
                                    PROJECTS
                                </span>
                            </div>

                            {items.length === 0 ? (
                                <div className="catalog-message">
                                    No projects are available yet.
                                    <a className="inline-link" href="/">
                                        Explore catalog <ArrowRight size={14} />
                                    </a>
                                </div>
                            ) : (
                                <div className="dashboard-project-list">
                                    {items.map(({ project, progress }) => (
                                        <article
                                            className="dashboard-project"
                                            key={project.id}
                                        >
                                            <div className="dashboard-project-top">
                                                <div className="dashboard-project-icon">
                                                    <Code2 size={19} />
                                                </div>

                                                <div className="dashboard-project-info">
                                                    <div className="dashboard-project-meta">
                                                        {project.language.toUpperCase()}
                                                        <span>·</span>
                                                        {project.difficulty.toUpperCase()}
                                                    </div>
                                                    <h2>{project.title}</h2>
                                                    <p>{project.summary}</p>
                                                </div>

                                                <div className="dashboard-percent">
                                                    {progress.progress_percent}%
                                                </div>
                                            </div>

                                            <div className="dashboard-progress-track">
                                                <span
                                                    style={{
                                                        width: `${Math.min(
                                                            100,
                                                            Math.max(
                                                                0,
                                                                progress.progress_percent,
                                                            ),
                                                        )}%`,
                                                    }}
                                                />
                                            </div>

                                            <div className="dashboard-project-bottom">
                                                <span>
                                                    <CheckCircle2 size={13} />
                                                    {
                                                        progress.completed_stages
                                                    }{" "}
                                                    of {progress.total_stages}{" "}
                                                    stages completed
                                                </span>

                                                <a
                                                    className="inline-link"
                                                    href={
                                                        project.challenge_slug
                                                            ? `/challenges/${project.challenge_slug}`
                                                            : "/"
                                                    }
                                                >
                                                    {progress.completed_stages >
                                                    0
                                                        ? "Continue building"
                                                        : "Start project"}
                                                    <ArrowRight size={14} />
                                                </a>
                                            </div>

                                            <div className="dashboard-stage-status">
                                                {progress.stages.map(
                                                    (stage) => (
                                                        <div
                                                            className="dashboard-stage-item"
                                                            key={stage.stage_id}
                                                        >
                                                            <span
                                                                className={`dashboard-stage-dot ${stage.status}`}
                                                            />
                                                            <span>
                                                                {String(
                                                                    stage.position,
                                                                ).padStart(
                                                                    2,
                                                                    "0",
                                                                )}
                                                            </span>
                                                            <span className="dashboard-stage-name">
                                                                {stage.title}
                                                            </span>
                                                            <span className="dashboard-stage-label">
                                                                {stage.status ===
                                                                "not_started"
                                                                    ? "NOT STARTED"
                                                                    : stage.status
                                                                          .replace(
                                                                              "_",
                                                                              " ",
                                                                          )
                                                                          .toUpperCase()}
                                                            </span>
                                                        </div>
                                                    ),
                                                )}
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            )}
                        </section>

                        <div className="dashboard-note">
                            <Clock3 size={16} />
                            <span>
                                Your progress updates when a submitted solution
                                is reviewed and accepted.
                            </span>
                        </div>
                    </>
                )}
            </section>

            <footer className="catalog-footer">
                <div>
                    <span className="footer-mark">BL.</span>
                    <span>Learn by building. Understand by doing.</span>
                </div>
                <span className="footer-note">
                    BUILT FOR THE CURIOUS · BUILDLAB 2026
                </span>
            </footer>
        </main>
    );
}
