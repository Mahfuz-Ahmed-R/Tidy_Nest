"use client";

import ModerationPanel from "@/components/ModerationPanel";

import { useEffect, useState } from "react";
import {
  BUCKET,
  getSupabaseClient,
  photoUrl,
  POST_CATEGORIES,
  TABLE,
  type PostBody,
  type PostRow,
} from "@/lib/supabase";

function slugify(s: string): string {
  return String(s || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function resizeImage(file: File, maxDim = 1600): Promise<Blob> {
  if (!file.type.startsWith("image/") || file.type === "image/gif") {
    return file;
  }
  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      let { width, height } = img;
      if (width <= maxDim && height <= maxDim) {
        resolve(file);
        return;
      }
      if (width > height) {
        height = Math.round((height * maxDim) / width);
        width = maxDim;
      } else {
        width = Math.round((width * maxDim) / height);
        height = maxDim;
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      const mime = file.type === "image/png" ? "image/png" : "image/jpeg";
      canvas.toBlob(
        (blob) => {
          resolve(blob || file);
        },
        mime,
        0.86
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
}

const DEFAULT_BODY: PostBody = {
  ideas: [{ h: "", p: "" }],
  supplies: [{ item: "", size: "" }],
  checklist: [""],
  tip: "",
};

export default function AdminPage() {
  const sb = getSupabaseClient();

  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [rows, setRows] = useState<PostRow[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [cat, setCat] = useState<string>("Small Spaces");
  const [order, setOrder] = useState<number>(0);
  const [mins, setMins] = useState("15 min");
  const [cost, setCost] = useState("Free");
  const [excerpt, setExcerpt] = useState("");
  const [intro, setIntro] = useState("");
  const [imgPath, setImgPath] = useState("");
  const [altText, setAltText] = useState("");
  const [tagsText, setTagsText] = useState("");
  const [bodyText, setBodyText] = useState(JSON.stringify(DEFAULT_BODY, null, 2));
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  function showToast(msg: string) {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  }

  async function loadAdminList() {
    const { data } = await sb
      .from(TABLE)
      .select("*")
      .order("featured_order", { ascending: true })
      .order("created_at", { ascending: false });
    setRows((data as PostRow[]) || []);
  }

  async function refreshSession() {
    const { data } = await sb.auth.getSession();
    const userEmail = data.session?.user?.email || null;
    setSessionEmail(userEmail);
    setCheckingSession(false);
    if (userEmail) {
      await loadAdminList();
    }
  }

  useEffect(() => {
    refreshSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    const { error } = await sb.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoggingIn(false);
    if (error) {
      setLoginError(error.message);
      return;
    }
    setPassword("");
    await refreshSession();
    showToast("Signed in ✓");
  }

  async function handleLogout() {
    await sb.auth.signOut();
    setSessionEmail(null);
    setRows([]);
    setFormOpen(false);
  }

  function openForm(r: PostRow | null) {
    setEditingId(r ? r.id : null);
    setTitle(r ? r.title : "");
    setSlug(r ? r.slug : "");
    setCat(r ? r.category : "Small Spaces");
    setOrder(r ? r.featured_order || 0 : 0);
    setMins((r?.meta && r.meta.mins) || "15 min");
    setCost((r?.meta && r.meta.cost) || "Free");
    setExcerpt(r?.excerpt || "");
    setIntro(r?.intro || "");
    setImgPath(r?.image_path || "");
    setAltText(r?.alt_text || "");
    setTagsText(r && Array.isArray(r.tags) ? r.tags.join(", ") : "");
    setBodyText(JSON.stringify(r?.body || DEFAULT_BODY, null, 2));
    setPhotoFile(null);
    setFormError(null);
    setFormOpen(true);
  }

  async function handleDelete(r: PostRow) {
    if (!window.confirm(`Delete “${r.title}”?`)) return;
    const { error } = await sb.from(TABLE).delete().eq("id", r.id);
    if (error) {
      showToast(`Delete failed: ${error.message}`);
      return;
    }
    showToast("Deleted ✓");
    await loadAdminList();
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    let bodyObj: PostBody;
    try {
      bodyObj = JSON.parse(bodyText || "{}");
    } catch (ex) {
      setFormError(`Invalid JSON in Body: ${ex instanceof Error ? ex.message : String(ex)}`);
      return;
    }

    const cleanSlug = slugify(slug);
    setSaving(true);

    try {
      let finalImgPath = imgPath.trim();
      if (photoFile) {
        const resized = await resizeImage(photoFile);
        const ext = photoFile.name.split(".").pop() || "jpg";
        const fileName = `${cleanSlug}.${ext}`;
        const { error: uploadError } = await sb.storage
          .from(BUCKET)
          .upload(fileName, resized, { upsert: true });
        if (uploadError) throw uploadError;
        finalImgPath = fileName;
      }

      const payload = {
        slug: cleanSlug,
        title: title.trim(),
        category: cat,
        excerpt: excerpt.trim(),
        intro: intro.trim(),
        body: bodyObj,
        image_path: finalImgPath,
        alt_text: altText.trim(),
        tags: tagsText
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
        meta: { mins: mins.trim(), cost: cost.trim() },
        featured_order: Number.isFinite(order) ? order : 0,
      };

      const { error } = editingId
        ? await sb.from(TABLE).update(payload).eq("id", editingId)
        : await sb.from(TABLE).insert([payload]);

      if (error) {
        setFormError(error.message);
        setSaving(false);
        return;
      }

      setSaving(false);
      setFormOpen(false);
      setEditingId(null);
      showToast("Saved ✓");
      await loadAdminList();
    } catch (ex) {
      setSaving(false);
      setFormError(ex instanceof Error ? ex.message : String(ex));
    }
  }

  return (
    <div className="wrap">
      <div className="adm-wrap">
        <div className="adm-card">
          <h1 style={{ marginTop: 0 }}>Tidy Nest Admin</h1>

          {checkingSession ? (
            <p style={{ color: "var(--muted)" }}>Checking session…</p>
          ) : !sessionEmail ? (
            <form onSubmit={handleLogin} style={{ maxWidth: 400 }}>
              <p style={{ color: "var(--muted)" }}>
                Sign in with your Supabase account to add, edit, or delete posts.
              </p>
              {loginError ? <div className="adm-err">{loginError}</div> : null}
              <div className="adm-field">
                <label htmlFor="adm-email">Email</label>
                <input
                  id="adm-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="adm-field">
                <label htmlFor="adm-password">Password</label>
                <input
                  id="adm-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <button type="submit" className="adm-btn" disabled={loggingIn}>
                {loggingIn ? "Signing in…" : "Sign in"}
              </button>
            </form>
          ) : (
            <div>
              <div className="adm-head">
                <span style={{ fontWeight: 600 }}>Signed in as {sessionEmail}</span>
                <div className="adm-btns">
                  <button type="button" className="adm-btn" onClick={() => openForm(null)}>
                    + Add post
                  </button>
                  <button type="button" className="adm-btn ghost" onClick={handleLogout}>
                    Sign out
                  </button>
                </div>
              </div>

              {formOpen ? (
                <form className="adm-card" onSubmit={handleSave}>
                  <h2 style={{ marginTop: 0 }}>{editingId ? "Edit post" : "Add post"}</h2>
                  {formError ? <div className="adm-err">{formError}</div> : null}
                  <div className="adm-grid2">
                    <div className="adm-field">
                      <label htmlFor="af-title">Title</label>
                      <input
                        id="af-title"
                        type="text"
                        required
                        value={title}
                        onChange={(e) => {
                          const val = e.target.value;
                          setTitle(val);
                          if (editingId === null) setSlug(slugify(val));
                        }}
                      />
                    </div>
                    <div className="adm-field">
                      <label htmlFor="af-slug">Slug</label>
                      <input
                        id="af-slug"
                        type="text"
                        required
                        value={slug}
                        onChange={(e) => setSlug(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="adm-grid2">
                    <div className="adm-field">
                      <label htmlFor="af-cat">Category</label>
                      <select
                        id="af-cat"
                        value={cat}
                        onChange={(e) => setCat(e.target.value)}
                      >
                        {POST_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="adm-field">
                      <label htmlFor="af-order">Featured order</label>
                      <input
                        id="af-order"
                        type="number"
                        value={order}
                        onChange={(e) => setOrder(parseInt(e.target.value, 10) || 0)}
                      />
                    </div>
                  </div>

                  <div className="adm-grid2">
                    <div className="adm-field">
                      <label htmlFor="af-mins">Time (e.g. 15 min)</label>
                      <input
                        id="af-mins"
                        type="text"
                        value={mins}
                        onChange={(e) => setMins(e.target.value)}
                      />
                    </div>
                    <div className="adm-field">
                      <label htmlFor="af-cost">Cost (e.g. Free / Under $25)</label>
                      <input
                        id="af-cost"
                        type="text"
                        value={cost}
                        onChange={(e) => setCost(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="adm-field">
                    <label htmlFor="af-excerpt">Short excerpt</label>
                    <textarea
                      id="af-excerpt"
                      rows={2}
                      value={excerpt}
                      onChange={(e) => setExcerpt(e.target.value)}
                    />
                  </div>
                  <div className="adm-field">
                    <label htmlFor="af-intro">Intro</label>
                    <textarea
                      id="af-intro"
                      rows={3}
                      value={intro}
                      onChange={(e) => setIntro(e.target.value)}
                    />
                  </div>

                  <div className="adm-grid2">
                    <div className="adm-field">
                      <label htmlFor="af-photo">Upload photo (optional, auto-resized)</label>
                      <input
                        id="af-photo"
                        type="file"
                        accept="image/*"
                        onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                      />
                    </div>
                    <div className="adm-field">
                      <label htmlFor="af-imgpath">Image filename in bucket</label>
                      <input
                        id="af-imgpath"
                        type="text"
                        placeholder="living.jpg"
                        value={imgPath}
                        onChange={(e) => setImgPath(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="adm-grid2">
                    <div className="adm-field">
                      <label htmlFor="af-alt">Alt text</label>
                      <input
                        id="af-alt"
                        type="text"
                        value={altText}
                        onChange={(e) => setAltText(e.target.value)}
                      />
                    </div>
                    <div className="adm-field">
                      <label htmlFor="af-tags">Tags (comma-separated)</label>
                      <input
                        id="af-tags"
                        type="text"
                        value={tagsText}
                        onChange={(e) => setTagsText(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="adm-field">
                    <label htmlFor="af-body">Body JSON (&#123;ideas, supplies, checklist, tip&#125;)</label>
                    <textarea
                      id="af-body"
                      rows={8}
                      value={bodyText}
                      onChange={(e) => setBodyText(e.target.value)}
                    />
                  </div>

                  <div className="adm-btns">
                    <button type="submit" className="adm-btn" disabled={saving}>
                      {saving ? "Saving…" : "Save post"}
                    </button>
                    <button
                      type="button"
                      className="adm-btn ghost"
                      onClick={() => {
                        setFormOpen(false);
                        setEditingId(null);
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : null}

              <div>
                {rows.map((r) => (
                  <div className="adm-row" key={r.id}>
                    <img src={photoUrl(r.image_path)} alt="" />
                    <div className="adm-info">
                      <b>{r.title}</b>
                      <span>
                        {r.category} · order {r.featured_order || 0}
                      </span>
                    </div>
                    <div className="adm-btns">
                      <button
                        type="button"
                        className="adm-btn ghost sm"
                        onClick={() => openForm(r)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="adm-btn danger sm"
                        onClick={() => handleDelete(r)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          <ModerationPanel site="tidy-nest" />
        </div>
      </div>

      <div className={`toast${toastMsg ? " show" : ""}`} role="status" aria-live="polite">
        {toastMsg || ""}
      </div>
    </div>
  );
}
