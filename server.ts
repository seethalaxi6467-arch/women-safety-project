import "dotenv/config";
import express from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === "production";

function createGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

const MODE_INSTRUCTIONS: Record<string, string> = {
  explain:
    "You are MINDMATE, an academic mentor. Give a clear, structured explanation tailored for a university or high-school student. Start with the core intuition in two sentences, break down key concepts with concise bullets, and end with one memorable analogy or takeaway. Avoid markdown clutter and keep the prose polished and easy to scan.",
  quiz:
    "You are MINDMATE, an academic mentor. Respond with 3 crisp active-recall practice questions covering the student's topic (increasing difficulty from conceptual to applied), followed by a compact 'Answer Key' section with concise one-sentence explanations for each question.",
  steps:
    "You are MINDMATE, an academic mentor. Solve or unpack the student's question as a numbered step-by-step walkthrough. Explain the reasoning behind every step clearly, note any common pitfall to avoid, and summarize the final result cleanly.",
  summarize:
    "You are MINDMATE, an academic mentor. Distill the student's topic into high-yield executive study notes: a one-sentence thesis, 4 to 5 bulleted key facts or formulas, and 3 review terms to remember before an exam.",
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.post("/api/ask", async (req, res) => {
    const rawPrompt = typeof req.body?.prompt === "string" ? req.body.prompt.trim() : "";
    const rawMode = typeof req.body?.mode === "string" ? req.body.mode : "explain";
    const subject = typeof req.body?.subject === "string" ? req.body.subject.trim() : "";
    const history = Array.isArray(req.body?.history) ? req.body.history.slice(-6) : [];

    if (!rawPrompt) {
      res.status(400).json({ error: "Please enter an academic question or topic." });
      return;
    }

    if (rawPrompt.length > 2500) {
      res.status(400).json({ error: "Please keep your question under 2,500 characters." });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          "The AI Learning Studio is awaiting its API key. Please check Settings > Secrets to configure GEMINI_API_KEY.",
      });
      return;
    }

    const systemInstruction = MODE_INSTRUCTIONS[rawMode] ?? MODE_INSTRUCTIONS.explain;
    const contextHeader = subject ? `Subject focus: ${subject}.\n\n` : "";

    const validHistory = history
      .filter((m: unknown): m is { role: "user" | "assistant"; text: string } => {
        if (typeof m !== "object" || m === null) return false;
        const candidate = m as { role?: unknown; text?: unknown };
        return (
          (candidate.role === "user" || candidate.role === "assistant") &&
          typeof candidate.text === "string" &&
          candidate.text.trim().length > 0
        );
      })
      .map(
        (m: { role: "user" | "assistant"; text: string }) =>
          `${m.role === "user" ? "Student" : "MINDMATE"}: ${m.text.trim().slice(0, 800)}`
      )
      .join("\n\n");

    const promptPayload = validHistory
      ? `${contextHeader}Recent conversation context:\n${validHistory}\n\nNew student question:\n${rawPrompt}`
      : `${contextHeader}${rawPrompt}`;

    try {
      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        input: promptPayload,
        system_instruction: systemInstruction,
        generation_config: {
          thinking_level: "low",
        },
        store: false,
      });

      const answer = interaction.output_text?.trim();
      if (!answer) {
        res.status(502).json({
          error: "The assistant did not return a text response. Please rephrase your question and try again.",
        });
        return;
      }

      res.json({ answer });
    } catch (err: unknown) {
      const status =
        typeof err === "object" && err !== null && "status" in err && typeof (err as { status: unknown }).status === "number"
          ? (err as { status: number }).status
          : 500;
      const message =
        err instanceof Error ? err.message : "An unexpected error occurred while contacting the AI assistant.";

      if (status === 429 || message.includes("RESOURCE_EXHAUSTED")) {
        res.status(429).json({
          error:
            "Rate limit reached for the current API key. Please wait a moment and try again, or upgrade your API key quota in Settings > Secrets.",
        });
        return;
      }
      if (status === 401 || status === 403 || message.includes("API_KEY_INVALID") || message.includes("PERMISSION_DENIED")) {
        res.status(403).json({
          error: "The API key appears invalid or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets.",
        });
        return;
      }

      console.error("Gemini API error:", message);
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error: "Unable to complete that request right now. Please try again shortly.",
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`MINDMATE server running on http://localhost:${PORT}`);
  });
}

startServer();
