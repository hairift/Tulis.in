"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { NextIntlClientProvider, useTranslations } from "next-intl";
import { TombolIkon } from "@/components/ui/TombolIkon";
import { TampilanBasisData } from "@/features/basis-data/TampilanBasisData";
import { TampilanPengaturan } from "@/features/pengaturan/TampilanPengaturan";
import { BilahSisi } from "@/features/workspace/BilahSisi";
import { TampilanBeranda } from "@/features/workspace/TampilanBeranda";
import { TampilanSampah } from "@/features/workspace/TampilanSampah";
import { DialogKonfirmasi } from "@/components/ui/DialogKonfirmasi";
import { BilahAksiHalaman } from "@/features/workspace/BilahAksiHalaman";
import { DialogSampul } from "@/features/workspace/DialogSampul";
import type { AksiMenuHalaman } from "@/features/workspace/MenuHalaman";
import type { AksiSidebarHalaman } from "@/features/workspace/MenuSidebarHalaman";
import { simpanPreferensi } from "@/repositories/repositori-preferensi";
import { muatAwalAplikasi } from "@/features/workspace/muat-awal";
import { arahTeks, type KodeLokal } from "@/i18n/lokal";
import { muatPesan } from "@/i18n/muat-pesan";
import { buatId, sekarangIso } from "@/lib/id";
import { buatIndeksPencarian, cariHalaman } from "@/lib/pencarian";
import {
  ekstrakTeksDariKonten,
  hitungKata,
  perkiraanMenitBaca,
} from "@/lib/teks-blok";
import { apakahGelap, terapkanPreferensiKeDokumen } from "@/lib/tema-dokumen";
import {
  buatBasisData,
  dapatkanBasisDataMenurutHalaman,
} from "@/repositories/repositori-basis-data";
import {
  buatHalaman,
  daftarCuplikan,
  daftarHalaman,
  duplikatHalaman,
  hapusPermanen,
  perbaruiHalaman,
  pindahkanKeSampah,
  pulihkanDariSampah,
  simpanCuplikan,
  tandaiDibuka,
} from "@/repositories/repositori-halaman";
import { dapatkanBasisData } from "@/repositories/basis-data";
import { kontenKeMarkdown, markdownKeKonten } from "@/lib/markdown";
import { muatDataSampel } from "@/repositories/repositori-sampel";
import { useTokoAplikasi, type TampilanUtama } from "@/stores/toko-aplikasi";
import type { BasisData, Halaman, ModeTema, PreferensiPengguna } from "@/types/domain";

const EditorBlok = dynamic(
  () => import("@/features/editor/EditorBlok").then((modul) => modul.EditorBlok),
  { ssr: false, loading: () => <p className="memuat">...</p> },
);

function bacaUrl(): { tampilan: TampilanUtama; idHalaman: string | null } {
  const params = new URLSearchParams(window.location.search);
  const tampilan = params.get("tampilan");
  const idHalaman = params.get("halaman");
  if (
    tampilan === "pengaturan" ||
    tampilan === "sampah" ||
    tampilan === "cari" ||
    tampilan === "basis"
  ) {
    return { tampilan, idHalaman };
  }
  if (idHalaman) {
    return { tampilan: "halaman", idHalaman };
  }
  return { tampilan: "beranda", idHalaman: null };
}

function tampilanButuhIdHalaman(tampilan: TampilanUtama): boolean {
  return tampilan === "halaman" || tampilan === "basis";
}

function sesuaikanRuteSetelahMuat(
  halaman: Halaman[],
  url: { tampilan: TampilanUtama; idHalaman: string | null },
): { tampilan: TampilanUtama; idHalaman: string | null } {
  if (!tampilanButuhIdHalaman(url.tampilan)) {
    return { tampilan: url.tampilan, idHalaman: null };
  }
  if (!url.idHalaman) {
    return { tampilan: "beranda", idHalaman: null };
  }
  const ada = halaman.some((item) => item.id === url.idHalaman && !item.diSampah);
  if (!ada) {
    return { tampilan: "beranda", idHalaman: null };
  }
  return url;
}

function tulisUrl(tampilan: TampilanUtama, idHalaman: string | null) {
  const params = new URLSearchParams();
  if (tampilan !== "beranda") {
    params.set("tampilan", tampilan);
  }
  if (idHalaman && tampilanButuhIdHalaman(tampilan)) {
    params.set("halaman", idHalaman);
  }
  const kueri = params.toString();
  window.history.replaceState(null, "", kueri ? `/?${kueri}` : "/");
}

function IsiAplikasi() {
  const t = useTranslations();
  const toko = useTokoAplikasi();
  const [kueri, setKueri] = useState("");
  const [hasilCari, setHasilCari] = useState<{ id: string; judul: string }[]>([]);
  const [basisAktif, setBasisAktif] = useState<BasisData | null>(null);
  const [riwayat, setRiwayat] = useState<
    { id: string; judul: string; kontenJson: string; disimpanPada: string }[]
  >([]);
  const [dialogSampul, setDialogSampul] = useState(false);
  const [konfirmasi, setKonfirmasi] = useState<{
    judul: string;
    pesan: string;
    teksSetuju: string;
    bahaya?: boolean;
  } | null>(null);
  const resolverKonfirmasi = useRef<((setuju: boolean) => void) | null>(null);
  const timerSimpan = useRef<number | null>(null);
  const antreanSimpan = useRef<{ id: string; perubahan: Partial<Halaman> } | null>(
    null,
  );
  const halamanAktif = toko.halaman.find((item) => item.id === toko.idHalamanAktif);

  const muatUlang = useCallback(async () => {
    const awal = await muatAwalAplikasi();
    toko.setWorkspace(awal.workspace);
    toko.setDaftarWorkspace(awal.semuaWorkspace);
    toko.setHalaman(awal.halaman);
    toko.setPreferensi(awal.preferensi);
    terapkanPreferensiKeDokumen(awal.preferensi);
  }, [toko]);

  useEffect(() => {
    let batal = false;
    void muatAwalAplikasi()
      .then(async (awal) => {
        if (batal) {
          return;
        }
        toko.setWorkspace(awal.workspace);
        toko.setDaftarWorkspace(awal.semuaWorkspace);
        toko.setHalaman(awal.halaman);
        toko.setPreferensi(awal.preferensi);
        terapkanPreferensiKeDokumen(awal.preferensi);
        const url = sesuaikanRuteSetelahMuat(awal.halaman, bacaUrl());
        toko.setTampilan(url.tampilan);
        toko.setIdHalamanAktif(url.idHalaman);
        if (url.idHalaman) {
          const basis = await dapatkanBasisDataMenurutHalaman(url.idHalaman);
          setBasisAktif(basis ?? null);
          setRiwayat(await daftarCuplikan(url.idHalaman));
        }
        tulisUrl(url.tampilan, url.idHalaman);
        toko.setSiap(true);
      })
      .catch((error: unknown) => {
        toko.setGalatMuat(error instanceof Error ? error.message : "galat");
      });

    const onLuring = () => toko.setSedangLuring(!navigator.onLine);
    onLuring();
    window.addEventListener("online", onLuring);
    window.addEventListener("offline", onLuring);
    return () => {
      batal = true;
      window.removeEventListener("online", onLuring);
      window.removeEventListener("offline", onLuring);
    };
    // Toko zustand stabil; efek ini hanya untuk pemuatan awal.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        toko.setPaletTerbuka(!toko.paletTerbuka);
      }
      if (event.key === "Escape") {
        toko.setPaletTerbuka(false);
        toko.setBilahSisiTerbukaMobile(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toko]);

  const indeks = useMemo(() => buatIndeksPencarian(toko.halaman), [toko.halaman]);

  async function navigasi(tampilan: TampilanUtama, idHalaman?: string) {
    toko.setTampilan(tampilan);
    toko.setBilahSisiTerbukaMobile(false);
    const butuhHalaman = tampilanButuhIdHalaman(tampilan);
    const idBaru = butuhHalaman ? (idHalaman ?? toko.idHalamanAktif) : null;

    if (butuhHalaman && idBaru) {
      toko.setIdHalamanAktif(idBaru);
      await tandaiDibuka(idBaru);
      const basis = await dapatkanBasisDataMenurutHalaman(idBaru);
      setBasisAktif(basis ?? null);
      setRiwayat(await daftarCuplikan(idBaru));
    } else {
      toko.setIdHalamanAktif(null);
      setBasisAktif(null);
      setRiwayat([]);
    }

    tulisUrl(tampilan, idBaru);
  }

  function mintaKonfirmasi(opsi: {
    judul: string;
    pesan: string;
    teksSetuju: string;
    bahaya?: boolean;
  }): Promise<boolean> {
    return new Promise((resolve) => {
      resolverKonfirmasi.current = resolve;
      setKonfirmasi(opsi);
    });
  }

  function tutupKonfirmasi(setuju: boolean) {
    resolverKonfirmasi.current?.(setuju);
    resolverKonfirmasi.current = null;
    setKonfirmasi(null);
  }

  async function geserTema() {
    const gelap = apakahGelap(toko.preferensi);
    const modeTema: ModeTema = gelap ? "terang" : "gelap";
    const berikutnya = { ...toko.preferensi, modeTema };
    toko.setPreferensi(berikutnya);
    terapkanPreferensiKeDokumen(berikutnya);
    await simpanPreferensi({ modeTema });
  }

  async function aksiSidebarHalaman(id: string, aksi: AksiSidebarHalaman) {
    if (aksi === "favorit") {
      const halaman = toko.halaman.find((item) => item.id === id);
      if (!halaman) {
        return;
      }
      await perbaruiHalaman(id, { favorit: !halaman.favorit });
      await muatUlang();
      return;
    }
    if (aksi === "duplikat") {
      const salinan = await duplikatHalaman(id);
      await muatUlang();
      await navigasi("halaman", salinan.id);
      return;
    }
    if (aksi === "sampah") {
      await pindahkanKeSampah(id);
      await muatUlang();
      if (toko.idHalamanAktif === id) {
        await navigasi("beranda");
      }
    }
  }

  async function jalankanAksiHalaman(aksi: AksiMenuHalaman) {
    if (!halamanAktif) {
      return;
    }
    if (aksi === "favorit") {
      await perbaruiHalaman(halamanAktif.id, { favorit: !halamanAktif.favorit });
      await muatUlang();
      return;
    }
    if (aksi === "duplikat") {
      const salinan = await duplikatHalaman(halamanAktif.id);
      await muatUlang();
      await navigasi("halaman", salinan.id);
      return;
    }
    if (aksi === "kunci") {
      await perbaruiHalaman(halamanAktif.id, {
        terkunci: !halamanAktif.terkunci,
      });
      await muatUlang();
      return;
    }
    if (aksi === "sampah") {
      await pindahkanKeSampah(halamanAktif.id);
      await muatUlang();
      await navigasi("beranda");
      return;
    }
    if (aksi === "sampul") {
      setDialogSampul(true);
      return;
    }
    if (aksi === "basis") {
      const basis = basisAktif
        ? basisAktif
        : await buatBasisData(halamanAktif.id, halamanAktif.judul || t("basis.judul"));
      setBasisAktif(basis);
      toko.setTampilan("basis");
      tulisUrl("basis", halamanAktif.id);
      return;
    }
    if (aksi === "eksporMarkdown") {
      const markdown = await kontenKeMarkdown(halamanAktif.kontenJson);
      const blob = new Blob([markdown], { type: "text/markdown" });
      const url = URL.createObjectURL(blob);
      const tautan = document.createElement("a");
      tautan.href = url;
      tautan.download = `${halamanAktif.judul || "halaman"}.md`;
      tautan.click();
      URL.revokeObjectURL(url);
    }
  }

  async function tambahHalaman(idInduk?: string | null) {
    if (!toko.workspace) {
      return;
    }
    const halaman = await buatHalaman({
      idWorkspace: toko.workspace.id,
      idInduk: idInduk ?? null,
    });
    toko.setHalaman(await daftarHalaman(toko.workspace.id));
    await navigasi("halaman", halaman.id);
  }

  async function jalankanSimpan() {
    const antrean = antreanSimpan.current;
    if (!antrean) {
      return;
    }
    antreanSimpan.current = null;
    try {
      await perbaruiHalaman(antrean.id, antrean.perubahan);
      if (toko.workspace) {
        const daftar = await daftarHalaman(toko.workspace.id);
        toko.setHalaman(daftar);
        const terkini = daftar.find((item) => item.id === antrean.id);
        if (terkini) {
          await simpanCuplikan(terkini);
        }
      }
      toko.setStatusSimpan("tersimpan");
    } catch {
      toko.setStatusSimpan("gagal");
    }
  }

  function jadwalkanSimpan(id: string, perubahan: Partial<Halaman>) {
    toko.setStatusSimpan("menyimpan");
    antreanSimpan.current = {
      id,
      perubahan: { ...antreanSimpan.current?.perubahan, ...perubahan },
    };
    if (timerSimpan.current) {
      window.clearTimeout(timerSimpan.current);
    }
    timerSimpan.current = window.setTimeout(() => {
      void jalankanSimpan();
    }, 400);
  }

  useEffect(() => {
    const flush = () => {
      if (timerSimpan.current) {
        window.clearTimeout(timerSimpan.current);
      }
      void jalankanSimpan();
    };
    window.addEventListener("pagehide", flush);
    return () => window.removeEventListener("pagehide", flush);
    // Flush memakai ref antrean agar perubahan terakhir tidak hilang saat muat ulang.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (toko.galatMuat) {
    return <p className="galat">{t("status.galat")}</p>;
  }
  if (!toko.siap || !toko.workspace) {
    return <p className="memuat">{t("status.memuat")}</p>;
  }

  const teksHalaman = halamanAktif
    ? ekstrakTeksDariKonten(halamanAktif.kontenJson)
    : "";
  const jumlahKata = hitungKata(teksHalaman);
  const tautanBalik = halamanAktif
    ? toko.halaman.filter(
        (item) =>
          item.id !== halamanAktif.id &&
          !item.diSampah &&
          item.kontenJson.includes(halamanAktif.id),
      )
    : [];

  const tampilanHalaman = toko.tampilan === "halaman" && Boolean(halamanAktif);
  const tampilanBasis = toko.tampilan === "basis" && Boolean(basisAktif);
  const adaKontenUtama =
    toko.tampilan === "beranda" ||
    tampilanHalaman ||
    tampilanBasis ||
    toko.tampilan === "pengaturan" ||
    toko.tampilan === "sampah" ||
    toko.tampilan === "cari";

  return (
    <div
      className={`kerangka${toko.preferensi.bilahSisiCiut || toko.preferensi.modeFokus ? " ciut" : ""}`}
    >
      <a className="lewati-tautan" href="#konten-utama">
        {t("aplikasi.lewati")}
      </a>
      {toko.bilahSisiTerbukaMobile ? (
        <button
          type="button"
          className="tirai"
          aria-label={t("nav.tutupMenu")}
          onClick={() => toko.setBilahSisiTerbukaMobile(false)}
        />
      ) : null}
      <BilahSisi
        workspace={toko.workspace}
        halaman={toko.halaman}
        idHalamanAktif={toko.idHalamanAktif}
        tampilan={toko.tampilan}
        ciut={toko.preferensi.bilahSisiCiut || toko.preferensi.modeFokus}
        terbukaMobile={toko.bilahSisiTerbukaMobile}
        onNavigasi={(tampilan, id) => void navigasi(tampilan, id)}
        onTambahHalaman={(idInduk) => void tambahHalaman(idInduk)}
        onAksiHalamanSisi={(id, aksi) => void aksiSidebarHalaman(id, aksi)}
        onPindahUrutan={(idSumber, idTarget) => {
          const sumber = toko.halaman.find((item) => item.id === idSumber);
          const target = toko.halaman.find((item) => item.id === idTarget);
          if (!sumber || !target || sumber.idInduk !== target.idInduk) {
            return;
          }
          void perbaruiHalaman(sumber.id, { urutan: target.urutan }).then(() =>
            perbaruiHalaman(target.id, { urutan: sumber.urutan }).then(muatUlang),
          );
        }}
        onUbahLebar={(lebar) => {
          const berikutnya = { ...toko.preferensi, lebarBilahSisi: lebar };
          toko.setPreferensi(berikutnya);
          terapkanPreferensiKeDokumen(berikutnya);
          void simpanPreferensi({ lebarBilahSisi: lebar });
        }}
        onToggleCiut={() => {
          const berikutnya = {
            ...toko.preferensi,
            bilahSisiCiut: !toko.preferensi.bilahSisiCiut,
          };
          toko.setPreferensi(berikutnya);
          terapkanPreferensiKeDokumen(berikutnya);
        }}
        onTutupMobile={() => toko.setBilahSisiTerbukaMobile(false)}
      />
      <div className="isi-utama">
        <header className="bilah-atas">
          <span className="tombol-menu-mobile">
            <TombolIkon
              ikon="menu"
              label={t("nav.bukaMenu")}
              onClick={() => toko.setBilahSisiTerbukaMobile(true)}
            />
          </span>
          <button
            type="button"
            className="tombol teks"
            onClick={() => toko.setPaletTerbuka(true)}
          >
            {t("nav.cari")}
          </button>
          <div className="bilah-atas-kanan">
            <TombolIkon
              ikon={apakahGelap(toko.preferensi) ? "light_mode" : "dark_mode"}
              label={t("nav.ubahTema")}
              onClick={() => void geserTema()}
            />
            <span className="status-simpan">
              {toko.statusSimpan === "menyimpan"
                ? t("halaman.menyimpan")
                : toko.statusSimpan === "gagal"
                  ? t("halaman.gagalSimpan")
                  : t("halaman.tersimpan")}
            </span>
          </div>
        </header>
        {toko.sedangLuring ? (
          <p role="status" style={{ margin: 0, padding: "8px 16px" }}>
            {t("status.luring")}
          </p>
        ) : null}
        <main id="konten-utama" className="area-tulis">
          {toko.tampilan === "beranda" && toko.workspace ? (
            <TampilanBeranda
              workspace={toko.workspace}
              halaman={toko.halaman}
              lokal={toko.preferensi.lokal}
              onBuka={(id) => void navigasi("halaman", id)}
              onBuat={() => void tambahHalaman()}
              onMuatSampel={() => {
                if (!toko.workspace) {
                  return;
                }
                void mintaKonfirmasi({
                  judul: t("beranda.judulKonfirmasiSampel"),
                  pesan: t("beranda.konfirmasiSampel"),
                  teksSetuju: t("dialog.lanjut"),
                }).then((setuju) => {
                  const workspace = toko.workspace;
                  if (setuju && workspace) {
                    void muatDataSampel(workspace).then(muatUlang);
                  }
                });
              }}
            />
          ) : null}

          {!adaKontenUtama ? (
            <section className="halaman-alat">
              <header className="pengaturan-kepala">
                <div>
                  <h1>{t("status.ruteTidakValid")}</h1>
                  <p>{t("status.ruteTidakValidKeterangan")}</p>
                </div>
                <button
                  type="button"
                  className="tombol"
                  onClick={() => void navigasi("beranda")}
                >
                  {t("nav.beranda")}
                </button>
              </header>
            </section>
          ) : null}

          {tampilanHalaman && halamanAktif ? (
            <article
              className={`kertas-editor${toko.preferensi.lebarPenuh ? " penuh" : ""}`}
            >
              {halamanAktif.sampul ? (
                <div
                  style={{
                    height: 140,
                    background: halamanAktif.sampul,
                    borderRadius: "var(--radius)",
                    marginBottom: 16,
                  }}
                />
              ) : null}
              {halamanAktif.terkunci ? (
                <p className="banner-terkunci" role="status">
                  {t("halaman.terkunci")}. {t("halaman.terkunciKeterangan")}
                </p>
              ) : null}
              <BilahAksiHalaman
                favorit={Boolean(halamanAktif.favorit)}
                terkunci={Boolean(halamanAktif.terkunci)}
                punyaBasis={Boolean(basisAktif)}
                onAksi={(aksi) => void jalankanAksiHalaman(aksi)}
                onImporFile={(berkas) => {
                  void berkas.text().then(async (teks) => {
                    const kontenJson = await markdownKeKonten(teks);
                    await perbaruiHalaman(halamanAktif.id, { kontenJson });
                    await muatUlang();
                  });
                }}
              />
              <input
                className="judul-halaman"
                value={halamanAktif.judul}
                placeholder={t("halaman.tanpaJudul")}
                aria-label={t("halaman.tanpaJudul")}
                disabled={Boolean(halamanAktif.terkunci)}
                onChange={(event) => {
                  const judul = event.target.value;
                  toko.setHalaman(
                    toko.halaman.map((item) =>
                      item.id === halamanAktif.id ? { ...item, judul } : item,
                    ),
                  );
                  jadwalkanSimpan(halamanAktif.id, { judul });
                }}
              />
              <p style={{ color: "var(--warna-teks-sekunder)" }}>
                {toko.workspace.nama} · {t("halaman.tersimpan")}
              </p>
              <EditorBlok
                key={halamanAktif.id}
                kontenJson={halamanAktif.kontenJson}
                dapatDiedit={!halamanAktif.terkunci}
                gelap={apakahGelap(toko.preferensi)}
                lokal={toko.preferensi.lokal}
                placeholder={t("editor.placeholder")}
                onUbah={(kontenJson) => {
                  toko.setHalaman(
                    toko.halaman.map((item) =>
                      item.id === halamanAktif.id ? { ...item, kontenJson } : item,
                    ),
                  );
                  jadwalkanSimpan(halamanAktif.id, { kontenJson });
                }}
              />
              <p style={{ color: "var(--warna-teks-sekunder)" }}>
                {t("halaman.jumlahKata", { jumlah: jumlahKata })} ·{" "}
                {t("halaman.jumlahKarakter", { jumlah: teksHalaman.length })} ·{" "}
                {t("halaman.waktuBaca", { jumlah: perkiraanMenitBaca(jumlahKata) })}
              </p>
              <h2>{t("halaman.tautanBalik")}</h2>
              {tautanBalik.length === 0 ? (
                <p>{t("halaman.tidakAdaTautanBalik")}</p>
              ) : (
                <ul>
                  {tautanBalik.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        className="tombol teks"
                        onClick={() => void navigasi("halaman", item.id)}
                      >
                        {item.judul || t("halaman.tanpaJudul")}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <h2>{t("halaman.riwayat")}</h2>
              <ul>
                {riwayat.map((cuplikan) => (
                  <li key={cuplikan.id}>
                    {cuplikan.judul || t("halaman.tanpaJudul")} · {cuplikan.disimpanPada}
                    <button
                      type="button"
                      className="tombol teks"
                      onClick={() =>
                        void perbaruiHalaman(halamanAktif.id, {
                          judul: cuplikan.judul,
                          kontenJson: cuplikan.kontenJson,
                        }).then(muatUlang)
                      }
                    >
                      {t("halaman.pulihkanVersi")}
                    </button>
                  </li>
                ))}
              </ul>
            </article>
          ) : null}

          {toko.tampilan === "pengaturan" ? (
            <TampilanPengaturan
              onPreferensi={(preferensi: PreferensiPengguna) => {
                toko.setPreferensi(preferensi);
                terapkanPreferensiKeDokumen(preferensi);
              }}
              onMuatUlang={muatUlang}
            />
          ) : null}

          {toko.tampilan === "sampah" ? (
            <TampilanSampah
              halaman={toko.halaman}
              onPulihkan={(id) => void pulihkanDariSampah(id).then(muatUlang)}
              onHapus={(id) => {
                void mintaKonfirmasi({
                  judul: t("sampah.judulKonfirmasi"),
                  pesan: t("sampah.konfirmasi"),
                  teksSetuju: t("sampah.hapus"),
                  bahaya: true,
                }).then((setuju) => {
                  if (setuju) {
                    void hapusPermanen(id).then(muatUlang);
                  }
                });
              }}
            />
          ) : null}

          {toko.tampilan === "cari" ? (
            <section className="halaman-alat">
              <header className="pengaturan-kepala">
                <div>
                  <h1>{t("cari.judul")}</h1>
                  <p>{t("cari.awal")}</p>
                </div>
              </header>
              <input
                className="bidang"
                value={kueri}
                placeholder={t("cari.placeholder")}
                onChange={(event) => {
                  const nilai = event.target.value;
                  setKueri(nilai);
                  setHasilCari(cariHalaman(indeks, nilai));
                  if (nilai.trim()) {
                    void dapatkanBasisData().pencarian.put({
                      id: buatId(),
                      kueri: nilai,
                      dicariPada: sekarangIso(),
                    });
                  }
                }}
              />
              {kueri && hasilCari.length === 0 ? (
                <p className="kosong">{t("cari.kosong")}</p>
              ) : null}
              <ul className="daftar-halaman-beranda">
                {hasilCari.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      className="baris-halaman"
                      onClick={() => void navigasi("halaman", item.id)}
                    >
                      {item.judul}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {toko.tampilan === "basis" && basisAktif ? (
            <section className="basis-bungkus">
              <h1>{basisAktif.judul}</h1>
              <TampilanBasisData basis={basisAktif} onUbah={setBasisAktif} />
            </section>
          ) : null}
        </main>
      </div>

      {toko.paletTerbuka ? (
        <div className="tirai" onClick={() => toko.setPaletTerbuka(false)}>
          <div
            className="palet"
            role="dialog"
            aria-modal="true"
            aria-label={t("palet.judul")}
            style={{
              width: "min(560px, calc(100vw - 32px))",
              margin: "12vh auto",
              padding: 16,
            }}
            onClick={(event) => event.stopPropagation()}
          >
            <input
              className="bidang"
              autoFocus
              placeholder={t("palet.placeholder")}
              value={kueri}
              onChange={(event) => {
                setKueri(event.target.value);
                setHasilCari(cariHalaman(indeks, event.target.value));
              }}
            />
            <div style={{ display: "grid", gap: 4, marginTop: 12 }}>
              <button
                type="button"
                className="item-nav"
                onClick={() => {
                  toko.setPaletTerbuka(false);
                  void tambahHalaman();
                }}
              >
                {t("palet.buatHalaman")}
              </button>
              <button
                type="button"
                className="item-nav"
                onClick={() => {
                  toko.setPaletTerbuka(false);
                  void navigasi("pengaturan");
                }}
              >
                {t("palet.bukaPengaturan")}
              </button>
              {hasilCari.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="item-nav"
                  onClick={() => {
                    toko.setPaletTerbuka(false);
                    void navigasi("halaman", item.id);
                  }}
                >
                  {item.judul}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {konfirmasi ? (
        <DialogKonfirmasi
          judul={konfirmasi.judul}
          pesan={konfirmasi.pesan}
          teksBatal={t("dialog.batal")}
          teksSetuju={konfirmasi.teksSetuju}
          bahaya={konfirmasi.bahaya}
          onBatal={() => tutupKonfirmasi(false)}
          onSetuju={() => tutupKonfirmasi(true)}
        />
      ) : null}

      {dialogSampul && halamanAktif ? (
        <DialogSampul
          nilaiAwal={halamanAktif.sampul}
          onTutup={() => setDialogSampul(false)}
          onSimpan={(sampul) => {
            void perbaruiHalaman(halamanAktif.id, { sampul }).then(async () => {
              setDialogSampul(false);
              await muatUlang();
            });
          }}
        />
      ) : null}
    </div>
  );
}

export function AplikasiTulis() {
  const lokal = useTokoAplikasi((state) => state.preferensi.lokal);
  const [pesan, setPesan] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    void muatPesan(lokal).then((data) => setPesan(data as Record<string, unknown>));
  }, [lokal]);

  if (!pesan) {
    return <p className="memuat">Tulis.in</p>;
  }

  return (
    <NextIntlClientProvider
      locale={lokal}
      messages={pesan}
      timeZone="Asia/Jakarta"
    >
      <div dir={arahTeks(lokal as KodeLokal)}>
        <IsiAplikasi />
      </div>
    </NextIntlClientProvider>
  );
}
