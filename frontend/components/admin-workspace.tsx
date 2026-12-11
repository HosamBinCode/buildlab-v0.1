"use client";

import { useCallback, useEffect, useState } from "react";
import SiteHeader from "@/components/site-header";

type Submission = {
    id: number;
    stage_id: number;
    source_code: string;
    language: string;
    status: "pending" | "accepted" | "rejected" | "error";
    feedback: string | null;
    submitted_at: string;
    student_name: string;
    student_email: string;
    project_title: string;
    challenge_title: string;
    stage_title: string;
    stage_position: number;
};

export default function AdminWorkspace() {
    const [submissions, setSubmissions] = useState<Submission[]>([]);
    const [feedback, setFeedback] = useState<Record<number, string>>({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [busyId, setBusyId] = useState<number | null>(null);

    const loadSubmissions = useCallback(async () => {
        const token = localStorage.getItem("buildlab_access_token");

        if (!token) {
            setError("Please sign in with your admin account.");
            setLoading(false);
            return;
        }

        try {
            const response = await fetch("/api/v1/admin/submissions", {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                cache: "no-store",
            });

            if (response.status === 401 || response.status === 403) {
                throw new Error(
                    "Admin access required. Sign in with an admin account.",
                );
            }

            if (!response.ok) {
                throw new Error("Could not load submissions.");
            }

            const data: Submission[] = await response.json();
            setSubmissions(data);

            setFeedback((current) => {
                const next = { ...current };
                for (const item of data) {
                    if (next[item.id] === undefined) {
                        next[item.id] = item.feedback ?? "";
                    }
                }
                return next;
            });

            setError("");
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong.",
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadSubmissions();
    }, [loadSubmissions]);

    async function evaluateSubmission(
        submissionId: number,
        status: "accepted" | "rejected",
    ) {
        const token = localStorage.getItem("buildlab_access_token");
        if (!token) {
            setError("Please sign in again.");
            return;
        }

        setBusyId(submissionId);
        setError("");

        try {
            const response = await fetch(
                `/api/v1/admin/submissions/${submissionId}/evaluate`,
                {
                    method: "PATCH",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        status,
                        feedback: feedback[submissionId]?.trim() || null,
                    }),
                },
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.detail || "Evaluation failed.");
            }

            setSubmissions((current) =>
                current.map((item) =>
                    item.id === submissionId
                        ? {
                              ...item,
                              status: result.status,
                              feedback: result.feedback,
                          }
                        : item,
                ),
            );
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong.",
            );
        } finally {
            setBusyId(null);
        }
    }

    const pendingCount = submissions.filter(
        (item) => item.status === "pending",
    ).length;

    const acceptedCount = submissions.filter(
        (item) => item.status === "accepted",
    ).length;

    if (loading) {
        return (
            <main className="site-shell">
                <SiteHeader active="admin" />
                <section className="admin-page"><p>Loading submissions...</p></section>
            </main>
        );
    }

    return (
        <main className="site-shell">
            <SiteHeader active="admin" />
            <section className="admin-page">
            <header className="admin-header">
                <div>
                    <p className="eyebrow">BUILDLAB / ADMINISTRATION</p>
                    <h1>Review submissions</h1>
                    <p className="admin-description">
                        Inspect student work and provide feedback on each stage.
                    </p>
                </div>

                <a className="account-button" href="/admin/content">Manage catalog</a>

                <button
                    className="admin-refresh"
                    onClick={() => {
                        setLoading(true);
                        void loadSubmissions();
                    }}
                >
                    Refresh
                </button>
            </header>

            <section className="admin-stats">
                <article className="admin-stat">
                    <span>Total submissions</span>
                    <strong>{submissions.length}</strong>
                </article>
                <article className="admin-stat">
                    <span>Waiting for review</span>
                    <strong>{pendingCount}</strong>
                </article>
                <article className="admin-stat">
                    <span>Accepted</span>
                    <strong>{acceptedCount}</strong>
                </article>
            </section>

            {error && <p className="admin-error">{error}</p>}

            {submissions.length === 0 ? (
                <section className="admin-empty">
                    <h2>No submissions yet</h2>
                    <p>
                        Student submissions will appear here when they are
                        received.
                    </p>
                </section>
            ) : (
                <section className="submission-list">
                    {submissions.map((item) => (
                        <article className="submission-card" key={item.id}>
                            <div className="submission-top">
                                <div>
                                    <p className="eyebrow">
                                        {item.project_title} /{" "}
                                        {item.challenge_title}
                                    </p>
                                    <h2>
                                        Stage {item.stage_position}:{" "}
                                        {item.stage_title}
                                    </h2>
                                </div>
                                <span
                                    className={`submission-status status-${item.status}`}
                                >
                                    {item.status}
                                </span>
                            </div>

                            <div className="submission-meta">
                                <span>{item.student_name}</span>
                                <span>{item.student_email}</span>
                                <span>
                                    {new Date(
                                        item.submitted_at,
                                    ).toLocaleString()}
                                </span>
                            </div>

                            <div className="submission-code-header">
                                <span>Submitted source code</span>
                                <span>{item.language}</span>
                            </div>

                            <pre className="submission-code">
                                <code>{item.source_code}</code>
                            </pre>

                            <label
                                className="feedback-label"
                                htmlFor={`feedback-${item.id}`}
                            >
                                Feedback to student
                            </label>
                            <textarea
                                id={`feedback-${item.id}`}
                                className="admin-feedback"
                                value={feedback[item.id] ?? ""}
                                onChange={(event) =>
                                    setFeedback((current) => ({
                                        ...current,
                                        [item.id]: event.target.value,
                                    }))
                                }
                                placeholder="Write feedback about this submission..."
                                disabled={
                                    item.status !== "pending" ||
                                    busyId === item.id
                                }
                            />

                            {item.status === "pending" ? (
                                <div className="submission-actions">
                                    <button
                                        className="admin-reject"
                                        disabled={busyId === item.id}
                                        onClick={() =>
                                            void evaluateSubmission(
                                                item.id,
                                                "rejected",
                                            )
                                        }
                                    >
                                        {busyId === item.id
                                            ? "Saving..."
                                            : "Reject"}
                                    </button>
                                    <button
                                        className="admin-accept"
                                        disabled={busyId === item.id}
                                        onClick={() =>
                                            void evaluateSubmission(
                                                item.id,
                                                "accepted",
                                            )
                                        }
                                    >
                                        {busyId === item.id
                                            ? "Saving..."
                                            : "Accept submission"}
                                    </button>
                                </div>
                            ) : (
                                <p className="submission-reviewed">
                                    This submission has been reviewed.
                                </p>
                            )}
                        </article>
                    ))}
                </section>
            )}
            </section>
        </main>
    );
}
