"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Ikon } from "@/components/ui/Ikon";
import { MenuHalaman, type AksiMenuHalaman } from "@/features/workspace/MenuHalaman";

interface PropertiBilahAksiHalaman {
  favorit: boolean;
  terkunci: boolean;
  punyaBasis: boolean;
  onAksi: (aksi: AksiMenuHalaman) => void;
  onImporFile: (berkas: File) => void;
}

export function BilahAksiHalaman({
  favorit,
  terkunci,
  punyaBasis,
  onAksi,
  onImporFile,
}: PropertiBilahAksiHalaman) {
  const t = useTranslations();
  const [menuTerbuka, setMenuTerbuka] = useState(false);
  const [posisiMenu, setPosisiMenu] = useState<{ atas: number; kiri: number } | null>(null);
  const inputImpor = useRef<HTMLInputElement>(null);
  const tombolMenu = useRef<HTMLButtonElement>(null);

  function bukaMenu() {
    const rect = tombolMenu.current?.getBoundingClientRect();
    if (!rect) {
      return;
    }
    setPosisiMenu({ atas: rect.bottom + 8, kiri: Math.min(rect.left, window.innerWidth - 280) });
    setMenuTerbuka(true);
  }

  return (
    <div className="bilah-aksi-halaman">
      <button type="button" className="chip-aksi" onClick={() => onAksi("favorit")}>
        {favorit ? t("halaman.batalFavorit") : t("halaman.favorit")}
      </button>
      <button type="button" className="chip-aksi" onClick={() => onAksi("duplikat")}>
        {t("halaman.duplikat")}
      </button>
      <button type="button" className="chip-aksi" onClick={() => onAksi("kunci")}>
        {terkunci ? t("halaman.bukaKunci") : t("halaman.kunci")}
      </button>
      <button type="button" className="chip-aksi nada" onClick={() => onAksi("basis")}>
        {punyaBasis ? t("basis.buka") : t("basis.buat")}
      </button>
      <button
        ref={tombolMenu}
        type="button"
        className="chip-aksi ikon-saja"
        aria-haspopup="menu"
        aria-expanded={menuTerbuka}
        aria-label={t("halaman.lebih")}
        onClick={bukaMenu}
      >
        <Ikon nama="more_horiz" />
      </button>
      <input
        ref={inputImpor}
        type="file"
        accept=".md,text/markdown,text/plain"
        hidden
        onChange={(event) => {
          const berkas = event.target.files?.[0];
          if (berkas) {
            onImporFile(berkas);
          }
          event.target.value = "";
        }}
      />
      <MenuHalaman
        terbuka={menuTerbuka}
        anchor={posisiMenu}
        favorit={favorit}
        terkunci={terkunci}
        punyaBasis={punyaBasis}
        onTutup={() => setMenuTerbuka(false)}
        onAksi={(aksi) => {
          if (aksi === "imporMarkdown") {
            inputImpor.current?.click();
            return;
          }
          onAksi(aksi);
        }}
      />
    </div>
  );
}