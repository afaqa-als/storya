"use client";

import { useState } from "react";

type Screen = "input" | "loading" | "story" | "error";

const GENRES = ["Fantasy", "Sci-Fi", "Spooky", "Friendship", "Mystery"];

const CHARACTERS = [
  { id: "Hero", emoji: "🗡️", label: "Hero" },
  { id: "Villain", emoji: "💀", label: "Villain" },
  { id: "Anti-hero", emoji: "🌀", label: "Anti-hero" },
  { id: "Reluctant Bystander", emoji: "😬", label: "Reluctant Bystander" },
];

const SYSTEM_PROMPT =
  "Write a 4–6 sentence opening paragraph for a children's storybook. Use simple, vivid, age-appropriate language for ages 4–8. Keep all content — including Spooky genre — playful and child-safe. End on a moment of wonder. Return only the paragraph.";

export default function Home() {
  const [screen, setScreen] = useState<Screen>("input");
  const [genre, setGenre] = useState("");
  const [character, setCharacter] = useState("");
  const [message, setMessage] = useState("");
  const apiKey = process.env.NEXT_PUBLIC_OPENROUTER_API_KEY ?? "";
  const [storyText, setStoryText] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const canBegin = genre !== "" && character !== "";

  async function beginStory() {
    setScreen("loading");
    try {
      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey.trim()}`,
          "HTTP-Referer": "https://onceuponaclick.app",
          "X-Title": "Once Upon a Click",
        },
        body: JSON.stringify({
          model: "openai/gpt-4o-mini",
          max_tokens: 400,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            {
              role: "user",
              content: `Write the opening paragraph of a ${genre} story where the main character is a ${character}.${message.trim() ? ` Extra detail: ${message.trim()}` : ""}`,
            },
          ],
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(
          (data as { error?: { message?: string } })?.error?.message ||
            `Request failed (${res.status})`
        );
      }

      const data = await res.json();
      const text = (
        data as { choices?: { message?: { content?: string } }[] }
      )?.choices?.[0]?.message?.content?.trim();
      if (!text) throw new Error("No story was returned. Please try again.");

      setStoryText(text);
      setScreen("story");
    } catch (e: unknown) {
      setErrorMsg(
        e instanceof Error ? e.message : "Something went wrong. Please try again."
      );
      setScreen("error");
    }
  }

  function reset() {
    setScreen("input");
    setGenre("");
    setCharacter("");
    setMessage("");
    setStoryText("");
    setErrorMsg("");
  }

  return (
    <main className="min-h-screen bg-[#FDF6E3] text-[#1C2B3A] font-nunito">
      <div className="max-w-[680px] mx-auto px-5 py-12">

        {/* Header */}
        <header className="text-center mb-10">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#1C2B3A]">
            storya
          </h1>
          <p className="text-sm text-[#1C2B3A]/50 mt-1.5">
            A bedtime story generator for little listeners
          </p>
        </header>

        {/* Screen 1: Input */}
        {screen === "input" && (
          <div className="space-y-7">

            {/* Genre */}
            <div>
              <label className="block text-xs font-bold mb-2 uppercase tracking-widest text-[#1C2B3A]/55">
                Genre
              </label>
              <div className="relative">
                <select
                  value={genre}
                  onChange={(e) => setGenre(e.target.value)}
                  className="w-full border border-[#1C2B3A]/20 rounded-xl px-4 py-3 bg-white text-[#1C2B3A] focus:outline-none focus:ring-2 focus:ring-[#E8A020]/60 appearance-none cursor-pointer pr-10"
                >
                  <option value="">Choose a genre…</option>
                  {GENRES.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#1C2B3A]/40 text-xs">
                  ▾
                </div>
              </div>
            </div>

            {/* Character type */}
            <div>
              <label className="block text-xs font-bold mb-2 uppercase tracking-widest text-[#1C2B3A]/55">
                Main Character
              </label>
              <div className="grid grid-cols-2 gap-3">
                {CHARACTERS.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setCharacter(c.id)}
                    className={`flex items-center gap-3 px-4 py-3.5 rounded-xl border-2 text-left transition-all ${
                      character === c.id
                        ? "border-[#E8A020] bg-[#E8A020]/10 font-semibold shadow-sm"
                        : "border-[#1C2B3A]/12 bg-white hover:border-[#E8A020]/50 hover:bg-[#E8A020]/5"
                    }`}
                  >
                    <span className="text-2xl leading-none">{c.emoji}</span>
                    <span className="text-sm leading-snug text-[#1C2B3A]">
                      {c.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Message */}
            <div className="relative">
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write a message…"
                rows={3}
                className="w-full border border-[#1C2B3A]/15 rounded-xl px-4 pt-3 pb-9 text-sm bg-white text-[#1C2B3A] placeholder:text-[#1C2B3A]/30 focus:outline-none focus:ring-2 focus:ring-[#E8A020]/60 resize-none"
              />
              <button
                type="button"
                onClick={() => setMessage("")}
                className="absolute bottom-2.5 left-3.5 w-6 h-6 flex items-center justify-center rounded-full border border-[#1C2B3A]/20 text-[#1C2B3A]/40 hover:border-[#E8A020] hover:text-[#E8A020] transition-colors text-sm leading-none"
              >
                +
              </button>
            </div>

            {/* CTA */}
            <button
              onClick={beginStory}
              disabled={!canBegin}
              className="w-full py-3.5 rounded-xl font-bold text-white bg-[#E8A020] hover:bg-[#d4911a] active:scale-[0.98] disabled:opacity-35 disabled:cursor-not-allowed transition-all text-[15px] tracking-wide shadow-sm"
            >
              Begin the Story ✨
            </button>
          </div>
        )}

        {/* Screen 2a: Loading */}
        {screen === "loading" && (
          <div className="flex flex-col items-center justify-center py-28">
            <p className="font-lora italic text-2xl text-[#1C2B3A]/60 animate-pulse">
              Once upon a time…
            </p>
          </div>
        )}

        {/* Screen 2b: Story */}
        {screen === "story" && (
          <div className="space-y-6">
            {/* Chapter header */}
            <div className="text-center space-y-3">
              <h2
                className="text-xs font-bold tracking-[0.3em] text-[#E8A020] uppercase"
                style={{ fontVariant: "small-caps" }}
              >
                Chapter One
              </h2>

              {/* Star / dot divider */}
              <div className="flex items-center justify-center gap-2 text-[#E8A020]/70">
                <span className="text-[10px]">✦</span>
                <span className="block w-1 h-1 rounded-full bg-[#E8A020]/40" />
                <span className="text-base">✦</span>
                <span className="block w-1 h-1 rounded-full bg-[#E8A020]/40" />
                <span className="text-[10px]">✦</span>
              </div>
            </div>

            {/* Story text */}
            <div className="bg-white/60 rounded-2xl px-7 py-8 shadow-[0_2px_24px_rgba(28,43,58,0.07)]">
              <p className="font-lora text-[1.2rem] leading-[1.9] text-[#1C2B3A] text-center">
                {storyText}
              </p>
            </div>

            {/* Reset */}
            <div className="pt-2 text-center">
              <button
                onClick={reset}
                className="px-7 py-2.5 rounded-full border-2 border-[#E8A020] text-[#E8A020] font-semibold hover:bg-[#E8A020] hover:text-white transition-colors text-sm"
              >
                Start a New Story
              </button>
            </div>
          </div>
        )}

        {/* Screen 2c: Error */}
        {screen === "error" && (
          <div className="flex flex-col items-center text-center py-20 space-y-5">
            <div className="text-5xl">😟</div>
            <h2 className="font-bold text-xl text-[#1C2B3A]">
              Oops! The story got lost in the woods.
            </h2>
            <p className="text-sm text-[#1C2B3A]/55 max-w-xs leading-relaxed">
              {errorMsg}
            </p>
            <button
              onClick={() => setScreen("input")}
              className="px-6 py-2.5 rounded-full bg-[#E8A020] text-white font-semibold hover:bg-[#d4911a] transition-colors text-sm"
            >
              Try Again
            </button>
          </div>
        )}

      </div>
    </main>
  );
}
