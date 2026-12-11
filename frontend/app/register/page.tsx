"use client";

import SiteHeader from "@/components/site-header";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Code2, LockKeyhole, Mail, UserRound } from "lucide-react";

export default function RegisterPage() {
    const router = useRouter();

    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");

        if (password.length < 8) {
            setError("Password must be at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            const registerResponse = await fetch("/api/v1/auth/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    full_name: fullName.trim(),
                    email: email.trim(),
                    password,
                }),
            });

            const registerData = await registerResponse
                .json()
                .catch(() => null);

            if (!registerResponse.ok) {
                throw new Error(
                    registerData?.detail || "Could not create your account.",
                );
            }

            const loginResponse = await fetch("/api/v1/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email: email.trim(),
                    password,
                }),
            });

            const loginData = await loginResponse.json().catch(() => null);

            if (!loginResponse.ok || !loginData?.access_token) {
                throw new Error(
                    "Account created, but automatic sign-in failed. Please sign in manually.",
                );
            }

            localStorage.setItem(
                "buildlab_access_token",
                loginData.access_token,
            );

            router.push("/dashboard");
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
                        CREATE YOUR ACCOUNT
                    </div>

                    <h1>Start building.</h1>

                    <p>
                        Create your student account and start learning by
                        rebuilding real technologies from scratch.
                    </p>
                </div>

                <form className="auth-card" onSubmit={handleSubmit}>
                    <div className="auth-card-heading">
                        <h2>Create your account</h2>
                        <span>STUDENT ACCESS</span>
                    </div>

                    <label className="auth-label" htmlFor="full-name">
                        Full name
                    </label>

                    <div className="auth-input-wrap">
                        <UserRound size={17} />
                        <input
                            id="full-name"
                            type="text"
                            placeholder="Your full name"
                            value={fullName}
                            onChange={(event) =>
                                setFullName(event.target.value)
                            }
                            autoComplete="name"
                            minLength={2}
                            maxLength={120}
                            required
                        />
                    </div>

                    <label className="auth-label" htmlFor="register-email">
                        Email address
                    </label>

                    <div className="auth-input-wrap">
                        <Mail size={17} />
                        <input
                            id="register-email"
                            type="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            autoComplete="email"
                            required
                        />
                    </div>

                    <label className="auth-label" htmlFor="register-password">
                        Password
                    </label>

                    <div className="auth-input-wrap">
                        <LockKeyhole size={17} />
                        <input
                            id="register-password"
                            type="password"
                            placeholder="At least 8 characters"
                            value={password}
                            onChange={(event) =>
                                setPassword(event.target.value)
                            }
                            autoComplete="new-password"
                            minLength={8}
                            maxLength={128}
                            required
                        />
                    </div>

                    <label className="auth-label" htmlFor="confirm-password">
                        Confirm password
                    </label>

                    <div className="auth-input-wrap">
                        <LockKeyhole size={17} />
                        <input
                            id="confirm-password"
                            type="password"
                            placeholder="Enter your password again"
                            value={confirmPassword}
                            onChange={(event) =>
                                setConfirmPassword(event.target.value)
                            }
                            autoComplete="new-password"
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
                        {loading ? "Creating account..." : "Create account"}
                        {!loading && <ArrowRight size={16} />}
                    </button>

                    <p className="auth-switch">
                        Already have an account? <a href="/login">Sign in</a>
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
