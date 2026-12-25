"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Ikon } from "@/components/ui/Ikon";
import { LogoMark } from "@/components/ui/LogoMark";
import { TombolIkon } from "@/components/ui/TombolIkon";
import {
  MenuSidebarHalaman,
  type AksiSidebarHalaman,
} from "@/features/workspace/MenuSidebarHalaman";
import { urutkanSaudara } from "@/lib/pohon-halaman";
import type { Halaman, Workspace } from "@/types/domain";
import type { TampilanUtama } from "@/stores/toko-aplikasi";

interface PropertiBilahSisi {
  workspace: Workspace;
  halaman: Halaman[];
  idHalamanAktif: string | null;
  tampilan: TampilanUtama;
  ciut: boolean;
  terbukaMobile: boolean;
  onNavigasi: (tampilan: TampilanUtama, idHalaman?: string) => void;
  onTambahHalaman: (idInduk?: string | null) => void;
  onAksiHalamanSisi: (idHalaman: string, aksi: AksiSidebarHalaman) => void;
  onToggleCiut: () => void;
  onTutupMobile: () => void;
  onPindahUrutan: (idSumber: string, idTarget: string) => void;
  onUbahLebar: (lebar: number) => void;
}

function NodeHalaman({
  halaman,
  semua,
  idAktif,
  onBuka,
  onTambah,
  onPindahUrutan,
  onBukaMenu,
}: {
  halaman: Halaman;
  semua: Halaman[];
  idAktif: string | null;
  onBuka: (id: string) => void;
  onTambah: (idInduk: string) => void;
  onPindahUrutan: (idSumber: string, idTarget: string) => void;
  onBukaMenu: (id: string, anchor: { atas: number; kiri: number }) => void;
}) {
  const tNav = useTranslations("nav");
  const anak = urutkanSaudara(semua, halaman.id);

  function bukaMenuDi(rect: DOMRect) {
    onBukaMenu(halaman.id, {
      atas: rect.bottom + 4,
      kiri: Math.min(rect.left, window.innerWidth - 260),
    });
  }

  return (
    <li
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData("text/plain", halaman.id);
      }}
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        const idSumber = event.dataTransfer.getData("text/plain");
        if (idSumber && idSumber !== halaman.id) {
          onPindahUrutan(idSumber, halaman.id);
        }
      }}
      onContextMenu={(event) => {
        event.preventDefault();
        bukaMenuDi(new DOMRect(event.clientX, event.clientY, 0, 0));
      }}
    >
      <div className="bar-halaman-sisi">
        <button
          type="button"
          className="item-nav"
          aria-current={idAktif === halaman.id ? "page" : undefined}
          onClick={() => onBuka(halaman.id)}
        >
          <Ikon nama={halaman.ikon || "description"} />
          <span className="teks-potong">{halaman.judul || "Tanpa judul"}</span>
        </button>
        <button
          type="button"
          className="tombol-ikon"
          aria-label={tNav("opsiHalaman")}
          onClick={(event) => bukaMenuDi(event.currentTarget.getBoundingClientRect())}
        >
          <Ikon nama="more_vert" />
        </button>
        <TombolIkon
          ikon="add"
          label={tNav("tambahSubhalaman")}
          onClick={() => onTambah(halaman.id)}
        />
      </div>
      {anak.length > 0 ? (
        <ul style={{ listStyle: "none", paddingInlineStart: 16 }}>
          {anak.map((item) => (
            <NodeHalaman
              key={item.id}
              halaman={item}
              semua={semua}
              idAktif={idAktif}
              onBuka={onBuka}
              onTambah={onTambah}
              onPindahUrutan={onPindahUrutan}
              onBukaMenu={onBukaMenu}
            />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

function BarisHalamanCepat({
  halaman,
  ikon,
  onBuka,
  onBukaMenu,
}: {
  halaman: Halaman;
  ikon: string;
  onBuka: (id: string) => void;
  onBukaMenu: (id: string, anchor: { atas: number; kiri: number }) => void;
}) {
  const tNav = useTranslations("nav");

  return (
    <div
      className="bar-halaman-sisi"
      onContextMenu={(event) => {
        event.preventDefault();
        onBukaMenu(halaman.id, {
          atas: event.clientY + 4,
          kiri: Math.min(event.clientX, window.innerWidth - 260),
        });
      }}
    >
      <button type="button" className="item-nav" onClick={() => onBuka(halaman.id)}>
        <Ikon nama={ikon} />
        <span className="teks-potong">{halaman.judul || "Tanpa judul"}</span>
      </button>
      <button
        type="button"
        className="tombol-ikon tombol-opsi-halaman"
        aria-label={tNav("opsiHalaman")}
        onClick={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          onBukaMenu(halaman.id, {
            atas: rect.bottom + 4,
            kiri: Math.min(rect.left, window.innerWidth - 260),
          });
        }}
      >
        <Ikon nama="more_vert" />
      </button>
    </div>
  );
}

export function BilahSisi({
  workspace,
  halaman,
  idHalamanAktif,
  tampilan,
  ciut,
  terbukaMobile,
  onNavigasi,
  onTambahHalaman,
  onAksiHalamanSisi,
  onToggleCiut,
  onTutupMobile,
  onPindahUrutan,
  onUbahLebar,
}: PropertiBilahSisi) {
  const t = useTranslations("nav");
  const [menuHalaman, setMenuHalaman] = useState<{
    id: string;
    anchor: { atas: number; kiri: number };
  } | null>(null);
  const akar = urutkanSaudara(halaman, null);
  const halamanMenu = menuHalaman
    ? halaman.find((item) => item.id === menuHalaman.id)
    : null;

  function onBukaMenu(id: string, anchor: { atas: number; kiri: number }) {
    setMenuHalaman({ id, anchor });
  }
  const favorit = halaman.filter((item) => item.favorit && !item.diSampah);
  const terbaru = [...halaman]
    .filter((item) => !item.diSampah && item.terakhirDibukaPada)
    .sort((a, b) =>
      (b.terakhirDibukaPada ?? "").localeCompare(a.terakhirDibukaPada ?? ""),
    )
    .slice(0, 5);

  return (
    <aside
      className={`bilah-sisi${terbukaMobile ? " terbuka" : ""}`}
      aria-label={t("workspace")}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: 12,
          gap: 8,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
          <LogoMark />
          {!ciut ? <strong>Tulis.in</strong> : null}
        </div>
        <TombolIkon
          ikon={ciut ? "left_panel_open" : "left_panel_close"}
          label={ciut ? t("lebarkan") : t("ciutkan")}
          onClick={onToggleCiut}
        />
      </div>
      {!ciut ? (
        <p style={{ margin: "0 16px 8px", color: "var(--warna-teks-sekunder)" }}>
          {workspace.nama}
        </p>
      ) : null}
      <nav style={{ padding: "0 8px", display: "grid", gap: 4 }}>
        <button
          type="button"
          className="item-nav"
          aria-current={tampilan === "beranda" ? "page" : undefined}
          onClick={() => {
            onNavigasi("beranda");
            onTutupMobile();
          }}
        >
          <Ikon nama="home" />
          {!ciut ? t("beranda") : null}
        </button>
        <button
          type="button"
          className="item-nav"
          aria-current={tampilan === "cari" ? "page" : undefined}
          onClick={() => {
            onNavigasi("cari");
            onTutupMobile();
          }}
        >
          <Ikon nama="search" />
          {!ciut ? t("cari") : null}
        </button>
      </nav>
      {!ciut ? (
        <div className="bilah-sisi-daftar">
          {favorit.length > 0 ? (
            <>
              <p style={{ margin: "8px 8px 4px", color: "var(--warna-teks-sekunder)" }}>
                {t("favorit")}
              </p>
              {favorit.map((item) => (
                <BarisHalamanCepat
                  key={item.id}
                  halaman={item}
                  ikon="star"
                  onBuka={(id) => {
                    onNavigasi("halaman", id);
                    onTutupMobile();
                  }}
                  onBukaMenu={onBukaMenu}
                />
              ))}
            </>
          ) : null}
          {terbaru.length > 0 ? (
            <>
              <p style={{ margin: "8px 8px 4px", color: "var(--warna-teks-sekunder)" }}>
                {t("terbaru")}
              </p>
              {terbaru.map((item) => (
                <BarisHalamanCepat
                  key={`baru-${item.id}`}
                  halaman={item}
                  ikon="schedule"
                  onBuka={(id) => {
                    onNavigasi("halaman", id);
                    onTutupMobile();
                  }}
                  onBukaMenu={onBukaMenu}
                />
              ))}
            </>
          ) : null}
          <p style={{ margin: "8px 8px 4px", color: "var(--warna-teks-sekunder)" }}>
            {t("halaman")}
          </p>
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {akar.map((item) => (
              <NodeHalaman
                key={item.id}
                halaman={item}
                semua={halaman}
                idAktif={idHalamanAktif}
                onBuka={(id) => {
                  onNavigasi("halaman", id);
                  onTutupMobile();
                }}
                onTambah={(idInduk) => onTambahHalaman(idInduk)}
                onPindahUrutan={onPindahUrutan}
                onBukaMenu={onBukaMenu}
              />
            ))}
          </ul>
        </div>
      ) : (
        <div style={{ flex: 1 }} />
      )}
      <div style={{ padding: 8, display: "grid", gap: 4 }}>
        <button
          type="button"
          className="item-nav"
          onClick={() => onTambahHalaman(null)}
        >
          <Ikon nama="note_add" />
          {!ciut ? t("tambahHalaman") : null}
        </button>
        <button
          type="button"
          className="item-nav"
          aria-current={tampilan === "pengaturan" ? "page" : undefined}
          onClick={() => {
            onNavigasi("pengaturan");
            onTutupMobile();
          }}
        >
          <Ikon nama="settings" />
          {!ciut ? t("pengaturan") : null}
        </button>
        <button
          type="button"
          className="item-nav"
          aria-current={tampilan === "sampah" ? "page" : undefined}
          onClick={() => {
            onNavigasi("sampah");
            onTutupMobile();
          }}
        >
          <Ikon nama="delete" />
          {!ciut ? t("sampah") : null}
        </button>
      </div>
      {!ciut ? (
        <button
          type="button"
          className="pegangan-bilah"
          aria-label={t("ubahLebar")}
          onPointerDown={(event) => {
            event.preventDefault();
            const awalX = event.clientX;
            const awalLebar = event.currentTarget.parentElement?.getBoundingClientRect().width ?? 280;
            const rtl = document.documentElement.dir === "rtl";

            function gerak(ev: PointerEvent) {
              const delta = rtl ? awalX - ev.clientX : ev.clientX - awalX;
              onUbahLebar(Math.min(420, Math.max(220, Math.round(awalLebar + delta))));
            }

            function selesai() {
              window.removeEventListener("pointermove", gerak);
              window.removeEventListener("pointerup", selesai);
            }

            window.addEventListener("pointermove", gerak);
            window.addEventListener("pointerup", selesai);
          }}
        />
      ) : null}
      {halamanMenu && menuHalaman ? (
        <MenuSidebarHalaman
          terbuka
          anchor={menuHalaman.anchor}
          favorit={Boolean(halamanMenu.favorit)}
          onTutup={() => setMenuHalaman(null)}
          onAksi={(aksi) => onAksiHalamanSisi(menuHalaman.id, aksi)}
        />
      ) : null}
    </aside>
  );
}
