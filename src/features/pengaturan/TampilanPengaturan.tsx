"use client";

import { useMemo, useRef, useState } from "react";
import { DialogKonfirmasi } from "@/components/ui/DialogKonfirmasi";
import { useTranslations } from "next-intl";
import { DAFTAR_LOKAL, type KodeLokal } from "@/i18n/lokal";
import { lulusKontrasTeks, normalkanHex } from "@/lib/warna";
import { buatCadangan, pulihkanCadangan } from "@/repositories/repositori-cadangan";
import { simpanPreferensi } from "@/repositories/repositori-preferensi";
import { buatWorkspace, gantiNamaWorkspace } from "@/repositories/repositori-workspace";
import { useTokoAplikasi } from "@/stores/toko-aplikasi";
import { KisiPresetTema } from "@/features/pengaturan/KisiPresetTema";
import { DAFTAR_PRESET_TEMA, type IdPresetTema } from "@/lib/preset-tema";
import {
  PREFERENSI_DEFAULT,
  type ModeTema,
  type PreferensiPengguna,
} from "@/types/domain";

interface PropertiPengaturan {
  onPreferensi: (preferensi: PreferensiPengguna) => void;
  onMuatUlang: () => Promise<void>;
}

export function TampilanPengaturan({ onPreferensi, onMuatUlang }: PropertiPengaturan) {
  const t = useTranslations("pengaturan");
  const tDialog = useTranslations("dialog");
  const preferensi = useTokoAplikasi((state) => state.preferensi);
  const workspace = useTokoAplikasi((state) => state.workspace);
  const [draf, setDraf] = useState(preferensi);
  const [pesan, setPesan] = useState<string | null>(null);
  const [konfirmasiPulih, setKonfirmasiPulih] = useState(false);
  const [presetAktif, setPresetAktif] = useState<IdPresetTema | null>("bawaan");
  const berkasPulih = useRef<File | null>(null);

  const latar = draf.warnaLatar ?? (draf.modeTema === "gelap" ? "#121212" : "#FFFFFF");
  const teks = draf.warnaTeks ?? (draf.modeTema === "gelap" ? "#E8EAED" : "#202124");
  const kontrasAman = lulusKontrasTeks(latar, teks);

  const namaLokal = useMemo(
    () =>
      ({
        id: "Bahasa Indonesia",
        en: "English",
        es: "Espanol",
        fr: "Francais",
        de: "Deutsch",
        "pt-BR": "Portugues (Brasil)",
        "zh-CN": "简体中文",
        ja: "日本語",
        ko: "한국어",
        ar: "العربية",
        hi: "हिन्दी",
        ru: "Русский",
      }) satisfies Record<KodeLokal, string>,
    [],
  );

  function ubah<K extends keyof PreferensiPengguna>(kunci: K, nilai: PreferensiPengguna[K]) {
    setDraf((saatIni) => ({ ...saatIni, [kunci]: nilai }));
  }

  async function terapkan() {
    const tersimpan = await simpanPreferensi(draf);
    onPreferensi(tersimpan);
    setPesan(null);
  }

  async function reset() {
    setDraf(PREFERENSI_DEFAULT);
    const tersimpan = await simpanPreferensi(PREFERENSI_DEFAULT);
    onPreferensi(tersimpan);
  }

  function unduhJson(nama: string, data: unknown) {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const tautan = document.createElement("a");
    tautan.href = url;
    tautan.download = nama;
    tautan.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="pengaturan">
      <header className="pengaturan-kepala">
        <div>
          <h1>{t("judul")}</h1>
          <p>{t("pratinjau")}</p>
        </div>
      </header>

      <div
        className="pratinjau-tema"
        style={{
          background: latar,
          color: teks,
          borderRadius: draf.radius,
        }}
      >
        <span className="label-halus">Tulis.in</span>
        <strong>{t("pratinjau")}</strong>
      </div>
      {!kontrasAman ? <p role="alert">{t("kontrasBuruk")}</p> : null}

      <section className="kartu-pengaturan">
        <h2>{t("tampilan")}</h2>
        <fieldset className="pilihan-tema">
          <legend>{t("tampilan")}</legend>
          {(["terang", "gelap", "sistem"] as ModeTema[]).map((mode) => (
            <label key={mode}>
              <input
                type="radio"
                name="modeTema"
                checked={draf.modeTema === mode}
                onChange={() => ubah("modeTema", mode)}
              />
              {mode === "terang"
                ? t("modeTerang")
                : mode === "gelap"
                  ? t("modeGelap")
                  : t("modeSistem")}
            </label>
          ))}
        </fieldset>

        <p className="label-halus">{t("keteranganPreset")}</p>
        <KisiPresetTema
          aktif={presetAktif}
          onPilih={(id) => {
            const preset = DAFTAR_PRESET_TEMA.find((item) => item.id === id);
            if (!preset) {
              return;
            }
            setPresetAktif(id);
            setDraf((saatIni) => preset.ubah(saatIni));
          }}
        />

        <div className="kisi-warna">
          {(
            [
              ["warnaBenih", draf.warnaBenih],
              ["warnaLatar", draf.warnaLatar ?? (draf.modeTema === "gelap" ? "#121212" : "#FFFFFF")],
              ["warnaBilahSisi", draf.warnaBilahSisi ?? (draf.modeTema === "gelap" ? "#1E1E1E" : "#F8F9FA")],
              ["warnaEditor", draf.warnaEditor ?? (draf.modeTema === "gelap" ? "#121212" : "#FFFFFF")],
              ["warnaTeks", draf.warnaTeks ?? (draf.modeTema === "gelap" ? "#E8EAED" : "#202124")],
            ] as const
          ).map(([kunci, nilai]) => (
            <label key={kunci} className="bidang-label">
              {t(kunci)}
              <span className="bidang-warna">
                <input
                  type="color"
                  value={normalkanHex(nilai) ?? "#FFFFFF"}
                  aria-label={t(kunci)}
                  onChange={(event) => {
                    const hex = event.target.value.toUpperCase();
                    if (kunci === "warnaBenih") {
                      ubah("warnaBenih", hex);
                      return;
                    }
                    ubah(kunci, hex);
                  }}
                />
                <input
                  className="bidang"
                  value={nilai}
                  onChange={(event) => {
                    const hex = event.target.value;
                    if (kunci === "warnaBenih") {
                      const sah = normalkanHex(hex);
                      ubah("warnaBenih", sah ?? hex);
                      return;
                    }
                    ubah(kunci, hex ? hex : null);
                  }}
                />
              </span>
            </label>
          ))}
        </div>
      </section>

      <section className="kartu-pengaturan">
        <h2>{t("bahasa")}</h2>
        <label className="bidang-label">
          {t("bahasa")}
          <select
            className="bidang"
            value={draf.lokal}
            onChange={(event) => ubah("lokal", event.target.value as KodeLokal)}
          >
            {DAFTAR_LOKAL.map((lokal) => (
              <option key={lokal} value={lokal}>
                {namaLokal[lokal]}
              </option>
            ))}
          </select>
        </label>
        <label className="bidang-label bidang-slider">
          <span className="label-slider">
            {t("ukuranFont")}
            <output>{t("nilaiSlider", { nilai: draf.ukuranFont })}</output>
          </span>
          <input
            type="range"
            min={14}
            max={20}
            value={draf.ukuranFont}
            onChange={(event) => ubah("ukuranFont", Number(event.target.value))}
          />
        </label>
        <label className="bidang-label bidang-slider">
          <span className="label-slider">
            {t("lebarEditor")}
            <output>{t("nilaiSlider", { nilai: draf.lebarEditor })}</output>
          </span>
          <input
            type="range"
            min={560}
            max={1080}
            value={draf.lebarEditor}
            onChange={(event) => ubah("lebarEditor", Number(event.target.value))}
          />
        </label>
        <label className="bidang-label">
          {t("kepadatan")}
          <select
            className="bidang"
            value={draf.kepadatan}
            onChange={(event) =>
              ubah("kepadatan", event.target.value as PreferensiPengguna["kepadatan"])
            }
          >
            <option value="nyaman">{t("nyaman")}</option>
            <option value="rapat">{t("rapat")}</option>
          </select>
        </label>
        <label className="centang-label">
          <input
            type="checkbox"
            checked={draf.kurangiGerak}
            onChange={(event) => ubah("kurangiGerak", event.target.checked)}
          />
          {t("kurangiGerak")}
        </label>
      </section>

      <div className="aksi-pengaturan">
        <button type="button" className="tombol" onClick={() => void terapkan()}>
          {t("terapkan")}
        </button>
        <button type="button" className="tombol nada" onClick={() => void reset()}>
          {t("reset")}
        </button>
        <button
          type="button"
          className="tombol teks"
          onClick={() => unduhJson("tulis-tema.json", draf)}
        >
          {t("eksporTema")}
        </button>
      </div>

      <section className="kartu-pengaturan">
        <h2>{t("namaWorkspace")}</h2>
        <input
          className="bidang"
          defaultValue={workspace?.nama ?? ""}
          onBlur={(event) => {
            if (workspace) {
              void gantiNamaWorkspace(workspace.id, event.target.value).then(onMuatUlang);
            }
          }}
        />
        <button
          type="button"
          className="tombol nada"
          onClick={() => void buatWorkspace("Workspace baru").then(onMuatUlang)}
        >
          {t("buatWorkspace")}
        </button>
      </section>

      <section className="kartu-pengaturan">
        <h2>{t("cadangan")}</h2>
        <p>{t("peringatanData")}</p>
        {pesan ? <p role="status">{pesan}</p> : null}
        <div className="aksi-pengaturan">
          <button
            type="button"
            className="tombol"
            onClick={() => void buatCadangan().then((data) => unduhJson("tulis-cadangan.json", data))}
          >
            {t("eksporCadangan")}
          </button>
          <label className="tombol nada">
            {t("imporCadangan")}
            <input
              type="file"
              accept="application/json"
              hidden
              onChange={(event) => {
                const berkas = event.target.files?.[0];
                if (!berkas) {
                  return;
                }
                berkasPulih.current = berkas;
                setKonfirmasiPulih(true);
              }}
            />
          </label>
        </div>
      </section>
      {konfirmasiPulih ? (
        <DialogKonfirmasi
          judul={t("judulKonfirmasiPulih")}
          pesan={t("konfirmasiPulih")}
          teksBatal={tDialog("batal")}
          teksSetuju={tDialog("lanjut")}
          onBatal={() => {
            berkasPulih.current = null;
            setKonfirmasiPulih(false);
          }}
          onSetuju={() => {
            const berkas = berkasPulih.current;
            berkasPulih.current = null;
            setKonfirmasiPulih(false);
            if (!berkas) {
              return;
            }
            void berkas.text().then(async (isi) => {
              await pulihkanCadangan(JSON.parse(isi) as unknown);
              await onMuatUlang();
            });
          }}
        />
      ) : null}
    </section>
  );
}
