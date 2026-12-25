"use client";

import { useEffect, useMemo } from "react";
import { BlockNoteView } from "@blocknote/mantine";
import { useCreateBlockNote } from "@blocknote/react";
import { MantineProvider } from "@mantine/core";
import {
  en,
  es,
  fr,
  de,
  pt,
  zh,
  ja,
  ko,
  ar,
  ru,
  type Dictionary,
} from "@blocknote/core/locales";
import type { KodeLokal } from "@/i18n/lokal";
import "@mantine/core/styles.css";
import "@blocknote/mantine/style.css";

interface PropertiEditorBlok {
  kontenJson: string;
  dapatDiedit: boolean;
  gelap: boolean;
  lokal: KodeLokal;
  placeholder: string;
  onUbah: (kontenJson: string) => void;
}

function kamusEditor(lokal: KodeLokal): Dictionary {
  switch (lokal) {
    case "es":
      return es;
    case "fr":
      return fr;
    case "de":
      return de;
    case "pt-BR":
      return pt;
    case "zh-CN":
      return zh;
    case "ja":
      return ja;
    case "ko":
      return ko;
    case "ar":
      return ar;
    case "ru":
      return ru;
    default:
      return en;
  }
}

function bacaKontenAwal(kontenJson: string) {
  try {
    const parsed: unknown = JSON.parse(kontenJson);
    return Array.isArray(parsed) ? parsed : undefined;
  } catch {
    return undefined;
  }
}

export function EditorBlok({
  kontenJson,
  dapatDiedit,
  gelap,
  lokal,
  placeholder,
  onUbah,
}: PropertiEditorBlok) {
  const kontenAwal = useMemo(() => bacaKontenAwal(kontenJson), [kontenJson]);
  const kamus = kamusEditor(lokal);
  const editor = useCreateBlockNote({
    dictionary: {
      ...kamus,
      placeholders: {
        ...kamus.placeholders,
        default: placeholder,
      },
    },
    initialContent: kontenAwal,
  });

  useEffect(() => {
    return editor.onChange(() => {
      onUbah(JSON.stringify(editor.document));
    });
  }, [editor, onUbah]);

  return (
    <MantineProvider forceColorScheme={gelap ? "dark" : "light"}>
      <BlockNoteView
        editor={editor}
        editable={dapatDiedit}
        theme={gelap ? "dark" : "light"}
      />
    </MantineProvider>
  );
}
