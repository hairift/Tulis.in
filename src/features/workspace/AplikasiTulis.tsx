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
import { useSimpanHalaman } from "./useSimpanHalaman";
import { Ikon } from "@/components/ui/Ikon";
import { sekarangIso } from "@/lib/id";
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
  tandaiDibuka,
} from "@/repositories/repositori-halaman";

import { kontenKeMarkdown, markdownKeKonten } from "@/lib/markdown";
import { muatDataSampel } from "@/repositories/repositori-sampel";
import { useTokoAplikasi, type TampilanUtama } from "@/stores/toko-aplikasi";
import type {
  BasisData,
  Halaman,
  ModeTema,
  PreferensiPengguna,
} from "@/types/domain";

const EditorBlok = dynamic(
  () =>
    import("@/features/editor/EditorBlok").then((modul) => modul.EditorBlok),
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
  const ada = halaman.some(
    (item) => item.id === url.idHalaman && !item.diSampah,
  );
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
  const [kueriPalet, setKueriPalet] = useState("");
  const [basisAktif, setBasisAktif] = useState<BasisData | null>(null);
  const { riwayat, setRiwayat, jalankanSimpan, jadwalkanSimpan } =
    useSimpanHalaman();
  const [revisi, setRevisi] = useState(0);
  const [dialogSampul, setDialogSampul] = useState(false);
  const [konfirmasi, setKonfirmasi] = useState<{
    judul: string;
    pesan: string;
    teksSetuju: string;
    bahaya?: boolean;
  } | null>(null);
  const resolverKonfirmasi = useRef<((setuju: boolean) => void) | null>(null);
  const halamanAktif = toko.halaman.find(
    (item) => item.id === toko.idHalamanAktif,
  );

  const muatUlang = useCallback(async () => {
    if (!(await jalankanSimpan())) return;
    const awal = await muatAwalAplikasi();
    toko.setWorkspace(awal.workspace);
    toko.setDaftarWorkspace(awal.semuaWorkspace);
    toko.setHalaman(awal.halaman);
    toko.setPreferensi(awal.preferensi);
    terapkanPreferensiKeDokumen(awal.preferensi);
  }, [toko, jalankanSimpan]);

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
        setKueriPalet("");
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

  const pencarianAktif = toko.paletTerbuka || toko.tampilan === "cari";
  const indeks = useMemo(
    () => (pencarianAktif ? buatIndeksPencarian(toko.halaman) : null),
    [pencarianAktif, toko.halaman],
  );
  const hasilCari = indeks ? cariHalaman(indeks, kueri) : [];
  const hasilPalet = indeks ? cariHalaman(indeks, kueriPalet) : [];

  async function navigasi(tampilan: TampilanUtama, idHalaman?: string) {
    if (!(await jalankanSimpan())) return;
    const idBaru = tampilanButuhIdHalaman(tampilan)
      ? (idHalaman ?? toko.idHalamanAktif)
      : null;
    toko.setBilahSisiTerbukaMobile(false);
    toko.setIdHalamanAktif(idBaru);
    toko.setTampilan(tampilan);
    setBasisAktif(null);
    setRiwayat([]);
    tulisUrl(tampilan, idBaru);
    document.getElementById("konten-utama")?.scrollTo(0, 0);
    if (idBaru) {
      const saatIni = useTokoAplikasi.getState();
      saatIni.setHalaman(
        saatIni.halaman.map((item) =>
          item.id === idBaru
            ? { ...item, terakhirDibukaPada: sekarangIso() }
            : item,
        ),
      );
      const [, basis, versi] = await Promise.all([
        tandaiDibuka(idBaru),
        dapatkanBasisDataMenurutHalaman(idBaru),
        daftarCuplikan(idBaru),
      ]);
      if (useTokoAplikasi.getState().idHalamanAktif !== idBaru) return;
      setBasisAktif(basis ?? null);
      setRiwayat(versi);
    }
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
    if (!(await jalankanSimpan())) return;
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
      if (
        toko.idHalamanAktif &&
        useTokoAplikasi
          .getState()
          .halaman.some(
            (item) => item.id === toko.idHalamanAktif && item.diSampah,
          )
      ) {
        await navigasi("beranda");
      }
    }
  }

  async function jalankanAksiHalaman(aksi: AksiMenuHalaman) {
    if (!(await jalankanSimpan())) return;
    if (!halamanAktif) {
      return;
    }
    if (aksi === "favorit") {
      await perbaruiHalaman(halamanAktif.id, {
        favorit: !halamanAktif.favorit,
      });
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
        : await buatBasisData(
            halamanAktif.id,
            halamanAktif.judul || t("basis.judul"),
          );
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
    if (!(await jalankanSimpan())) return;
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

  async function gantiKonten(perubahan: {
    judul?: string;
    kontenJson: string;
  }) {
    const aktif = useTokoAplikasi
      .getState()
      .halaman.find((item) => item.id === halamanAktif?.id);
    if (!aktif || aktif.terkunci || aktif.diSampah || !(await jalankanSimpan()))
      return;
    jadwalkanSimpan(aktif.id, perubahan);
    setRevisi((n) => n + 1);
    await jalankanSimpan();
  }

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
            perbaruiHalaman(target.id, { urutan: sumber.urutan }).then(
              muatUlang,
            ),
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
          void simpanPreferensi({ bilahSisiCiut: berikutnya.bilahSisiCiut });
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
            aria-label={t("palet.judul")}
            onClick={() => {
              setKueriPalet("");
              toko.setPaletTerbuka(true);
            }}
          >
            <Ikon nama="search" />{" "}
            <span className="label-palet">{t("palet.judul")}</span>{" "}
            <kbd>Ctrl K</kbd>
          </button>
          <div className="bilah-atas-kanan">
            <TombolIkon
              ikon={apakahGelap(toko.preferensi) ? "light_mode" : "dark_mode"}
              label={t("nav.ubahTema")}
              onClick={() => void geserTema()}
            />
            <span className="status-simpan" role="status">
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
                  className="sampul-kartu"
                  data-ikon={halamanAktif.ikon}
                  style={{
                    height: 108,
                    backgroundColor: halamanAktif.sampul,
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
                    await gantiKonten({ kontenJson });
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
                  jadwalkanSimpan(halamanAktif.id, { judul });
                }}
              />
              <EditorBlok
                key={halamanAktif.id + ":" + revisi}
                kontenJson={halamanAktif.kontenJson}
                dapatDiedit={!halamanAktif.terkunci}
                gelap={apakahGelap(toko.preferensi)}
                lokal={toko.preferensi.lokal}
                placeholder={t("editor.placeholder")}
                onUbah={(kontenJson) => {
                  jadwalkanSimpan(halamanAktif.id, { kontenJson });
                }}
              />
              <p style={{ color: "var(--warna-teks-sekunder)" }}>
                {t("halaman.jumlahKata", { jumlah: jumlahKata })} ·{" "}
                {t("halaman.jumlahKarakter", { jumlah: teksHalaman.length })} ·{" "}
                {t("halaman.waktuBaca", {
                  jumlah: perkiraanMenitBaca(jumlahKata),
                })}
              </p>
              <details>
                <summary>
                  {t("halaman.tautanBalik")} ({tautanBalik.length})
                </summary>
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
              </details>
              <details>
                <summary>
                  {t("halaman.riwayat")} ({riwayat.length})
                </summary>
                <ul>
                  {riwayat.map((cuplikan) => (
                    <li key={cuplikan.id}>
                      {cuplikan.judul || t("halaman.tanpaJudul")} ·{" "}
                      {new Date(cuplikan.disimpanPada).toLocaleString(
                        toko.preferensi.lokal,
                      )}
                      <button
                        type="button"
                        className="tombol teks"
                        onClick={() =>
                          void gantiKonten({
                            judul: cuplikan.judul,
                            kontenJson: cuplikan.kontenJson,
                          })
                        }
                        disabled={halamanAktif.terkunci}
                      >
                        {t("halaman.pulihkanVersi")}
                      </button>
                    </li>
                  ))}
                </ul>
              </details>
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
                autoFocus
                aria-label={t("cari.judul")}
                onChange={(event) => setKueri(event.target.value)}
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
              <button
                type="button"
                className="tombol teks"
                onClick={() => void navigasi("halaman", basisAktif.idHalaman)}
              >
                <Ikon nama="arrow_back" />
                {halamanAktif?.judul || t("halaman.tanpaJudul")}
              </button>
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
              maxHeight: "76dvh",
              overflowY: "auto",
              padding: 16,
            }}
            onClick={(event) => event.stopPropagation()}
          >
            <input
              className="bidang"
              autoFocus
              placeholder={t("palet.placeholder")}
              value={kueriPalet}
              aria-label={t("palet.judul")}
              onKeyDown={(event) => {
                const pertama = hasilPalet[0];
                if (
                  event.key === "Enter" &&
                  pertama &&
                  !event.nativeEvent.isComposing
                ) {
                  toko.setPaletTerbuka(false);
                  void navigasi("halaman", pertama.id);
                }
              }}
              onChange={(event) => setKueriPalet(event.target.value)}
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
              {hasilPalet.map((item) => (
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
    void muatPesan(lokal).then((data) =>
      setPesan(data as Record<string, unknown>),
    );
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
