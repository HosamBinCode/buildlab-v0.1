"use client";

import SiteHeader from "@/components/site-header";
import { useEffect, useState } from "react";
import {
    ArrowLeft,
    BookOpen,
    CheckCircle2,
    Code2,
    ExternalLink,
    Lightbulb,
    Send,
} from "lucide-react";
import type { Challenge, Stage } from "@/lib/types";

const stageGuides: Record<
    string,
    {
        objective: string;
        concepts: string[];
        steps: string[];
        hints: string[];
    }
> = {
    "bind-to-a-port": {
        objective:
            "Create a TCP socket and bind it to a local IP address and port so that the operating system associates your server with a network endpoint.",
        concepts: [
            "What a socket represents.",
            "The AF_INET address family.",
            "The SOCK_STREAM socket type.",
            "The sockaddr_in structure.",
            "The purpose of bind().",
        ],
        steps: [
            "Create a C++ source file and include the required networking headers.",
            "Create a socket using the socket() system call.",
            "Check whether socket creation succeeded.",
            "Prepare a sockaddr_in structure for an IPv4 address.",
            "Set the address to INADDR_ANY and choose a local port.",
            "Call bind() and handle possible errors.",
            "Close the socket when you finish.",
        ],
        hints: [
            "socket() returns a file descriptor. A negative value indicates failure.",
            "Use htons() to convert the port number to network byte order.",
            "Use perror() to display system-call errors.",
        ],
    },
    "accept-client": {
        objective:
            "Make your server wait for incoming TCP connections and accept a client connection.",
        concepts: [
            "The difference between bind() and listen().",
            "The TCP listening socket.",
            "The listen() system call.",
            "The accept() system call.",
            "Client and server socket descriptors.",
        ],
        steps: [
            "Start with the socket and bind logic from the previous stage.",
            "Call listen() to mark the socket as a listening socket.",
            "Check the return value of listen().",
            "Call accept() to wait for an incoming client.",
            "Store the returned client socket descriptor.",
            "Handle errors and close descriptors when appropriate.",
        ],
        hints: [
            "listen() prepares the socket to accept incoming connections.",
            "accept() returns a new socket descriptor for the connected client.",
            "The original listening socket remains available for other connections.",
        ],
    },
    "receive-data": {
        objective:
            "Read bytes sent by a connected client through the accepted TCP connection.",
        concepts: [
            "The difference between a listening and connected socket.",
            "The recv() system call.",
            "Buffers and byte counts.",
            "Connection closure and error handling.",
        ],
        steps: [
            "Create, bind, and listen on your server socket.",
            "Accept an incoming client connection.",
            "Create a buffer to hold incoming data.",
            "Call recv() using the accepted client socket.",
            "Check the number of bytes received.",
            "Handle a closed connection and possible errors.",
            "Close the client and listening sockets.",
        ],
        hints: [
            "recv() returns the number of bytes received.",
            "A return value of zero indicates that the peer has closed its connection.",
            "Do not assume that one recv() call always receives an entire application message.",
        ],
    },
};

export default function StageWorkspace({
    challengeSlug,
    stageSlug,
}: {
    challengeSlug: string;
    stageSlug: string;
}) {
    const [challenge, setChallenge] = useState<Challenge | null>(null);
    const [stage, setStage] = useState<Stage | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [sourceCode, setSourceCode] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState("");
    const [submission, setSubmission] = useState<{
        id: number;
        status: string;
        feedback: string | null;
        submitted_at: string;
    } | null>(null);
    const [authenticated, setAuthenticated] = useState(false);
    const [accountRole, setAccountRole] = useState<string | null>(null);

    const guide = stageGuides[stageSlug];

    useEffect(() => {
        let cancelled = false;

        async function checkStudentSession() {
            const token = localStorage.getItem("buildlab_access_token");
            if (!token) {
                if (!cancelled) {
                    setAuthenticated(false);
                    setAccountRole(null);
                }
                return;
            }

            try {
                const response = await fetch("/api/v1/auth/me", {
                    cache: "no-store",
                    headers: { Authorization: `Bearer ${token}` },
                });
                if (response.status === 401 || response.status === 403) {
                    localStorage.removeItem("buildlab_access_token");
                    if (!cancelled) {
                        setAuthenticated(false);
                        setAccountRole(null);
                    }
                    return;
                }
                if (!response.ok) {
                    throw new Error("Could not verify your BuildLab account.");
                }
                const user = await response.json();
                if (!cancelled) {
                    setAccountRole(user.role);
                    setAuthenticated(user.role === "student");
                }
            } catch {
                if (!cancelled) {
                    setAuthenticated(false);
                    setMessage("Could not verify your account. Check your connection and reload this page.");
                }
            }
        }

        void checkStudentSession();
        return () => { cancelled = true; };
    }, []);

    useEffect(() => {
        const controller = new AbortController();

        fetch(`/api/v1/challenges/${encodeURIComponent(challengeSlug)}`, {
            cache: "no-store",
            signal: controller.signal,
        })
            .then(async (response) => {
                if (!response.ok) {
                    throw new Error("Could not load this challenge.");
                }
                return (await response.json()) as Challenge;
            })
            .then((data) => {
                setChallenge(data);
                const selectedStage = data.stages.find(
                    (item) => item.slug === stageSlug,
                );

                if (!selectedStage) {
                    throw new Error("This stage does not exist.");
                }

                setStage(selectedStage);

                const savedDraft = localStorage.getItem(
                    `buildlab-draft-${selectedStage.id}`,
                );

                if (savedDraft) setSourceCode(savedDraft);
            })
            .catch((err) => {
                if (!controller.signal.aborted) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Something went wrong.",
                    );
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });

        return () => controller.abort();
    }, [challengeSlug, stageSlug]);

    useEffect(() => {
        if (!stage) return;

        localStorage.setItem(`buildlab-draft-${stage.id}`, sourceCode);
    }, [stage, sourceCode]);

    useEffect(() => {
        if (!authenticated || !stage) return;
        const token = localStorage.getItem("buildlab_access_token");
        if (!token) return;

        let cancelled = false;
        async function loadLatestSubmission() {
            try {
                const response = await fetch(
                    `/api/v1/submissions/mine?stage_id=${stage!.id}`,
                    { cache: "no-store", headers: { Authorization: `Bearer ${token}` } },
                );
                if (!response.ok) return;
                const submissions = await response.json();
                if (!cancelled && Array.isArray(submissions) && submissions.length > 0) {
                    setSubmission(submissions[0]);
                }
            } catch {
                // Submission history is supplementary; the stage remains usable.
            }
        }

        void loadLatestSubmission();
        return () => { cancelled = true; };
    }, [authenticated, stage]);


    async function submitSolution() {
        const token = localStorage.getItem("buildlab_access_token");

        if (!token) {
            setMessage("Please sign in with a student account before submitting your solution.");
            return;
        }

        if (!authenticated) {
            setMessage("Only student accounts can submit solutions. Please switch to a student account.");
            return;
        }

        if (!stage || !sourceCode.trim()) {
            setMessage("Write your solution before submitting.");
            return;
        }

        setSubmitting(true);
        setMessage("");
        setSubmission(null);

        try {
            const response = await fetch(
                `/api/v1/submissions/stages/${stage.id}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        source_code: sourceCode,
                        language: challenge?.language || "C++",
                    }),
                },
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.detail || "Could not submit your solution.",
                );
            }

            setSubmission(result);
            setMessage("Your solution was submitted successfully.");
        } catch (err) {
            setMessage(
                err instanceof Error ? err.message : "Submission failed.",
            );
        } finally {
            setSubmitting(false);
        }
    }

    useEffect(() => {
        if (!authenticated || !stage) return;
        const token = localStorage.getItem("buildlab_access_token");
        if (!token) return;

        void fetch(`/api/v1/progress/stages/${stage.id}/start`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
        }).catch(() => {
            // Progress can be started again when the student returns.
        });
    }, [authenticated, stage]);

    if (loading) {
        return (
            <main className="site-shell">
                <div className="catalog-message">Loading workspace…</div>
            </main>
        );
    }

    if (error || !challenge || !stage) {
        return (
            <main className="site-shell">
                <div className="catalog-message error-message">
                    <strong>Workspace unavailable</strong>
                    <p>{error || "Stage not found."}</p>
                    <a className="inline-link" href="/">
                        Return to catalog
                    </a>
                </div>
            </main>
        );
    }

    return (
        <main className="site-shell">
            <SiteHeader active="stage" />

            <section className="detail-wrap workspace-wrap">
                <a className="back-link" href={`/challenges/${challengeSlug}`}>
                    <ArrowLeft size={14} /> Back to {challenge.title}
                </a>

                <div className="eyebrow">
                    <span className="eyebrow-line" />
                    STAGE {String(stage.position).padStart(2, "0")} /{" "}
                    {challenge.language.toUpperCase()}
                </div>

                <div className="detail-heading workspace-heading">
                    <div>
                        <h1>{stage.title}</h1>
                        <p className="page-intro">{stage.instructions}</p>
                    </div>
                    <div className="detail-mark">
                        <Code2 size={26} />
                    </div>
                </div>

                <section className="workspace-panel">
                    <div className="detail-section-heading">
                        <span>YOUR OBJECTIVE</span>
                        <span className="section-rule" />
                    </div>
                    <div className="overview-card">
                        <p>{guide?.objective || stage.instructions}</p>
                    </div>
                </section>

                <div className="learning-grid workspace-learning-grid">
                    <section className="learning-card">
                        <div className="learning-card-heading">
                            <BookOpen size={17} />
                            <h2>Technical Concepts</h2>
                        </div>
                        <ul>
                            {(
                                guide?.concepts || [
                                    "Understand the problem requirements.",
                                    "Explore the relevant C++ concepts.",
                                    "Build and test your implementation locally.",
                                ]
                            ).map((item, index) => (
                                <li key={index}>
                                    <CheckCircle2 size={14} />
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </section>

                    <section className="learning-card">
                        <div className="learning-card-heading">
                            <Lightbulb size={17} />
                            <h2>Implementation Guide</h2>
                        </div>
                        <ol className="workspace-steps">
                            {(
                                guide?.steps || [
                                    "Read the task requirements carefully.",
                                    "Plan your implementation.",
                                    "Write and compile your C++ solution locally.",
                                    "Test your solution before submitting.",
                                ]
                            ).map((item, index) => (
                                <li key={index}>
                                    <span>
                                        {String(index + 1).padStart(2, "0")}
                                    </span>
                                    {item}
                                </li>
                            ))}
                        </ol>
                    </section>
                </div>

                {guide?.hints && (
                    <section className="workspace-panel">
                        <div className="detail-section-heading">
                            <span>HINTS & NOTES</span>
                            <span className="section-rule" />
                        </div>
                        <div className="prerequisite-card">
                            <ul className="workspace-hints">
                                {guide.hints.map((hint, index) => (
                                    <li key={index}>{hint}</li>
                                ))}
                            </ul>
                        </div>
                    </section>
                )}

                {stage.resources.length > 0 && (
                    <section className="workspace-panel">
                        <div className="detail-section-heading">
                            <span>LEARNING RESOURCES</span>
                            <span className="section-rule" />
                        </div>
                        <div className="resource-list">
                            {stage.resources.map((resource) => (
                                <a
                                    href={resource.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="resource-link"
                                    key={resource.id}
                                >
                                    {resource.title}
                                    <ExternalLink size={13} />
                                </a>
                            ))}
                        </div>
                    </section>
                )}

                <section className="workspace-panel">
                    <div className="detail-section-heading">
                        <span>YOUR SOLUTION</span>
                        <span className="section-rule" />
                        <span className="muted-label">C++ SOURCE</span>
                    </div>

                    <div className="editor-shell">
                        <div className="editor-toolbar">
                            <span>
                                <Code2 size={14} /> solution.cpp
                            </span>
                            <span>Saved locally in this browser</span>
                        </div>
                        <textarea
                            className="code-editor"
                            value={sourceCode}
                            onChange={(event) =>
                                setSourceCode(event.target.value)
                            }
                            spellCheck={false}
                            placeholder={
                                "// Write your C++ solution here\n#include <iostream>\n\nint main() {\n    return 0;\n}"
                            }
                            aria-label="C++ solution editor"
                        />
                    </div>

                    <div className="submission-actions">
                        <span className="submission-note">
                            Write and test your code locally before submitting.
                        </span>
                        <button
                            className="account-button submit-button"
                            type="button"
                            onClick={submitSolution}
                            disabled={submitting}
                        >
                            <Send size={14} />
                            {submitting ? "Submitting…" : "Submit Solution"}
                        </button>
                    </div>

                    {!authenticated && (
                        <div className="detail-note">
                            <span>
                                {accountRole === "admin"
                                    ? "This workspace is for student accounts. Sign out and sign in with a student account to submit a solution."
                                    : <>You need to <a href={`/login?next=${encodeURIComponent(`/challenges/${challengeSlug}/stages/${stageSlug}`)}`}>sign in</a> with a student account before submitting a solution.</>}
                            </span>
                        </div>
                    )}

                    {message && (
                        <div className="catalog-message submission-message">
                            {message}
                        </div>
                    )}

                    {submission && (
                        <div className="submission-result">
                            <strong>Submission #{submission.id}</strong>
                            <span>
                                Status: {submission.status.toUpperCase()} · {new Date(submission.submitted_at).toLocaleString()}
                            </span>
                            {submission.feedback && (
                                <p>{submission.feedback}</p>
                            )}
                        </div>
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
            </section>
        </main>
    );
}
