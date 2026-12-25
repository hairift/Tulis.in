"use client";

import { useTranslations } from "next-intl";
import { Ikon } from "@/components/ui/Ikon";
import type { Halaman } from "@/types/domain";

interface PropertiSampah {
  halaman: Halaman[];
  onPulihkan: (id: string) => void;
  onHapus: (id: string) => void;
}

export function TampilanSampah({ halaman, onPulihkan, onHapus }: PropertiSampah) {
  const t = useTranslations();
  const isi = halaman.filter((item) => item.diSampah);

  return (
    <section className="halaman-alat">
      <header className="pengaturan-kepala">
        <div>
          <h1>{t("sampah.judul")}</h1>
          <p>{t("sampah.keterangan")}</p>
        </div>
      </header>

      {isi.length === 0 ? (
        <div className="kosong kartu-permukaan">
          <Ikon nama="delete" />
          <p>{t("sampah.kosong")}</p>
        </div>
      ) : (
        <ul className="daftar-sampah">
          {isi.map((item) => (
            <li key={item.id} className="baris-sampah">
              <span className="kartu-halaman-ikon">
                <Ikon nama={item.ikon || "description"} />
              </span>
              <div className="baris-sampah-isi">
                <strong>{item.judul || t("halaman.tanpaJudul")}</strong>
                <span>{t("sampah.dihapus")}</span>
              </div>
              <div className="baris-sampah-aksi">
                <button
                  type="button"
                  className="tombol nada"
                  onClick={() => onPulihkan(item.id)}
                >
                  {t("sampah.pulihkan")}
                </button>
                <button
                  type="button"
                  className="tombol bahaya"
                  onClick={() => onHapus(item.id)}
                >
                  {t("sampah.hapus")}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
