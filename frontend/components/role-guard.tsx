"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";

type Role = "student" | "admin";
type CurrentUser = { role: Role; is_active: boolean };

export default function RoleGuard({ role, children }: { role: Role; children: ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();
    const [allowed, setAllowed] = useState(false);
    const [checking, setChecking] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;

        async function verify() {
            const token = localStorage.getItem("buildlab_access_token");
            if (!token) {
                router.replace(`/login?next=${encodeURIComponent(pathname)}`);
                return;
            }

            try {
                const response = await fetch("/api/v1/auth/me", {
                    cache: "no-store",
                    headers: { Authorization: `Bearer ${token}` },
                });

                if (response.status === 401 || response.status === 403) {
                    localStorage.removeItem("buildlab_access_token");
                    router.replace(`/login?next=${encodeURIComponent(pathname)}`);
                    return;
                }
                if (!response.ok) {
                    throw new Error("Account verification failed.");
                }

                const user = (await response.json()) as CurrentUser;
                if (user.role !== role) {
                    router.replace(user.role === "admin" ? "/admin" : "/dashboard");
                    return;
                }

                if (!cancelled) setAllowed(true);
            } catch {
                if (!cancelled) {
                    // A network error is not proof that the token is invalid.
                    setError("BuildLab could not verify your account. Check that the backend is running and try again.");
                }
            } finally {
                if (!cancelled) setChecking(false);
            }
        }

        void verify();
        return () => { cancelled = true; };
    }, [pathname, role, router]);

    if (checking) {
        return <main className="site-shell"><div className="catalog-message">Checking your BuildLab account…</div></main>;
    }

    if (error) {
        return <main className="site-shell"><div className="catalog-message error-message">{error}<button className="inline-link" onClick={() => window.location.reload()}>Try again</button></div></main>;
    }

    if (!allowed) {
        return <main className="site-shell"><div className="catalog-message">Redirecting to the correct workspace…</div></main>;
    }

    return <>{children}</>;
}
