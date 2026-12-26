"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";

export type AksiMenuHalaman =
  | "favorit"
  | "duplikat"
  | "kunci"
  | "sampah"
  | "sampul"
  | "basis"
  | "eksporMarkdown"
  | "imporMarkdown";

interface PropertiMenuHalaman {
  terbuka: boolean;
  anchor: { atas: number; kiri: number } | null;
  favorit: boolean;
  terkunci: boolean;
  punyaBasis: boolean;
  onTutup: () => void;
  onAksi: (aksi: AksiMenuHalaman) => void;
}

export function MenuHalaman({
  terbuka,
  anchor,
  favorit,
  terkunci,
  punyaBasis,
  onTutup,
  onAksi,
}: PropertiMenuHalaman) {
  const t = useTranslations();
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!terbuka) {
      return;
    }
    function tutup(event: MouseEvent) {
      if (panel.current && !panel.current.contains(event.target as Node)) {
        onTutup();
      }
    }
    function esc(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.stopPropagation();
        onTutup();
      }
    }
    window.addEventListener("mousedown", tutup);
    window.addEventListener("keydown", esc, true);
    return () => {
      window.removeEventListener("mousedown", tutup);
      window.removeEventListener("keydown", esc, true);
    };
  }, [terbuka, onTutup]);

  if (!terbuka || !anchor) {
    return null;
  }

  const item = (aksi: AksiMenuHalaman, label: string, bahaya = false) => (
    <button
      type="button"
      disabled={terkunci && (aksi === "imporMarkdown" || aksi === "sampul")}
      className={`item-menu-halaman${bahaya ? " bahaya" : ""}`}
      onClick={() => {
        onAksi(aksi);
        onTutup();
      }}
    >
      {label}
    </button>
  );

  return (
    <div
      ref={panel}
      className="menu-mengambang menu-halaman"
      role="menu"
      style={{ top: anchor.atas, left: anchor.kiri }}
    >
      {item(
        "favorit",
        favorit ? t("halaman.batalFavorit") : t("halaman.favorit"),
      )}
      {item("duplikat", t("halaman.duplikat"))}
      {item("kunci", terkunci ? t("halaman.bukaKunci") : t("halaman.kunci"))}
      {item("sampul", t("halaman.sampul"))}
      {item("basis", punyaBasis ? t("basis.buka") : t("basis.buat"))}
      {item("eksporMarkdown", t("halaman.eksporMarkdown"))}
      {item("imporMarkdown", t("halaman.imporMarkdown"))}
      <hr className="pemisah-menu" />
      {item("sampah", t("halaman.hapus"), true)}
    </div>
  );
}
