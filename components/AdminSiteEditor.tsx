"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  SITE_PAGES,
  SITE_TEXT_GROUPS,
  type SiteBlock,
  type SiteTextKey,
  type SiteTexts,
} from "@/lib/contentSchema";

type AdminSiteEditorProps = {
  initialTexts: SiteTexts;
  initialBlocks: SiteBlock[];
};

const EMPTY_BLOCK: SiteBlock = {
  page: "home",
  title: "",
  body: "",
  ctaLabel: "",
  ctaHref: "",
  visible: true,
};

/** Hauteur du champ texte selon son contenu, pour voir tout le texte sans faire défiler. */
function textareaRows(value: string, min = 3, max = 10): number {
  return Math.min(max, Math.max(min, Math.ceil(value.length / 52)));
}

export default function AdminSiteEditor({ initialTexts, initialBlocks }: AdminSiteEditorProps) {
  const router = useRouter();
  const [texts, setTexts] = useState<SiteTexts>(initialTexts);
  const [blocks, setBlocks] = useState<SiteBlock[]>(initialBlocks);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  function setText(key: SiteTextKey, value: string) {
    setTexts((current) => ({ ...current, [key]: value }));
    setSaved(null);
  }

  function updateBlock(index: number, patch: Partial<SiteBlock>) {
    setBlocks((current) => current.map((block, i) => (i === index ? { ...block, ...patch } : block)));
    setSaved(null);
  }

  function addBlock() {
    setBlocks((current) => [...current, { ...EMPTY_BLOCK }]);
    setSaved(null);
  }

  function removeBlock(index: number) {
    setBlocks((current) => current.filter((_, i) => i !== index));
    setSaved(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    setSaved(null);
    try {
      const response = await fetch("/api/admin/site", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texts, blocks }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        content?: { texts: SiteTexts; blocks: SiteBlock[] };
      };
      if (!response.ok) {
        setError(data.error ?? "L'enregistrement a échoué.");
        setBusy(false);
        return;
      }
      if (data.content) {
        setTexts(data.content.texts);
        setBlocks(data.content.blocks);
      }
      setSaved("Enregistré. Les modifications sont visibles sur le site.");
      setBusy(false);
      router.refresh();
    } catch {
      setError("Connexion impossible. Réessayez.");
      setBusy(false);
    }
  }

  return (
    <form className="admin-site" onSubmit={handleSubmit}>
      <div className="admin-site-bar">
        <p>
          Modifiez les textes principaux des pages et ajoutez des éléments (titre, texte, bouton) sur l&apos;accueil ou
          la page clients. Laissez un champ vide pour revenir au texte d&apos;origine.
        </p>
        <div className="admin-site-links">
          <Link href="/" className="btn btn-ghost btn-sm" target="_blank" rel="noreferrer">
            Voir l&apos;accueil
          </Link>
          <Link href="/clients" className="btn btn-ghost btn-sm" target="_blank" rel="noreferrer">
            Voir la page clients
          </Link>
        </div>
      </div>

      {SITE_TEXT_GROUPS.map((group) => (
        <section className="admin-site-group" key={group.title}>
          <div className="admin-site-group-head">
            <h2>{group.title}</h2>
            <span className="admin-site-page-tag">{group.page}</span>
          </div>
          {group.fields.map((field) => (
            <div className="admin-field" key={field.key}>
              <label htmlFor={`site-${field.key}`}>{field.label}</label>
              {field.multiline ? (
                <textarea
                  id={`site-${field.key}`}
                  value={texts[field.key]}
                  maxLength={1200}
                  rows={textareaRows(texts[field.key])}
                  onChange={(event) => setText(field.key, event.target.value)}
                />
              ) : (
                <input
                  id={`site-${field.key}`}
                  type="text"
                  value={texts[field.key]}
                  maxLength={1200}
                  onChange={(event) => setText(field.key, event.target.value)}
                />
              )}
              {field.hint ? <span className="admin-field-hint">{field.hint}</span> : null}
            </div>
          ))}
        </section>
      ))}

      <section className="admin-site-group">
        <div className="admin-site-group-head">
          <h2>Éléments ajoutés</h2>
          <span className="admin-site-page-tag">Accueil ou page clients</span>
        </div>
        <p className="admin-site-group-lead">
          Ajoutez des blocs au choix : un titre, un texte (une ligne vide sépare deux paragraphes) et, si vous voulez,
          un bouton avec un libellé et un lien.
        </p>

        {blocks.length === 0 ? (
          <p className="admin-site-empty">Aucun élément ajouté pour le moment.</p>
        ) : (
          <div className="admin-blocks">
            {blocks.map((block, index) => (
              <article className="admin-block" key={index}>
                <div className="admin-block-head">
                  <strong>Élément {index + 1}</strong>
                  <button
                    type="button"
                    className="admin-delete-btn"
                    onClick={() => removeBlock(index)}
                    disabled={busy}
                  >
                    Supprimer
                  </button>
                </div>
                <div className="admin-block-grid">
                  <div className="admin-field">
                    <label htmlFor={`block-page-${index}`}>Page d&apos;affichage</label>
                    <select
                      id={`block-page-${index}`}
                      value={block.page}
                      onChange={(event) =>
                        updateBlock(index, { page: event.target.value === "clients" ? "clients" : "home" })
                      }
                    >
                      {SITE_PAGES.map((page) => (
                        <option key={page.value} value={page.value}>
                          {page.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="admin-field">
                    <label htmlFor={`block-title-${index}`}>Titre</label>
                    <input
                      id={`block-title-${index}`}
                      type="text"
                      value={block.title}
                      maxLength={120}
                      placeholder="Ex. : Cours à domicile à Toulouse"
                      onChange={(event) => updateBlock(index, { title: event.target.value })}
                    />
                  </div>
                </div>
                <div className="admin-field">
                  <label htmlFor={`block-body-${index}`}>Texte</label>
                  <textarea
                    id={`block-body-${index}`}
                    value={block.body}
                    maxLength={1600}
                    rows={textareaRows(block.body, 3, 8)}
                    placeholder="Écrivez ici le texte de l'élément."
                    onChange={(event) => updateBlock(index, { body: event.target.value })}
                  />
                </div>
                <div className="admin-block-grid">
                  <div className="admin-field">
                    <label htmlFor={`block-cta-label-${index}`}>Bouton — libellé (facultatif)</label>
                    <input
                      id={`block-cta-label-${index}`}
                      type="text"
                      value={block.ctaLabel}
                      maxLength={60}
                      placeholder="Ex. : Voir les cours particuliers"
                      onChange={(event) => updateBlock(index, { ctaLabel: event.target.value })}
                    />
                  </div>
                  <div className="admin-field">
                    <label htmlFor={`block-cta-href-${index}`}>Bouton — lien (facultatif)</label>
                    <input
                      id={`block-cta-href-${index}`}
                      type="text"
                      value={block.ctaHref}
                      maxLength={300}
                      placeholder="Ex. : /cours-particuliers ou https://…"
                      onChange={(event) => updateBlock(index, { ctaHref: event.target.value })}
                    />
                  </div>
                </div>
                <label className="admin-block-check" htmlFor={`block-visible-${index}`}>
                  <input
                    id={`block-visible-${index}`}
                    type="checkbox"
                    checked={block.visible}
                    onChange={(event) => updateBlock(index, { visible: event.target.checked })}
                  />
                  Affiché sur le site
                </label>
              </article>
            ))}
          </div>
        )}

        <button type="button" className="btn btn-ghost btn-sm admin-add-block" onClick={addBlock} disabled={busy}>
          + Ajouter un élément
        </button>
      </section>

      <div className="admin-save-bar">
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? "Enregistrement…" : "Enregistrer les modifications"}
        </button>
        {error ? (
          <p className="admin-action-error" role="alert">
            {error}
          </p>
        ) : null}
        {saved ? (
          <p className="admin-save-ok" role="status">
            {saved}
          </p>
        ) : null}
      </div>
    </form>
  );
}
