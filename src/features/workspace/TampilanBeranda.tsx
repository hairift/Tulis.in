"use client";

import { useTranslations } from "next-intl";
import { Ikon } from "@/components/ui/Ikon";
import type { Halaman, Workspace } from "@/types/domain";

interface PropertiBeranda {
  workspace: Workspace;
  halaman: Halaman[];
  lokal: string;
  onBuka: (id: string) => void;
  onBuat: () => void;
  onMuatSampel: () => void;
}

function formatWaktu(iso: string | null, lokal: string): string {
  if (!iso) {
    return "";
  }
  return new Intl.DateTimeFormat(lokal, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

function KartuHalaman({
  halaman,
  lokal,
  onBuka,
}: {
  halaman: Halaman;
  lokal: string;
  onBuka: (id: string) => void;
}) {
  const t = useTranslations();
  return (
    <button type="button" className="kartu-halaman" onClick={() => onBuka(halaman.id)}>
      <span className="kartu-halaman-ikon">
        <Ikon nama={halaman.ikon || "description"} />
      </span>
      <span className="kartu-halaman-isi">
        <strong>{halaman.judul || t("halaman.tanpaJudul")}</strong>
        <span>{formatWaktu(halaman.terakhirDibukaPada ?? halaman.diubahPada, lokal)}</span>
      </span>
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
  const aktif = halaman.filter((item) => !item.diSampah);
  const terbaru = [...aktif]
    .sort((a, b) =>
      (b.terakhirDibukaPada ?? b.diubahPada).localeCompare(
        a.terakhirDibukaPada ?? a.diubahPada,
      ),
    )
    .slice(0, 4);
  const favorit = aktif.filter((item) => item.favorit);

  return (
    <section className="beranda">
      <header className="beranda-kepala">
        <div>
          <p className="label-halus">{workspace.nama}</p>
          <h1>{t("beranda.judul")}</h1>
          <p>{t("beranda.sambutan")}</p>
        </div>
        <button type="button" className="tombol" onClick={onBuat}>
          <Ikon nama="note_add" />
          {t("beranda.buat")}
        </button>
      </header>

      {aktif.length === 0 ? (
        <div className="kosong kartu-permukaan">
          <p>{t("beranda.kosong")}</p>
          <button type="button" className="tombol" onClick={onBuat}>
            {t("beranda.buat")}
          </button>
        </div>
      ) : (
        <>
          <p className="catatan-sampel">{t("beranda.sampel")}</p>

          <section className="blok-beranda">
            <h2>{t("beranda.lanjutkan")}</h2>
            <div className="kisi-kartu">
              {terbaru.map((item) => (
                <KartuHalaman
                  key={item.id}
                  halaman={item}
                  lokal={lokal}
                  onBuka={onBuka}
                />
              ))}
            </div>
          </section>

          {favorit.length > 0 ? (
            <section className="blok-beranda">
              <h2>{t("beranda.favorit")}</h2>
              <div className="kisi-kartu">
                {favorit.map((item) => (
                  <KartuHalaman
                    key={item.id}
                    halaman={item}
                    lokal={lokal}
                    onBuka={onBuka}
                  />
                ))}
              </div>
            </section>
          ) : null}

          <section className="blok-beranda">
            <h2>{t("beranda.semua")}</h2>
            <ul className="daftar-halaman-beranda">
              {aktif.map((item) => (
                <li key={item.id}>
                  <button type="button" className="baris-halaman" onClick={() => onBuka(item.id)}>
                    <Ikon nama={item.ikon || "description"} />
                    <span>{item.judul || t("halaman.tanpaJudul")}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <button type="button" className="tombol nada" onClick={onMuatSampel}>
            {t("beranda.muatSampel")}
          </button>
        </>
      )}
    </section>
  );
}
