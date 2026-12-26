"use client";

import { normalkanHex } from "@/lib/warna";
import { useState } from "react";
import { useTranslations } from "next-intl";

const WARNA_SAMPUL = [
  "#E8F0FE",
  "#F1F3F4",
  "#E6F4EA",
  "#FEF7E0",
  "#FCE8E6",
  "#F3E8FD",
] as const;
const SAMPUL_AWAL = WARNA_SAMPUL[0];

interface PropertiDialogSampul {
  nilaiAwal: string;
  onTutup: () => void;
  onSimpan: (sampul: string) => void;
}

export function DialogSampul({
  nilaiAwal,
  onTutup,
  onSimpan,
}: PropertiDialogSampul) {
  const t = useTranslations("halaman");
  const [nilai, setNilai] = useState(nilaiAwal || SAMPUL_AWAL);

  return (
    <div className="tirai" onClick={onTutup}>
      <div
        className="dialog dialog-sampul"
        role="dialog"
        aria-modal="true"
        aria-labelledby="judul-dialog-sampul"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="judul-dialog-sampul">{t("sampul")}</h2>
        <p>{t("sampulKeterangan")}</p>
        <div
          className="pratinjau-sampul"
          style={{
            backgroundColor: normalkanHex(nilai) || "var(--warna-permukaan)",
          }}
        />
        <div className="pilihan-sampul">
          {WARNA_SAMPUL.map((warna) => (
            <button
              key={warna}
              type="button"
              className="swatch-sampul"
              style={{ background: warna }}
              aria-label={warna}
              aria-pressed={nilai === warna}
              onClick={() => setNilai(warna)}
            />
          ))}
        </div>
        <label className="bidang-label">
          {t("sampulWarna")}
          <input
            className="bidang"
            value={nilai}
            onChange={(event) => setNilai(event.target.value)}
          />
        </label>
        <div className="aksi-pengaturan">
          <button
            type="button"
            className="tombol"
            disabled={!normalkanHex(nilai)}
            onClick={() => onSimpan(nilai.trim())}
          >
            {t("sampulSimpan")}
          </button>
          <button
            type="button"
            className="tombol nada"
            onClick={() => onSimpan("")}
          >
            {t("sampulHapus")}
          </button>
          <button type="button" className="tombol teks" onClick={onTutup}>
            {t("sampulBatal")}
          </button>
        </div>
      </div>
    </div>
  );
}
