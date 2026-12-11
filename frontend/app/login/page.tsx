"use client";

import SiteHeader from "@/components/site-header";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Code2, LockKeyhole, Mail } from "lucide-react";

export default function LoginPage() {
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setLoading(true);
        setError("");

        try {
            const response = await fetch("/api/v1/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email: email.trim(),
                    password,
                }),
            });

            const data = await response.json().catch(() => null);

            if (!response.ok) {
                throw new Error(data?.detail || "Invalid email or password.");
            }

            if (!data?.access_token) {
                throw new Error("The server did not return an access token.");
            }

            localStorage.setItem("buildlab_access_token", data.access_token);

            const meResponse = await fetch("/api/v1/auth/me", {
                cache: "no-store",
                headers: { Authorization: `Bearer ${data.access_token}` },
            });
            if (!meResponse.ok) {
                localStorage.removeItem("buildlab_access_token");
                throw new Error("Could not verify your BuildLab account.");
            }
            const currentUser = await meResponse.json();

            const params = new URLSearchParams(window.location.search);
            const next = params.get("next");
            const safeNext = next && next.startsWith("/") && !next.startsWith("//");

            router.replace(
                safeNext ? next : currentUser.role === "admin" ? "/admin" : "/dashboard",
            );
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong. Please try again.",
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="site-shell">
            <SiteHeader active="auth" />

            <section className="auth-wrap">
                <div className="auth-heading">
                    <div className="eyebrow">
                        <span className="eyebrow-line" />
                        WELCOME BACK
                    </div>

                    <h1>Continue building.</h1>

                    <p>
                        Sign in to access your challenges, submit solutions, and
                        track your progress.
                    </p>
                </div>

                <form className="auth-card" onSubmit={handleSubmit}>
                    <div className="auth-card-heading">
                        <h2>Sign in to BuildLab</h2>
                        <span>YOUR WORKSPACE</span>
                    </div>

                    <label className="auth-label" htmlFor="email">
                        Email address
                    </label>

                    <div className="auth-input-wrap">
                        <Mail size={17} />
                        <input
                            id="email"
                            type="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            autoComplete="email"
                            required
                        />
                    </div>

                    <label className="auth-label" htmlFor="password">
                        Password
                    </label>

                    <div className="auth-input-wrap">
                        <LockKeyhole size={17} />
                        <input
                            id="password"
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(event) =>
                                setPassword(event.target.value)
                            }
                            autoComplete="current-password"
                            required
                        />
                    </div>

                    {error && (
                        <div className="auth-error" role="alert">
                            {error}
                        </div>
                    )}

                    <button
                        className="account-button auth-submit"
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? "Signing in..." : "Sign in"}
                        {!loading && <ArrowRight size={16} />}
                    </button>

                    <p className="auth-switch">
                        New to BuildLab?{" "}
                        <a href="/register">Create an account</a>
                    </p>
                </form>

                <a className="auth-back" href="/">
                    ← Back to challenge catalog
                </a>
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
