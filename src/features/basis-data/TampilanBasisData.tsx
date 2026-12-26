"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { buatId, sekarangIso } from "@/lib/id";
import { evaluasiRumus } from "@/lib/rumus";
import { simpanBasisData } from "@/repositories/repositori-basis-data";
import type {
  BarisBasisData,
  BasisData,
  JenisTampilanBasisData,
} from "@/types/domain";

interface PropertiTampilanBasisData {
  basis: BasisData;
  onUbah: (basis: BasisData) => void;
}

const TAMPILAN: JenisTampilanBasisData[] = [
  "tabel",
  "papan",
  "daftar",
  "galeri",
  "kalender",
];

function nilaiTeks(nilai: BarisBasisData["nilai"][string] | undefined): string {
  if (nilai === null || nilai === undefined) {
    return "";
  }
  if (Array.isArray(nilai)) {
    return nilai.join(", ");
  }
  return String(nilai);
}

function KalenderBasisData({
  baris,
  propertiNama,
  propertiTanggal,
  tanpaTanggal,
}: {
  baris: BarisBasisData[];
  propertiNama?: string;
  propertiTanggal?: string;
  tanpaTanggal: string;
}) {
  const sekarang = new Date();
  const tahun = sekarang.getFullYear();
  const bulan = sekarang.getMonth();
  const awal = new Date(tahun, bulan, 1);
  const jumlahHari = new Date(tahun, bulan + 1, 0).getDate();
  const offset = (awal.getDay() + 6) % 7;
  const sel = Array.from({ length: offset + jumlahHari }, (_, indeks) =>
    indeks < offset ? null : indeks - offset + 1,
  );

  return (
    <div style={{ marginTop: 16 }}>
      <div
        className="kalender-kisi"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
          gap: 8,
        }}
      >
        {sel.map((hari, indeks) => {
          const tanggal =
            hari === null
              ? ""
              : `${tahun}-${String(bulan + 1).padStart(2, "0")}-${String(hari).padStart(2, "0")}`;
          const isi = baris.filter(
            (item) =>
              propertiTanggal &&
              nilaiTeks(item.nilai[propertiTanggal]) === tanggal,
          );
          return (
            <div
              key={`${tanggal}-${indeks}`}
              style={{
                minHeight: 88,
                border: "1px solid var(--warna-garis-varian)",
                borderRadius: "var(--radius)",
                padding: 8,
                background: hari ? "var(--warna-latar)" : "transparent",
              }}
            >
              {hari ? <strong>{hari}</strong> : null}
              {isi.map((item) => (
                <p key={item.id} style={{ margin: "4px 0 0", fontSize: 13 }}>
                  {propertiNama ? nilaiTeks(item.nilai[propertiNama]) : item.id}
                </p>
              ))}
            </div>
          );
        })}
      </div>
      <ul>
        {baris
          .filter(
            (item) =>
              !propertiTanggal || !nilaiTeks(item.nilai[propertiTanggal]),
          )
          .map((item) => (
            <li key={item.id}>
              {tanpaTanggal}:{" "}
              {propertiNama ? nilaiTeks(item.nilai[propertiNama]) : item.id}
            </li>
          ))}
      </ul>
    </div>
  );
}

export function TampilanBasisData({
  basis,
  onUbah,
}: PropertiTampilanBasisData) {
  const t = useTranslations("basis");
  const [kueri, setKueri] = useState("");
  const propertiNama = basis.properti[0];
  const propertiStatus = basis.properti.find((item) => item.jenis === "status");
  const propertiTanggal = basis.properti.find(
    (item) => item.jenis === "tanggal",
  );

  const barisTersaring = useMemo(() => {
    const q = kueri.trim().toLowerCase();
    if (!q) {
      return basis.baris;
    }
    return basis.baris.filter((baris) =>
      Object.values(baris.nilai).some((nilai) =>
        nilaiTeks(nilai).toLowerCase().includes(q),
      ),
    );
  }, [basis.baris, kueri]);

  async function simpan(berikutnya: BasisData) {
    onUbah(berikutnya);
    await simpanBasisData(berikutnya);
  }

  async function tambahBaris() {
    const waktu = sekarangIso();
    const baris: BarisBasisData = {
      id: buatId(),
      nilai: propertiStatus
        ? { [propertiStatus.id]: propertiStatus.opsi[0]?.nama ?? "" }
        : {},
      dibuatPada: waktu,
      diubahPada: waktu,
    };
    setKueri("");
    await simpan({
      ...basis,
      tampilanAktif: basis.tampilanAktif === "papan" ? "papan" : "tabel",
      baris: [...basis.baris, baris],
    });
  }

  async function ubahNilai(
    idBaris: string,
    idProperti: string,
    nilai: string | boolean,
  ) {
    const baris = basis.baris.map((item) =>
      item.id === idBaris
        ? {
            ...item,
            nilai: { ...item.nilai, [idProperti]: nilai },
            diubahPada: sekarangIso(),
          }
        : item,
    );
    await simpan({ ...basis, baris });
  }

  function unduhCsv() {
    const header = basis.properti.map((item) => item.nama).join(",");
    const isi = basis.baris
      .map((baris) =>
        basis.properti
          .map(
            (properti) =>
              `"${nilaiTeks(baris.nilai[properti.id]).replaceAll('"', '""')}"`,
          )
          .join(","),
      )
      .join("\n");
    const blob = new Blob([`${header}\n${isi}`], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const tautan = document.createElement("a");
    tautan.href = url;
    tautan.download = `${basis.judul || "basis-data"}.csv`;
    tautan.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section>
      <div
        style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}
      >
        {TAMPILAN.map((tampilan) => (
          <button
            key={tampilan}
            type="button"
            className={
              basis.tampilanAktif === tampilan ? "tombol" : "tombol nada"
            }
            onClick={() => void simpan({ ...basis, tampilanAktif: tampilan })}
          >
            {t(tampilan)}
          </button>
        ))}
        <button
          type="button"
          className="tombol teks"
          onClick={() => void tambahBaris()}
        >
          {t("tambahBaris")}
        </button>
        <button type="button" className="tombol teks" onClick={unduhCsv}>
          {t("eksporCsv")}
        </button>
      </div>
      <label>
        {t("cari")}
        <input
          className="bidang"
          value={kueri}
          onChange={(event) => setKueri(event.target.value)}
        />
      </label>
      {barisTersaring.length === 0 ? (
        <p className="kosong">{t("kosong")}</p>
      ) : null}

      {basis.tampilanAktif === "tabel" ? (
        <div style={{ overflowX: "auto", marginTop: 16 }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {basis.properti.map((properti) => (
                  <th
                    key={properti.id}
                    style={{
                      textAlign: "start",
                      borderBottom: "1px solid var(--warna-garis)",
                      padding: 8,
                    }}
                  >
                    {properti.nama}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {barisTersaring.map((baris) => (
                <tr key={baris.id}>
                  {basis.properti.map((properti) => (
                    <td
                      key={properti.id}
                      style={{
                        borderBottom: "1px solid var(--warna-garis-varian)",
                        padding: 8,
                      }}
                    >
                      {properti.jenis === "centang" ? (
                        <input
                          type="checkbox"
                          checked={Boolean(baris.nilai[properti.id])}
                          onChange={(event) =>
                            void ubahNilai(
                              baris.id,
                              properti.id,
                              event.target.checked,
                            )
                          }
                          aria-label={properti.nama}
                        />
                      ) : properti.jenis === "status" ||
                        properti.jenis === "pilih" ? (
                        <select
                          className="bidang"
                          value={nilaiTeks(baris.nilai[properti.id])}
                          onChange={(event) =>
                            void ubahNilai(
                              baris.id,
                              properti.id,
                              event.target.value,
                            )
                          }
                          aria-label={properti.nama}
                        >
                          <option value=""></option>
                          {properti.opsi.map((opsi) => (
                            <option key={opsi.id} value={opsi.nama}>
                              {opsi.nama}
                            </option>
                          ))}
                        </select>
                      ) : properti.jenis === "rumus" ? (
                        <span>
                          {(() => {
                            try {
                              return String(
                                evaluasiRumus(properti.rumus ?? "", (nama) => {
                                  const sumber = basis.properti.find(
                                    (item) => item.nama === nama,
                                  );
                                  const nilai = sumber
                                    ? (baris.nilai[sumber.id] ?? null)
                                    : null;
                                  return Array.isArray(nilai)
                                    ? nilai.join(", ")
                                    : nilai;
                                }) ?? "",
                              );
                            } catch {
                              return t("rumusGalat");
                            }
                          })()}
                        </span>
                      ) : (
                        <input
                          className="bidang"
                          type={properti.jenis === "tanggal" ? "date" : "text"}
                          value={nilaiTeks(baris.nilai[properti.id])}
                          onChange={(event) =>
                            void ubahNilai(
                              baris.id,
                              properti.id,
                              event.target.value,
                            )
                          }
                          aria-label={properti.nama}
                        />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {basis.tampilanAktif === "papan" && propertiStatus ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: 12,
            marginTop: 16,
          }}
        >
          {propertiStatus.opsi.map((opsi) => (
            <section
              key={opsi.id}
              style={{
                background: "var(--warna-permukaan)",
                borderRadius: "var(--radius)",
                padding: 12,
              }}
            >
              <h3 style={{ marginTop: 0 }}>{opsi.nama}</h3>
              {barisTersaring
                .filter((baris) => {
                  const status = nilaiTeks(baris.nilai[propertiStatus.id]);
                  return (
                    (propertiStatus.opsi.find((item) => item.nama === status) ??
                      propertiStatus.opsi[0]) === opsi
                  );
                })
                .map((baris) => (
                  <article
                    key={baris.id}
                    style={{
                      background: "var(--warna-latar)",
                      border: "1px solid var(--warna-garis-varian)",
                      borderRadius: "var(--radius)",
                      padding: 8,
                      marginBottom: 8,
                    }}
                  >
                    {propertiNama && (
                      <input
                        className="bidang"
                        aria-label={propertiNama.nama}
                        placeholder={propertiNama.nama}
                        value={nilaiTeks(baris.nilai[propertiNama.id])}
                        onChange={(event) =>
                          void ubahNilai(
                            baris.id,
                            propertiNama.id,
                            event.target.value,
                          )
                        }
                      />
                    )}
                    <select
                      style={{ marginTop: 8 }}
                      className="bidang"
                      aria-label={propertiStatus.nama}
                      value={opsi.nama}
                      onChange={(event) =>
                        void ubahNilai(
                          baris.id,
                          propertiStatus.id,
                          event.target.value,
                        )
                      }
                    >
                      {propertiStatus.opsi.map((pilihan) => (
                        <option key={pilihan.id} value={pilihan.nama}>
                          {pilihan.nama}
                        </option>
                      ))}
                    </select>
                  </article>
                ))}
            </section>
          ))}
        </div>
      ) : null}

      {basis.tampilanAktif === "daftar" || basis.tampilanAktif === "galeri" ? (
        <ul
          style={{
            listStyle: "none",
            padding: 0,
            display: "grid",
            gridTemplateColumns:
              basis.tampilanAktif === "galeri"
                ? "repeat(auto-fit, minmax(180px, 1fr))"
                : "1fr",
            gap: 12,
            marginTop: 16,
          }}
        >
          {barisTersaring.map((baris) => (
            <li
              key={baris.id}
              style={{
                border: "1px solid var(--warna-garis-varian)",
                borderRadius: "var(--radius)",
                padding: 12,
              }}
            >
              {propertiNama
                ? nilaiTeks(baris.nilai[propertiNama.id]) || t("judul")
                : baris.id}
            </li>
          ))}
        </ul>
      ) : null}

      {basis.tampilanAktif === "kalender" ? (
        <KalenderBasisData
          baris={barisTersaring}
          propertiNama={propertiNama?.id}
          propertiTanggal={propertiTanggal?.id}
          tanpaTanggal={t("tanpaTanggal")}
        />
      ) : null}
    </section>
  );
}
