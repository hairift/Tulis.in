import { useCallback, useEffect, useRef, useState } from "react";
import { dapatkanBasisData } from "@/repositories/basis-data";
import {
  daftarCuplikan,
  perbaruiHalaman,
  simpanCuplikan,
} from "@/repositories/repositori-halaman";
import { useTokoAplikasi } from "@/stores/toko-aplikasi";
import type { CuplikanHalaman, Halaman } from "@/types/domain";
import { sekarangIso } from "@/lib/id";

type Suntingan = Partial<Pick<Halaman, "judul" | "kontenJson">>;

export function useSimpanHalaman() {
  const [riwayat, setRiwayat] = useState<CuplikanHalaman[]>([]);
  const antrean = useRef(new Map<string, Suntingan>());
  const berjalan = useRef<Promise<boolean> | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const jalankanSimpan = useCallback(async function simpan(): Promise<boolean> {
    window.clearTimeout(timer.current);
    if (berjalan.current) {
      if (!(await berjalan.current)) return false;
      return simpan();
    }
    if (!antrean.current.size) return true;
    const toko = useTokoAplikasi.getState();
    const db = dapatkanBasisData();
    const tulis = async () => {
      for (const [id, perubahan] of antrean.current) {
        await db.transaction("rw", db.halaman, db.cuplikan, async () => {
          await perbaruiHalaman(id, perubahan);
          const halaman = await db.halaman.get(id);
          if (halaman) await simpanCuplikan(halaman);
        });
        if (antrean.current.get(id) === perubahan) antrean.current.delete(id);
        const versi = await daftarCuplikan(id);
        if (useTokoAplikasi.getState().idHalamanAktif === id) setRiwayat(versi);
      }
      return true;
    };
    berjalan.current = tulis().catch(() => false);
    const sukses = await berjalan.current;
    berjalan.current = null;
    toko.setStatusSimpan(
      !sukses ? "gagal" : antrean.current.size ? "menyimpan" : "tersimpan",
    );
    return sukses;
  }, []);

  function jadwalkanSimpan(id: string, perubahan: Suntingan) {
    const toko = useTokoAplikasi.getState();
    toko.setHalaman(
      toko.halaman.map((item) =>
        item.id === id
          ? { ...item, ...perubahan, diubahPada: sekarangIso() }
          : item,
      ),
    );
    toko.setStatusSimpan("menyimpan");
    antrean.current.set(id, { ...antrean.current.get(id), ...perubahan });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => void jalankanSimpan(), 400);
  }

  useEffect(() => {
    const simpan = () => void jalankanSimpan();
    const pindahTab = () => {
      if (document.hidden) simpan();
    };
    window.addEventListener("pagehide", simpan);
    document.addEventListener("visibilitychange", pindahTab);
    return () => {
      window.removeEventListener("pagehide", simpan);
      document.removeEventListener("visibilitychange", pindahTab);
    };
  }, [jalankanSimpan]);

  return { riwayat, setRiwayat, jadwalkanSimpan, jalankanSimpan };
}
