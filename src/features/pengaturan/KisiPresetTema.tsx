"use client";

import { useTranslations } from "next-intl";
import {
  DAFTAR_PRESET_TEMA,
  type IdPresetTema,
} from "@/lib/preset-tema";

const KUNCI_TERJEMAHAN: Record<IdPresetTema, "presetBawaan" | "presetKertas" | "presetArsip" | "presetArus" | "presetRona"> = {
  bawaan: "presetBawaan",
  kertas: "presetKertas",
  arsip: "presetArsip",
  arus: "presetArus",
  rona: "presetRona",
};

interface PropertiKisiPresetTema {
  aktif: IdPresetTema | null;
  onPilih: (id: IdPresetTema) => void;
}

export function KisiPresetTema({ aktif, onPilih }: PropertiKisiPresetTema) {
  const t = useTranslations("pengaturan");

  return (
    <fieldset className="kisi-preset-tema">
      <legend>{t("preset")}</legend>
      {DAFTAR_PRESET_TEMA.map((preset) => (
        <button
          key={preset.id}
          type="button"
          className={`kartu-preset-tema${aktif === preset.id ? " terpilih" : ""}`}
          aria-pressed={aktif === preset.id}
          onClick={() => onPilih(preset.id)}
        >
          <span className="gradasi-preset" style={{ background: preset.gradasi }} />
          <span className="nama-preset">{t(KUNCI_TERJEMAHAN[preset.id])}</span>
        </button>
      ))}
    </fieldset>
  );
}