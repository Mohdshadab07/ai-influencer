import type { Influencer, Content, PipelineStatus } from "../types";

const BASE = "/api";

async function request<T>(path: string, opts?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...opts?.headers },
    ...opts,
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`API ${res.status}: ${body}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

// ── Influencers ──

export const listInfluencers = () => request<Influencer[]>("/influencers/");

export const getInfluencer = (id: string) => request<Influencer>(`/influencers/${id}`);

export const createInfluencer = (data: Partial<Influencer>) =>
  request<Influencer>("/influencers/", { method: "POST", body: JSON.stringify(data) });

export const updateInfluencer = (id: string, data: Partial<Influencer>) =>
  request<Influencer>(`/influencers/${id}`, { method: "PATCH", body: JSON.stringify(data) });

export const deleteInfluencer = (id: string) =>
  request<void>(`/influencers/${id}`, { method: "DELETE" });

export const uploadAvatar = async (id: string, file: File): Promise<Influencer> => {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${BASE}/influencers/${id}/avatar`, { method: "POST", body: form });
  if (!res.ok) throw new Error(`Upload failed: ${res.status}`);
  return res.json();
};

// ── Content ──

export const listContent = (params?: { influencer_id?: string; status?: string; limit?: number }) => {
  const qs = new URLSearchParams();
  if (params?.influencer_id) qs.set("influencer_id", params.influencer_id);
  if (params?.status) qs.set("status", params.status);
  if (params?.limit) qs.set("limit", String(params.limit));
  return request<Content[]>(`/content/?${qs}`);
};

export const getContent = (id: string) => request<Content>(`/content/${id}`);

// ── Pipeline ──

export const runPipeline = (influencerId: string, platform = "instagram") =>
  request<PipelineStatus>(`/pipeline/${influencerId}/run`, {
    method: "POST",
    body: JSON.stringify({ platform }),
  });

export const getPipelineStatus = (contentId: string) =>
  request<Content>(`/pipeline/${contentId}/status`);
