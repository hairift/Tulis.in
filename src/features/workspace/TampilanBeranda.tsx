"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Ikon } from "@/components/ui/Ikon";
import { ekstrakTeksDariKonten } from "@/lib/teks-blok";
import type { Halaman, Workspace } from "@/types/domain";

interface PropertiBeranda {
  workspace: Workspace;
  halaman: Halaman[];
  lokal: string;
  onBuka: (id: string) => void;
  onBuat: () => void;
  onMuatSampel: () => void;
}

function KartuHalaman({
  halaman,
  onBuka,
}: {
  halaman: Halaman;
  onBuka: (id: string) => void;
}) {
  const t = useTranslations();
  const judul = halaman.judul || t("halaman.tanpaJudul");
  const teks = ekstrakTeksDariKonten(halaman.kontenJson);
  const cuplikan = teks.startsWith(judul + " ")
    ? teks.slice(judul.length)
    : teks;
  return (
    <button
      type="button"
      className="kartu-halaman"
      onClick={() => onBuka(halaman.id)}
    >
      <span
        className="sampul-kartu"
        data-ikon={halaman.ikon}
        style={{ backgroundColor: halaman.sampul || undefined }}
      >
        <span className="kartu-halaman-ikon">
          <Ikon nama={halaman.ikon || "description"} />
        </span>
      </span>
      <strong className="teks-potong">{judul}</strong>
      <span className="cuplikan">{cuplikan.slice(0, 220)}</span>
    </button>
  );
}

export function TampilanBeranda({
  workspace,
  halaman,
  lokal,
  onBuka,
  onBuat,
  onMuatSampel,
}: PropertiBeranda) {
  const t = useTranslations();
  const [hanyaFavorit, setHanyaFavorit] = useState(false);
  const [urutan, setUrutan] = useState("terbaru");
  const aktif = halaman.filter((item) => !item.diSampah);
  const terbaru = [...aktif]
    .sort(
      (a, b) =>
        (b.terakhirDibukaPada ?? b.diubahPada).localeCompare(
          a.terakhirDibukaPada ?? a.diubahPada,
        ) ||
        Number(Boolean(a.idInduk)) - Number(Boolean(b.idInduk)) ||
        a.urutan - b.urutan,
    )
    .slice(0, 3);
  const pembanding = new Intl.Collator(lokal, { numeric: true });
  const formatTanggal = new Intl.DateTimeFormat(lokal, { dateStyle: "medium" });
  const daftar = aktif
    .filter((item) => !hanyaFavorit || item.favorit)
    .sort((a, b) =>
      urutan === "abjad"
        ? pembanding.compare(
            a.judul || t("halaman.tanpaJudul"),
            b.judul || t("halaman.tanpaJudul"),
          )
        : b.diubahPada.localeCompare(a.diubahPada),
    );

  return (
    <section className="beranda">
      <header className="beranda-kepala">
        <div>
          <p className="label-halus">{workspace.nama}</p>
          <h1>{t("beranda.judul")}</h1>
        </div>
        <button type="button" className="tombol" onClick={onBuat}>
          <Ikon nama="add" />
          {t("beranda.buat")}
        </button>
      </header>

      {aktif.length === 0 ? (
        <div className="kosong kartu-permukaan">
          <Ikon nama="auto_stories" />
          <p>{t("beranda.kosong")}</p>
        </div>
      ) : (
        <>
          <section className="blok-beranda">
            <h2>
              <Ikon nama="history" />
              {t("beranda.lanjutkan")}
            </h2>
            <div className="kisi-kartu">
              {terbaru.map((item) => (
                <KartuHalaman key={item.id} halaman={item} onBuka={onBuka} />
              ))}
            </div>
          </section>

          <section aria-label={t("nav.halaman")}>
            <div className="filter-halaman">
              <button
                type="button"
                aria-pressed={!hanyaFavorit}
                onClick={() => setHanyaFavorit(false)}
              >
                {t("beranda.semua")}
              </button>
              <button
                type="button"
                aria-pressed={hanyaFavorit}
                onClick={() => setHanyaFavorit(true)}
              >
                {t("beranda.favorit")}
              </button>
              <label className="urut-halaman">
                <Ikon nama="sort" />
                <select
                  aria-label={t("beranda.urutkan")}
                  value={urutan}
                  onChange={(event) => setUrutan(event.target.value)}
                >
                  <option value="terbaru">{t("nav.terbaru")}</option>
                  <option value="abjad">{t("beranda.abjad")}</option>
                </select>
              </label>
            </div>
            {daftar.length === 0 ? (
              <p className="kosong">{t("beranda.tanpaFavorit")}</p>
            ) : null}
            <ul className="daftar-halaman-beranda">
              {daftar.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className="baris-halaman"
                    onClick={() => onBuka(item.id)}
                  >
                    <Ikon nama={item.ikon || "description"} />
                    <span className="teks-potong">
                      {item.judul || t("halaman.tanpaJudul")}
                    </span>
                    {item.favorit ? (
                      <Ikon nama="star" label={t("halaman.favorit")} />
                    ) : null}
                    {item.terkunci ? (
                      <Ikon nama="lock" label={t("halaman.terkunci")} />
                    ) : null}
                    <time dateTime={item.diubahPada}>
                      {formatTanggal.format(new Date(item.diubahPada))}
                    </time>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
      <button
        className="tombol teks muat-sampel"
        type="button"
        onClick={onMuatSampel}
      >
        <Ikon nama="restart_alt" />
        {t("beranda.muatSampel")}
      </button>
    </section>
  );
}
