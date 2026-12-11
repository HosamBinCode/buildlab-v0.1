import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
    title: "BuildLab — Build from first principles",
    description: "Rebuild real technologies, one challenge at a time.",
};

const themeScript = `(() => {
  try {
    const saved = localStorage.getItem("buildlab_theme");
    const theme = saved === "dark" || saved === "light" ? saved : "light";
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  } catch (_) {
    document.documentElement.dataset.theme = "light";
  }
})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    return (
        <html lang="en" data-theme="light" suppressHydrationWarning>
            <head>
                <script dangerouslySetInnerHTML={{ __html: themeScript }} />
            </head>
            <body>{children}</body>
        </html>
    );
}
