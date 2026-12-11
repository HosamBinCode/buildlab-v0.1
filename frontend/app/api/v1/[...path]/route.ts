import { NextRequest } from "next/server";

const API_BASE_URL = (
    process.env.BUILDLAB_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

type RouteContext = {
    params: Promise<{ path: string[] }>;
};

async function proxy(request: NextRequest, context: RouteContext) {
    const { path } = await context.params;
    const target = `${API_BASE_URL}/api/v1/${path.map(encodeURIComponent).join("/")}${request.nextUrl.search}`;
    const headers = new Headers();
    const contentType = request.headers.get("content-type");
    if (contentType) headers.set("content-type", contentType);
    const adminKey = request.headers.get("x-admin-key");
    if (adminKey) headers.set("x-admin-key", adminKey);
    const authorization = request.headers.get("authorization");
    if (authorization) headers.set("authorization", authorization);

    const method = request.method.toUpperCase();
    const hasBody = method !== "GET" && method !== "HEAD";

    try {
        const upstream = await fetch(target, {
            method,
            headers,
            body: hasBody ? await request.text() : undefined,
            cache: "no-store",
        });
        const body = await upstream.text();
        return new Response(
            upstream.status === 204 || upstream.status === 304 ? null : body,
            {
                status: upstream.status,
                headers: {
                    "content-type":
                        upstream.headers.get("content-type") ||
                        "application/json",
                },
            },
        );
    } catch {
        return Response.json(
            {
                detail: "BuildLab API is unavailable. Make sure the backend is running on port 8000.",
            },
            { status: 502 },
        );
    }
}

export const GET = proxy;
export const POST = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
