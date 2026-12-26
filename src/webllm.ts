import { useSyncExternalStore } from "react";
import type { MLCEngineInterface, InitProgressReport } from "@mlc-ai/web-llm";

export const MODEL_ID = "Qwen2.5-0.5B-Instruct-q4f16_1-MLC";
export const MODEL_SIZE_LABEL = "~400 MB";

let engine: MLCEngineInterface | null = null;
let loading: Promise<MLCEngineInterface> | null = null;

export async function webgpuSupported(): Promise<boolean> {
  if (typeof navigator === "undefined" || !("gpu" in navigator)) return false;
  try {
    const gpu = (
      navigator as unknown as {
        gpu: { requestAdapter: () => Promise<unknown> };
      }
    ).gpu;
    return !!(await gpu.requestAdapter());
  } catch {
    return false;
  }
}

export const isModelLoaded = () => !!engine;

export type AIState =
  | { status: "idle" }
  | { status: "loading"; progress: number; label: string; detail: string }
  | { status: "ready" }
  | { status: "error"; message: string };

let state: AIState = { status: "idle" };
const listeners = new Set<() => void>();
const emit = (next: AIState) => {
  state = next;
  listeners.forEach((fn) => fn());
};
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const IDLE: AIState = { status: "idle" };

export const useAIState = () =>
  useSyncExternalStore(
    subscribe,
    () => state,
    () => IDLE,
  );

function describeProgress(report: InitProgressReport): {
  label: string;
  detail: string;
} {
  const t = report.text ?? "";
  const mb = t.match(/(\d+)\s*MB fetched/i);
  if (/fetching param cache/i.test(t)) {
    return {
      label: "Downloading local model",
      detail: mb ? `${mb[1]} MB of ${MODEL_SIZE_LABEL}` : "Starting download",
    };
  }
  if (/loading model from cache|from cache/i.test(t)) {
    return {
      label: "Loading from device cache",
      detail: "Already cached offline",
    };
  }
  if (/shader|compil|gpu/i.test(t)) {
    return { label: "Compiling WebGPU shaders", detail: "Almost ready" };
  }
  if (/finish|loaded/i.test(t)) {
    return { label: "Ready on device", detail: "" };
  }
  return { label: "Preparing local LLM", detail: "" };
}

export function loadLocalModel(): Promise<MLCEngineInterface> {
  if (engine) {
    emit({ status: "ready" });
    return Promise.resolve(engine);
  }
  if (!loading) {
    emit({
      status: "loading",
      progress: 0,
      label: "Preparing local LLM",
      detail: "",
    });
    const initProgressCallback = (report: InitProgressReport) =>
      emit({
        status: "loading",
        progress: Math.max(0, Math.min(1, report.progress)),
        ...describeProgress(report),
      });
    loading = import("@mlc-ai/web-llm")
      .then(({ CreateMLCEngine }) =>
        CreateMLCEngine(MODEL_ID, { initProgressCallback }),
      )
      .then((instance) => {
        engine = instance;
        emit({ status: "ready" });
        return instance;
      });
    loading.catch((err: unknown) => {
      loading = null;
      emit({
        status: "error",
        message:
          err instanceof Error
            ? err.message
            : "Could not initialize local model.",
      });
    });
  }
  return loading;
}

export type ChatTurn = { role: "user" | "assistant"; content: string };

const SYSTEM_PROMPT = (facts: string) =>
  `You are Arete Coach, a concise, evidence-based strength and nutrition assistant running 100% locally on the user's device.

RULES
- Use ONLY the user facts below when citing their numbers. Never fabricate workouts, weights, meals, or targets.
- Keep answers direct, calm, and practical (2–4 sentences or short bullet points).
- Ground training advice in progressive overload, 1–2 RIR, full range of motion, and 90–150s rest for compounds.
- Never give medical diagnoses; keep nutrition guidance practical and sustainable.

USER FACTS
${facts}`;

export async function askLocalModel(
  question: string,
  facts: string,
  history: ChatTurn[],
  onToken: (text: string) => void,
): Promise<string> {
  if (!engine) throw new Error("Local model not loaded");
  const stream = await engine.chat.completions.create({
    stream: true,
    temperature: 0.25,
    top_p: 0.9,
    max_tokens: 240,
    messages: [
      { role: "system", content: SYSTEM_PROMPT(facts) },
      ...history.slice(-4),
      { role: "user", content: question },
    ],
  });
  let full = "";
  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content ?? "";
    full += delta;
    onToken(full);
  }
  return full.trim();
}

export function stopLocalModel() {
  void engine?.interruptGenerate();
}
