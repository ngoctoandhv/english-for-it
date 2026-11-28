import { apiFetch } from "./client";

export const SENIORITIES = ["intern", "fresher", "junior", "senior"] as const;
export type Seniority = (typeof SENIORITIES)[number];
export const TRACK_GROUPS = [
  { key: "general", tracks: ["general"] },
  { key: "frontend", tracks: ["javascript", "react", "vue", "web"] },
  { key: "backend", tracks: ["database", "ruby", "api"] },
  { key: "oop", tracks: ["oop"] },
  { key: "system_design", tracks: ["system_design"] },
] as const;
export type Track = "general" | "javascript" | "react" | "vue" | "web" | "database" | "ruby" | "api" | "oop" | "system_design";

export type InterviewQuestion = {
  id: number;
  slug: string;
  track: Track;
  seniorities: Seniority[];
  question_en: string;
  question_vi: string;
  tips_vi: string;
  answer_en: string;
  answer_vi: string;
  key_phrases: string[];
  audio_url: string | null;
};

export function getInterviewQuestions(params: { track?: string; seniority?: string }) {
  const qs = new URLSearchParams();
  if (params.track) qs.set("track", params.track);
  if (params.seniority) qs.set("seniority", params.seniority);
  return apiFetch<{ data: InterviewQuestion[] }>(`/interview/questions?${qs}`).then((r) => r.data);
}
