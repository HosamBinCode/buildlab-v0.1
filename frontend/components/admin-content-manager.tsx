"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Plus } from "lucide-react";
import SiteHeader from "@/components/site-header";
import type { Category, Project, Stage } from "@/lib/types";

type ChallengeOption = { id: number; project_id: number; title: string; slug: string; stages: StageOption[] };
type StageOption = { id: number; challenge_id: number; title: string; position: number };
type CreatedNotice = { kind: "success" | "error"; text: string };

export default function AdminContentManager() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [projects, setProjects] = useState<Project[]>([]);
    const [challenges, setChallenges] = useState<ChallengeOption[]>([]);
    const [stages, setStages] = useState<StageOption[]>([]);
    const [notice, setNotice] = useState<CreatedNotice | null>(null);
    const [busy, setBusy] = useState(false);

    const [projectForm, setProjectForm] = useState({ title: "", slug: "", summary: "", description: "", difficulty: "beginner", language: "C++", category_id: "" });
    const [challengeForm, setChallengeForm] = useState({ project_id: "", title: "", slug: "", description: "", language: "C++" });
    const [stageForm, setStageForm] = useState({ challenge_id: "", position: "1", title: "", slug: "", instructions: "", difficulty: "easy" });
    const [resourceForm, setResourceForm] = useState({ stage_id: "", title: "", url: "", resource_type: "documentation" });

    useEffect(() => {
        const token = localStorage.getItem("buildlab_access_token");
        if (!token) return;
        Promise.all([
            fetch("/api/v1/categories", { cache: "no-store" }),
            fetch("/api/v1/admin/projects", { cache: "no-store", headers: { Authorization: `Bearer ${token}` } }),
            fetch("/api/v1/admin/challenges", { cache: "no-store", headers: { Authorization: `Bearer ${token}` } }),
        ]).then(async ([categoryResponse, projectResponse, challengeResponse]) => {
            if (!categoryResponse.ok || !projectResponse.ok || !challengeResponse.ok) throw new Error("Could not load admin catalog data.");
            const [categoryData, projectData, challengeData] = await Promise.all([categoryResponse.json(), projectResponse.json(), challengeResponse.json()]);
            setCategories(categoryData);
            setProjects(projectData);
            setChallenges(challengeData);
            setStages(challengeData.flatMap((challenge: ChallengeOption) => challenge.stages));
        }).catch((error) => setNotice({ kind: "error", text: error instanceof Error ? error.message : "Could not load catalog data." }));
    }, []);

    async function post<T,>(path: string, payload: object): Promise<T> {
        const token = localStorage.getItem("buildlab_access_token");
        if (!token) throw new Error("Your session has expired. Sign in again.");
        const response = await fetch(`/api/v1/admin/${path}`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
            body: JSON.stringify(payload),
        });
        const data = await response.json().catch(() => null);
        if (!response.ok) throw new Error(data?.detail || "Could not save this item.");
        return data as T;
    }

    async function handleCreate<T,>(event: FormEvent<HTMLFormElement>, action: () => Promise<T>, success: (result: T) => void, message: string) {
        event.preventDefault();
        setBusy(true);
        setNotice(null);
        try {
            const result = await action();
            success(result);
            setNotice({ kind: "success", text: message });
        } catch (error) {
            setNotice({ kind: "error", text: error instanceof Error ? error.message : "Something went wrong." });
        } finally {
            setBusy(false);
        }
    }

    return (
        <main className="site-shell">
            <SiteHeader active="admin" />
            <section className="admin-content-wrap">
                <Link href="/admin" className="back-link"><ArrowLeft size={14} /> Back to submissions</Link>
                <div className="admin-content-heading">
                    <p className="eyebrow">BUILDLAB / CONTENT</p>
                    <h1>Build the catalog.</h1>
                    <p>Create a project, connect a challenge, then add its stages and learning resources.</p>
                </div>

                {notice && <div className={`admin-content-notice ${notice.kind}`}>{notice.kind === "success" && <CheckCircle2 size={16} />}{notice.text}</div>}

                <div className="admin-content-grid">
                    <form className="admin-content-card" onSubmit={(event) => void handleCreate(event, () => post<Project>("projects", { ...projectForm, category_id: Number(projectForm.category_id), is_published: true }), (project) => { setProjects((current) => [...current, project]); setChallengeForm((current) => ({ ...current, project_id: String(project.id) })); setProjectForm({ title: "", slug: "", summary: "", description: "", difficulty: "beginner", language: "C++", category_id: "" }); }, "Project created and published.") }>
                        <div className="admin-content-card-title"><span>01</span><h2>New project</h2></div>
                        <label>Title<input required minLength={2} value={projectForm.title} onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })} placeholder="Build a DNS Resolver" /></label>
                        <label>URL slug<input required value={projectForm.slug} onChange={(e) => setProjectForm({ ...projectForm, slug: e.target.value })} placeholder="dns-resolver" /></label>
                        <label>Summary<input required value={projectForm.summary} onChange={(e) => setProjectForm({ ...projectForm, summary: e.target.value })} placeholder="A short catalog description" /></label>
                        <label>Description<textarea value={projectForm.description} onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })} rows={3} /></label>
                        <label>Category<select required value={projectForm.category_id} onChange={(e) => setProjectForm({ ...projectForm, category_id: e.target.value })}><option value="">Choose category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
                        <div className="admin-content-fields"><label>Difficulty<select value={projectForm.difficulty} onChange={(e) => setProjectForm({ ...projectForm, difficulty: e.target.value })}><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></select></label><label>Language<input value={projectForm.language} onChange={(e) => setProjectForm({ ...projectForm, language: e.target.value })} /></label></div>
                        <button className="admin-accept" disabled={busy || categories.length === 0}><Plus size={15} /> Create project</button>
                    </form>

                    <form className="admin-content-card" onSubmit={(event) => void handleCreate(event, () => post<ChallengeOption>("challenges", { ...challengeForm, project_id: Number(challengeForm.project_id) }), (challenge) => { setChallenges((current) => [...current, challenge]); setStageForm((current) => ({ ...current, challenge_id: String(challenge.id) })); setChallengeForm({ project_id: "", title: "", slug: "", description: "", language: "C++" }); }, "Challenge created and connected to its project.") }>
                        <div className="admin-content-card-title"><span>02</span><h2>New challenge</h2></div>
                        <label>Project<select required value={challengeForm.project_id} onChange={(e) => setChallengeForm({ ...challengeForm, project_id: e.target.value })}><option value="">Choose project</option>{projects.filter((project) => !project.challenge_slug).map((project) => <option key={project.id} value={project.id}>{project.title}</option>)}</select></label>
                        <label>Challenge title<input required value={challengeForm.title} onChange={(e) => setChallengeForm({ ...challengeForm, title: e.target.value })} placeholder="DNS Resolver in C++" /></label>
                        <label>URL slug<input required value={challengeForm.slug} onChange={(e) => setChallengeForm({ ...challengeForm, slug: e.target.value })} placeholder="dns-resolver-cpp" /></label>
                        <label>Description<textarea value={challengeForm.description} onChange={(e) => setChallengeForm({ ...challengeForm, description: e.target.value })} rows={3} /></label>
                        <label>Language<input value={challengeForm.language} onChange={(e) => setChallengeForm({ ...challengeForm, language: e.target.value })} /></label>
                        <button className="admin-accept" disabled={busy || projects.every((project) => Boolean(project.challenge_slug))}><Plus size={15} /> Create challenge</button>
                        {challenges.length > 0 && <p className="admin-content-hint">Created in this session: {challenges.map((item) => `${item.title} (#${item.id})`).join(" · ")}</p>}
                    </form>

                    <form className="admin-content-card" onSubmit={(event) => void handleCreate(event, () => post<Stage>("stages", { ...stageForm, challenge_id: Number(stageForm.challenge_id), position: Number(stageForm.position), is_published: true }), (stage) => { setStages((current) => [...current, { id: stage.id, challenge_id: Number(stageForm.challenge_id), title: stage.title, position: stage.position }]); setResourceForm((current) => ({ ...current, stage_id: String(stage.id) })); setStageForm({ challenge_id: "", position: "1", title: "", slug: "", instructions: "", difficulty: "easy" }); }, "Stage created and published.") }>
                        <div className="admin-content-card-title"><span>03</span><h2>New stage</h2></div>
                        <label>Challenge<select required value={stageForm.challenge_id} onChange={(e) => setStageForm({ ...stageForm, challenge_id: e.target.value })}><option value="">Choose created challenge</option>{challenges.map((challenge) => <option key={challenge.id} value={challenge.id}>{challenge.title}</option>)}</select></label>
                        <div className="admin-content-fields"><label>Position<input required type="number" min="1" value={stageForm.position} onChange={(e) => setStageForm({ ...stageForm, position: e.target.value })} /></label><label>Difficulty<select value={stageForm.difficulty} onChange={(e) => setStageForm({ ...stageForm, difficulty: e.target.value })}><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></label></div>
                        <label>Stage title<input required value={stageForm.title} onChange={(e) => setStageForm({ ...stageForm, title: e.target.value })} placeholder="Parse a DNS response" /></label>
                        <label>URL slug<input required value={stageForm.slug} onChange={(e) => setStageForm({ ...stageForm, slug: e.target.value })} placeholder="parse-response" /></label>
                        <label>Instructions<textarea required value={stageForm.instructions} onChange={(e) => setStageForm({ ...stageForm, instructions: e.target.value })} rows={4} /></label>
                        <button className="admin-accept" disabled={busy || challenges.length === 0}><Plus size={15} /> Create stage</button>
                        {stages.length > 0 && <p className="admin-content-hint">Created stages: {stages.map((item) => `${item.position}. ${item.title} (#${item.id})`).join(" · ")}</p>}
                    </form>

                    <form className="admin-content-card" onSubmit={(event) => void handleCreate(event, () => post("resources", { ...resourceForm, stage_id: Number(resourceForm.stage_id) }), () => setResourceForm({ stage_id: "", title: "", url: "", resource_type: "documentation" }), "Learning resource added to the stage.") }>
                        <div className="admin-content-card-title"><span>04</span><h2>Learning resource</h2></div>
                        <label>Stage<select required value={resourceForm.stage_id} onChange={(e) => setResourceForm({ ...resourceForm, stage_id: e.target.value })}><option value="">Choose created stage</option>{stages.map((stage) => <option key={stage.id} value={stage.id}>{stage.position}. {stage.title}</option>)}</select></label>
                        <label>Resource title<input required value={resourceForm.title} onChange={(e) => setResourceForm({ ...resourceForm, title: e.target.value })} placeholder="RFC 1035 — Domain Names" /></label>
                        <label>URL<input required type="url" value={resourceForm.url} onChange={(e) => setResourceForm({ ...resourceForm, url: e.target.value })} placeholder="https://..." /></label>
                        <label>Resource type<select value={resourceForm.resource_type} onChange={(e) => setResourceForm({ ...resourceForm, resource_type: e.target.value })}><option value="documentation">Documentation</option><option value="article">Article</option><option value="video">Video</option><option value="tool">Tool</option></select></label>
                        <button className="admin-accept" disabled={busy || stages.length === 0}><Plus size={15} /> Add resource</button>
                    </form>
                </div>
            </section>
        </main>
    );
}
