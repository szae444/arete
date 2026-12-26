import { useEffect, useRef, useState } from "react";
import { ArrowUp, Cpu, Square, Download } from "lucide-react";
import { IconCoach } from "./icons";
import type { Store } from "./data";
import {
  buildContextFacts,
  fallbackCoachReply,
  instantCoachReply,
} from "./coachEngine";
import {
  askLocalModel,
  isModelLoaded,
  loadLocalModel,
  MODEL_SIZE_LABEL,
  stopLocalModel,
  useAIState,
  webgpuSupported,
  type ChatTurn,
} from "./webllm";

const SUGGESTIONS = [
  "What should I train next?",
  "How's my protein pacing today?",
  "Review my lifting progress",
  "Explain double progression & RIR",
] as const;

export default function Coach({ data }: { data: Store }) {
  const aiState = useAIState();
  const [hasWebGPU, setHasWebGPU] = useState<boolean | null>(null);
  const [messages, setMessages] = useState<ChatTurn[]>([
    {
      role: "assistant",
      content: `Ready when you are${data.name ? `, ${data.name}` : ""}. I read your local workouts, macros, and progress directly on this device — zero cloud servers. Ask a question or load the on-device LLM for open-ended coaching.`,
    },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    void webgpuSupported().then(setHasWebGPU);
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  async function send(rawText: string) {
    const text = rawText.trim();
    if (!text || busy) return;
    setInput("");

    const userTurn: ChatTurn = { role: "user", content: text };
    const nextHistory = [...messages, userTurn];
    setMessages(nextHistory);

    // Layer 1: instant deterministic local engine for exact journal queries
    const instant = instantCoachReply(text, data);
    if (instant) {
      setMessages([...nextHistory, { role: "assistant", content: instant }]);
      return;
    }

    // Layer 2: on-device WebLLM if downloaded & ready
    if (isModelLoaded()) {
      setBusy(true);
      setMessages([...nextHistory, { role: "assistant", content: "…" }]);
      try {
        const facts = buildContextFacts(data);
        const reply = await askLocalModel(
          text,
          facts,
          nextHistory,
          (partial) => {
            setMessages([
              ...nextHistory,
              { role: "assistant", content: partial || "…" },
            ]);
          },
        );
        setMessages([
          ...nextHistory,
          {
            role: "assistant",
            content: reply || fallbackCoachReply(data),
          },
        ]);
      } catch {
        setMessages([
          ...nextHistory,
          { role: "assistant", content: fallbackCoachReply(data) },
        ]);
      } finally {
        setBusy(false);
      }
      return;
    }

    // Layer 3: grounded local snapshot fallback
    setMessages([
      ...nextHistory,
      { role: "assistant", content: fallbackCoachReply(data) },
    ]);
  }

  return (
    <div className="coach-layout">
      <section className="panel coach-model-card coach-hero-card">
        <img
          className="coach-hero-art"
          src={`${import.meta.env.BASE_URL}art-coach.svg`}
          alt=""
          aria-hidden="true"
        />
        <div className="coach-model-head">
          <span className="list-icon">
            <Cpu size={20} />
          </span>
          <div className="grow">
            <h2>On-device Local LLM</h2>
            <p className="muted">
              {aiState.status === "ready"
                ? "Qwen2.5 0.5B running locally via WebGPU · 100% private & offline."
                : hasWebGPU === false
                  ? "WebGPU is unavailable on this browser. Instant local coaching is active with zero download."
                  : `Optional WebGPU model (${MODEL_SIZE_LABEL}) cached in your browser for open-ended training chat.`}
            </p>
          </div>
          {hasWebGPU && aiState.status === "idle" && (
            <button
              type="button"
              className="secondary"
              onClick={() => void loadLocalModel()}
            >
              <Download size={16} />
              Enable Local LLM
            </button>
          )}
          {aiState.status === "ready" && (
            <span className="coach-status-pill">Active on device</span>
          )}
        </div>

        {aiState.status === "loading" && (
          <div className="coach-progress">
            <div className="coach-progress-meta">
              <span>{aiState.label}</span>
              <strong>{Math.round(aiState.progress * 100)}%</strong>
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-label="Local LLM download progress"
              aria-valuenow={Math.round(aiState.progress * 100)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <i style={{ width: `${Math.round(aiState.progress * 100)}%` }} />
            </div>
            {aiState.detail && (
              <small className="muted">{aiState.detail}</small>
            )}
          </div>
        )}

        {aiState.status === "error" && (
          <p className="helper" role="alert">
            {aiState.message} Instant local coaching remains available below.
          </p>
        )}
      </section>

      <section
        className="panel coach-chat"
        aria-label="Arete Coach conversation"
      >
        <div className="coach-messages">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`coach-bubble ${m.role === "user" ? "user" : "assistant"}`}
            >
              {m.role === "assistant" && (
                <span className="coach-avatar" aria-hidden="true">
                  <IconCoach size={15} />
                </span>
              )}
              <p>
                {m.content
                  .split(/(\*\*[^*]+\*\*)/g)
                  .map((part, pi) =>
                    part.startsWith("**") && part.endsWith("**") ? (
                      <strong key={pi}>{part.slice(2, -2)}</strong>
                    ) : (
                      <span key={pi}>{part}</span>
                    ),
                  )}
              </p>
            </div>
          ))}
          <div ref={endRef} />
        </div>

        <div className="coach-suggestions" aria-label="Suggested prompts">
          {SUGGESTIONS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              className="coach-chip"
              disabled={busy}
              onClick={() => void send(prompt)}
            >
              {prompt}
            </button>
          ))}
        </div>

        <form
          className="coach-composer"
          onSubmit={(e) => {
            e.preventDefault();
            void send(input);
          }}
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about your lifts, next session, or protein target…"
            aria-label="Ask Arete Coach"
            disabled={busy}
          />
          {busy ? (
            <button
              type="button"
              className="primary coach-send"
              aria-label="Stop response"
              onClick={() => stopLocalModel()}
            >
              <Square size={16} />
            </button>
          ) : (
            <button
              type="submit"
              className="primary coach-send"
              aria-label="Send message"
              disabled={!input.trim()}
            >
              <ArrowUp size={18} />
            </button>
          )}
        </form>
      </section>
    </div>
  );
}
