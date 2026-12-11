"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Code2, LogOut, Moon, Sun } from "lucide-react";

type CurrentUser = {
    id: number;
    full_name: string;
    email: string;
    role: "student" | "admin";
    is_active: boolean;
};

type SiteHeaderProps = {
    active?: "catalog" | "workspace" | "challenge" | "stage" | "auth" | "admin";
};

export default function SiteHeader({ active = "catalog" }: SiteHeaderProps) {
    const router = useRouter();
    const [user, setUser] = useState<CurrentUser | null>(null);
    const [checked, setChecked] = useState(false);
    const [theme, setTheme] = useState<"light" | "dark">("light");

    useEffect(() => {
        const currentTheme = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
        setTheme(currentTheme);
    }, []);

    function toggleTheme() {
        const nextTheme = theme === "dark" ? "light" : "dark";
        document.documentElement.dataset.theme = nextTheme;
        localStorage.setItem("buildlab_theme", nextTheme);
        setTheme(nextTheme);
    }

    useEffect(() => {
        let cancelled = false;

        async function loadUser() {
            const token = localStorage.getItem("buildlab_access_token");
            if (!token) {
                if (!cancelled) setChecked(true);
                return;
            }

            try {
                const response = await fetch("/api/v1/auth/me", {
                    cache: "no-store",
                    headers: { Authorization: `Bearer ${token}` },
                });
                if (response.status === 401 || response.status === 403) {
                    localStorage.removeItem("buildlab_access_token");
                    if (!cancelled) setUser(null);
                } else if (response.ok) {
                    const currentUser = (await response.json()) as CurrentUser;
                    if (!cancelled) setUser(currentUser);
                }
            } catch {
                // Keep public navigation available during temporary API outages.
            } finally {
                if (!cancelled) setChecked(true);
            }
        }

        void loadUser();
        return () => {
            cancelled = true;
        };
    }, []);

    function signOut() {
        localStorage.removeItem("buildlab_access_token");
        setUser(null);
        router.push("/");
        router.refresh();
    }

    const workspaceHref = user?.role === "admin" ? "/admin" : "/dashboard";
    const workspaceLabel = user?.role === "admin" ? "Admin workspace" : "My workspace";

    return (
        <header className="topbar">
            <Link className="brand" href="/">
                <span className="brand-mark"><Code2 size={19} /></span>
                <span>Build<span className="brand-light">Lab</span></span>
            </Link>

            <nav className="main-nav">
                <Link className={`nav-link ${active === "catalog" ? "active" : ""}`} href="/">Catalog</Link>
                {user && (
                    <Link className={`nav-link ${active === "workspace" || active === "admin" ? "active" : ""}`} href={workspaceHref}>
                        {workspaceLabel}
                    </Link>
                )}
                {(active === "challenge" || active === "stage") && (
                    <span className={`nav-link ${active === "challenge" ? "active" : ""}`}>Challenge</span>
                )}
                {active === "auth" && <span className="nav-link active">Account</span>}
            </nav>

            <div className="account-nav">
                <button
                    className="theme-toggle"
                    type="button"
                    onClick={toggleTheme}
                    aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
                    title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
                >
                    {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
                    <span>{theme === "dark" ? "Light" : "Dark"}</span>
                </button>
                {!checked ? (
                    <span className="text-link">Loading…</span>
                ) : user ? (
                    <>
                        <span className="text-link account-user-label">{user.full_name}</span>
                        <button className="text-link dashboard-logout" type="button" onClick={signOut}>
                            <LogOut size={14} /> Sign out
                        </button>
                    </>
                ) : (
                    <>
                        <Link className="text-link" href="/login">Sign in</Link>
                        <Link className="account-button" href="/register">Get started</Link>
                    </>
                )}
            </div>
        </header>
    );
}
