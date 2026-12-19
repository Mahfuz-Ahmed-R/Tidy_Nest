"use client";

import { useState } from "react";
import { getSupabaseClient } from "@/lib/supabase";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [errName, setErrName] = useState("");
  const [errEmail, setErrEmail] = useState("");
  const [errMsg, setErrMsg] = useState("");
  const [sending, setSending] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const n = name.trim();
    const em = email.trim();
    const m = msg.trim();
    let ok = true;

    if (!n) {
      setErrName("Please tell us your name.");
      ok = false;
    } else {
      setErrName("");
    }

    if (!/.+@.+\..+/.test(em)) {
      setErrEmail("Please enter a valid email address.");
      ok = false;
    } else {
      setErrEmail("");
    }

    if (m.length < 10) {
      setErrMsg("Please write a few words (at least 10 characters).");
      ok = false;
    } else {
      setErrMsg("");
    }

    if (!ok) return;

    setSending(true);
    try {
      const sb = getSupabaseClient();
      const { error } = await sb.from("contact_messages").insert({
        site: "tidy-nest",
        name: n.slice(0, 100),
        email: em.slice(0, 200),
        message: m.slice(0, 4000),
        status: "new",
      });
      if (error) {
        setToastMsg("Could not send right now. Please try again.");
        return;
      }
      setName("");
      setEmail("");
      setMsg("");
      setToastMsg("Message sent! Thanks for reaching out.");
    } catch {
      setToastMsg("Network error. Please try again.");
    } finally {
      setSending(false);
      setTimeout(() => setToastMsg(null), 3500);
    }
  }

  return (
    <div className="wrap">
      <div className="page">
        <h1>Contact us</h1>
        <p>
          Have a small-space problem you want solved, a size we should double-check, or a
          correction? Send a message to{" "}
          <strong>
            <a href="mailto:jhonskaul527@gmail.com">jhonskaul527@gmail.com</a>
          </strong>{" "}
          or use the form below — it opens your own email app with the message ready, and nothing is
          stored on this page.
        </p>

        <form className="contact" onSubmit={handleSubmit} noValidate>
          <label>
            Your name
            <input
              type="text"
              autoComplete="name"
              placeholder="e.g. Alex"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <span className="err">{errName}</span>
          </label>
          <label>
            Your email
            <input
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <span className="err">{errEmail}</span>
          </label>
          <label>
            Message
            <textarea
              rows={5}
              placeholder="Tell us the room, the problem, and your space size if you know it…"
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
            />
            <span className="err">{errMsg}</span>
          </label>
          <div>
            <button className="btn" type="submit" disabled={sending}>
              {sending ? "Sending…" : "Send message"}
            </button>
          </div>
        </form>
      </div>

      <div className={`toast${toastMsg ? " show" : ""}`} role="status" aria-live="polite">
        {toastMsg || ""}
      </div>
    </div>
  );
}
