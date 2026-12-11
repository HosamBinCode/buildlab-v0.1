"use client";

import SiteHeader from "@/components/site-header";
import { useEffect, useState } from "react";
import {
    ArrowLeft,
    ArrowRight,
    BookOpen,
    CheckCircle2,
    Code2,
    ExternalLink,
    GraduationCap,
    Lightbulb,
    ListChecks,
    Target,
} from "lucide-react";
import type { Challenge } from "@/lib/types";
type StageProgress = {
    stage_id: number;
    status: "not_started" | "in_progress" | "completed";
};
import { challengeContent } from "@/lib/challenge-content";

export default function ChallengeDetails({ slug }: { slug: string }) {
    const [challenge, setChallenge] = useState<Challenge | null>(null);
    const [stageProgress, setStageProgress] = useState<Record<number, string>>(
        {},
    );
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const content = challengeContent[slug];

    useEffect(() => {
        const controller = new AbortController();

        setLoading(true);
        setError("");

        fetch(`/api/v1/challenges/${encodeURIComponent(slug)}`, {
            cache: "no-store",
            signal: controller.signal,
        })
            .then(async (response) => {
                if (!response.ok) {
                    const payload = await response.json().catch(() => null);
                    throw new Error(
                        payload?.detail ||
                            `Request failed (${response.status}).`,
                    );
                }
                return (await response.json()) as Challenge;
            })
            .then(setChallenge)
            .catch((err) => {
                if (err instanceof Error && err.name !== "AbortError") {
                    setError(err.message);
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });

        return () => controller.abort();
    }, [slug]);

    useEffect(() => {
        if (!challenge) return;

        const token = localStorage.getItem("buildlab_access_token");

        if (!token) {
            setStageProgress({});
            return;
        }

        let cancelled = false;

        async function loadProgress() {
            try {
                const meResponse = await fetch("/api/v1/auth/me", {
                    cache: "no-store",
                    headers: { Authorization: `Bearer ${token}` },
                });
                if (!meResponse.ok) return;
                const currentUser = await meResponse.json();
                if (currentUser.role !== "student") return;

                const projectsResponse = await fetch("/api/v1/projects", {
                    cache: "no-store",
                });

                if (!projectsResponse.ok) return;

                const projects = await projectsResponse.json();

                const project = projects.find(
                    (item: { id: number; challenge_slug: string | null }) =>
                        item.challenge_slug === slug,
                );

                if (!project) return;

                const response = await fetch(
                    `/api/v1/progress/projects/${project.id}`,
                    {
                        cache: "no-store",
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    },
                );

                // Admin accounts cannot access student progress.
                if (!response.ok) return;

                const data = await response.json();
                const progressStages: StageProgress[] = data.stages;

                if (!cancelled) {
                    const progressMap: Record<number, string> = {};

                    for (const item of progressStages) {
                        progressMap[item.stage_id] = item.status;
                    }

                    setStageProgress(progressMap);
                }
            } catch {
                // Keep the catalog usable if progress is unavailable.
            }
        }

        void loadProgress();

        return () => {
            cancelled = true;
        };
    }, [challenge, slug]);

    return (
        <main className="site-shell">
            <SiteHeader active="challenge" />

            <section className="detail-wrap">
                <a className="back-link" href="/">
                    <ArrowLeft size={14} /> Back to catalog
                </a>

                {loading ? (
                    <div className="catalog-message">Loading challenge…</div>
                ) : error || !challenge ? (
                    <div className="catalog-message error-message">
                        <strong>Challenge unavailable</strong>
                        <p>{error || "This challenge could not be found."}</p>
                        <a className="inline-link" href="/">
                            Return to catalog <ArrowRight size={14} />
                        </a>
                    </div>
                ) : (
                    <>
                        <div className="challenge-hero" id="overview">
                            <div className="eyebrow">
                                <span className="eyebrow-line" />
                                BUILD CHALLENGE
                            </div>

                            <div className="detail-heading">
                                <div>
                                    <div className="category">
                                        {challenge.language.toUpperCase()} ·{" "}
                                        {challenge.stages.length} STAGES
                                    </div>
                                    <h1>{challenge.title}</h1>
                                    <p className="page-intro">
                                        {challenge.description}
                                    </p>
                                    {content && (
                                        <p className="challenge-tagline">
                                            {content.tagline}
                                        </p>
                                    )}

                                    <a
                                        className="account-button challenge-start"
                                        href="#stages"
                                    >
                                        Start Building <ArrowRight size={15} />
                                    </a>
                                </div>

                                <div className="detail-mark">
                                    <Code2 size={26} />
                                </div>
                            </div>
                        </div>

                        {content && (
                            <>
                                <section className="learning-section">
                                    <div className="detail-section-heading">
                                        <span>PROJECT OVERVIEW</span>
                                        <span className="section-rule" />
                                    </div>

                                    <div className="overview-card">
                                        <p>{content.overview}</p>
                                    </div>
                                </section>

                                <div className="learning-grid">
                                    <section className="learning-card">
                                        <div className="learning-card-heading">
                                            <Target size={17} />
                                            <h2>What You'll Build</h2>
                                        </div>
                                        <p>{content.finalProduct}</p>
                                    </section>

                                    <section className="learning-card">
                                        <div className="learning-card-heading">
                                            <GraduationCap size={18} />
                                            <h2>What You'll Learn</h2>
                                        </div>
                                        <ul>
                                            {content.learningOutcomes.map(
                                                (item, index) => (
                                                    <li key={index}>
                                                        <CheckCircle2
                                                            size={14}
                                                        />
                                                        <span>{item}</span>
                                                    </li>
                                                ),
                                            )}
                                        </ul>
                                    </section>
                                </div>

                                <section className="learning-section">
                                    <div className="detail-section-heading">
                                        <span>BEFORE YOU START</span>
                                        <span className="section-rule" />
                                    </div>

                                    <div className="prerequisite-card">
                                        <div className="learning-card-heading">
                                            <ListChecks size={18} />
                                            <h2>Prerequisites</h2>
                                        </div>
                                        <ul className="prerequisite-list">
                                            {content.prerequisites.map(
                                                (item, index) => (
                                                    <li key={index}>
                                                        <span className="prerequisite-number">
                                                            {String(
                                                                index + 1,
                                                            ).padStart(2, "0")}
                                                        </span>
                                                        {item}
                                                    </li>
                                                ),
                                            )}
                                        </ul>
                                    </div>
                                </section>
                            </>
                        )}

                        <section className="learning-section" id="stages">
                            <div className="detail-section-heading">
                                <span>IMPLEMENTATION STAGES</span>
                                <span className="section-rule" />
                                <span className="muted-label">
                                    {String(challenge.stages.length).padStart(
                                        2,
                                        "0",
                                    )}{" "}
                                    TOTAL
                                </span>
                            </div>

                            <div className="stage-list">
                                {challenge.stages.map((stage) => (
                                    <article
                                        className="stage-card"
                                        key={stage.id}
                                    >
                                        <div className="stage-index">
                                            {String(stage.position).padStart(
                                                2,
                                                "0",
                                            )}
                                        </div>

                                        <div className="stage-body">
                                            <div className="stage-kicker">
                                                STAGE{" "}
                                                {String(
                                                    stage.position,
                                                ).padStart(2, "0")}
                                                <span>·</span>
                                                {stage.difficulty.toUpperCase()}
                                            </div>

                                            <a
                                                className="stage-title-link"
                                                href={`/challenges/${slug}/stages/${stage.slug}`}
                                            >
                                                <h2>{stage.title}</h2>
                                            </a>

                                            <p>{stage.instructions}</p>

                                            <a
                                                className="inline-link stage-open-link"
                                                href={`/challenges/${slug}/stages/${stage.slug}`}
                                            >
                                                Open stage{" "}
                                                <ArrowRight size={14} />
                                            </a>

                                            {stage.resources.length > 0 && (
                                                <div className="resource-list">
                                                    <div className="resource-label">
                                                        <BookOpen size={14} />
                                                        LEARNING RESOURCES
                                                    </div>

                                                    {stage.resources.map(
                                                        (resource) => (
                                                            <a
                                                                href={
                                                                    resource.url
                                                                }
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="resource-link"
                                                                key={
                                                                    resource.id
                                                                }
                                                            >
                                                                {resource.title}
                                                                <ExternalLink
                                                                    size={13}
                                                                />
                                                            </a>
                                                        ),
                                                    )}
                                                </div>
                                            )}

                                            <div
                                                className={`stage-check ${
                                                    stageProgress[stage.id] || "not_started"
                                                }`}
                                            >
                                                {stageProgress[stage.id] === "completed" ? (
                                                    <>
                                                        <CheckCircle2 size={17} />
                                                        <span>COMPLETED</span>
                                                    </>
                                                ) : stageProgress[stage.id] === "in_progress" ? (
                                                    <span>IN PROGRESS</span>
                                                ) : (
                                                    <span>NOT STARTED</span>
                                                )}
                                            </div>

                                        </div>
                                    </article>
                                ))}
                            </div>
                        </section>

                        {content && (
                            <section className="learning-section">
                                <div className="detail-section-heading">
                                    <span>FREQUENTLY ASKED QUESTIONS</span>
                                    <span className="section-rule" />
                                </div>

                                <div className="faq-list">
                                    {content.faqs.map((faq, index) => (
                                        <details
                                            className="faq-item"
                                            key={index}
                                        >
                                            <summary>
                                                <span className="faq-number">
                                                    {String(index + 1).padStart(
                                                        2,
                                                        "0",
                                                    )}
                                                </span>
                                                <span>{faq.question}</span>
                                                <span className="faq-chevron">
                                                    +
                                                </span>
                                            </summary>
                                            <p>{faq.answer}</p>
                                        </details>
                                    ))}
                                </div>
                            </section>
                        )}

                        <div className="detail-note">
                            <div className="detail-note-icon">
                                <Lightbulb size={17} />
                            </div>
                            <div>
                                <strong>
                                    Learn by building. Understand by doing.
                                </strong>
                                <span>
                                    Work through each stage, write and compile
                                    your solution locally, then submit it for
                                    review through BuildLab. Automated code
                                    execution is not available yet.
                                </span>
                            </div>
                        </div>

                        <footer className="catalog-footer">
                            <div>
                                <span className="footer-mark">BL.</span>
                                <span>
                                    Learn by building. Understand by doing.
                                </span>
                            </div>
                            <span className="footer-note">
                                BUILT FOR THE CURIOUS · BUILDLAB 2026
                            </span>
                        </footer>
                    </>
                )}
            </section>
        </main>
    );
}
