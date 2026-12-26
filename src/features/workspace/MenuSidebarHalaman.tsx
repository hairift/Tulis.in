"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";

export type AksiSidebarHalaman = "favorit" | "duplikat" | "sampah";

interface PropertiMenuSidebarHalaman {
  terbuka: boolean;
  anchor: { atas: number; kiri: number } | null;
  favorit: boolean;
  onTutup: () => void;
  onAksi: (aksi: AksiSidebarHalaman) => void;
}

export function MenuSidebarHalaman({
  terbuka,
  anchor,
  favorit,
  onTutup,
  onAksi,
}: PropertiMenuSidebarHalaman) {
  const t = useTranslations("halaman");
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

  const item = (aksi: AksiSidebarHalaman, label: string, bahaya = false) => (
    <button
      type="button"
      className={`item-menu-halaman${bahaya ? " bahaya" : ""}`}
      role="menuitem"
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
      {item("favorit", favorit ? t("batalFavorit") : t("favorit"))}
      {item("duplikat", t("duplikat"))}
      <hr className="pemisah-menu" />
      {item("sampah", t("hapus"), true)}
    </div>
  );
}