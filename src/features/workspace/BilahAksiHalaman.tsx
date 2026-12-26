"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Ikon } from "@/components/ui/Ikon";
import {
  MenuHalaman,
  type AksiMenuHalaman,
} from "@/features/workspace/MenuHalaman";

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
  const [posisiMenu, setPosisiMenu] = useState<{
    atas: number;
    kiri: number;
  } | null>(null);
  const inputImpor = useRef<HTMLInputElement>(null);
  const tombolMenu = useRef<HTMLButtonElement>(null);

  function bukaMenu() {
    const rect = tombolMenu.current?.getBoundingClientRect();
    if (!rect) {
      return;
    }
    setPosisiMenu({
      atas: Math.max(8, Math.min(rect.bottom + 8, window.innerHeight * 0.22)),
      kiri: Math.max(8, Math.min(rect.left, window.innerWidth - 264)),
    });
    setMenuTerbuka(true);
  }

  return (
    <div className="bilah-aksi-halaman">
      <button
        type="button"
        className="chip-aksi"
        title={favorit ? t("halaman.batalFavorit") : t("halaman.favorit")}
        aria-label={favorit ? t("halaman.batalFavorit") : t("halaman.favorit")}
        onClick={() => onAksi("favorit")}
      >
        <Ikon nama="star" />
        <span className="label-aksi">
          {favorit ? t("halaman.batalFavorit") : t("halaman.favorit")}
        </span>
      </button>
      <button
        type="button"
        className="chip-aksi"
        title={t("halaman.duplikat")}
        aria-label={t("halaman.duplikat")}
        onClick={() => onAksi("duplikat")}
      >
        <Ikon nama="content_copy" />
        <span className="label-aksi">{t("halaman.duplikat")}</span>
      </button>
      <button
        type="button"
        className="chip-aksi"
        title={terkunci ? t("halaman.bukaKunci") : t("halaman.kunci")}
        aria-label={terkunci ? t("halaman.bukaKunci") : t("halaman.kunci")}
        onClick={() => onAksi("kunci")}
      >
        <Ikon nama={terkunci ? "lock_open" : "lock"} />
        <span className="label-aksi">
          {terkunci ? t("halaman.bukaKunci") : t("halaman.kunci")}
        </span>
      </button>
      <button
        type="button"
        className="chip-aksi nada"
        title={punyaBasis ? t("basis.buka") : t("basis.buat")}
        aria-label={punyaBasis ? t("basis.buka") : t("basis.buat")}
        onClick={() => onAksi("basis")}
      >
        <Ikon nama="table_chart" />
        <span className="label-aksi">
          {punyaBasis ? t("basis.buka") : t("basis.buat")}
        </span>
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
