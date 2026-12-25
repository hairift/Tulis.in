export type NilaiRumus = string | number | boolean | null;

interface KonteksRumus {
  ambilProperti: (nama: string) => NilaiRumus;
}

class ParserRumus {
  private indeks = 0;

  constructor(
    private readonly sumber: string,
    private readonly konteks: KonteksRumus,
  ) {}

  parse(): NilaiRumus {
    const nilai = this.ekspresi();
    this.lewatiSpasi();
    if (this.indeks < this.sumber.length) {
      throw new Error("Rumus tidak valid.");
    }
    return nilai;
  }

  private ekspresi(): NilaiRumus {
    let kiri = this.suku();
    while (true) {
      this.lewatiSpasi();
      const op = this.sumber[this.indeks];
      if (op !== "+" && op !== "-") {
        return kiri;
      }
      this.indeks += 1;
      const kanan = this.suku();
      const a = this.angka(kiri);
      const b = this.angka(kanan);
      kiri = op === "+" ? a + b : a - b;
    }
  }

  private suku(): NilaiRumus {
    let kiri = this.faktor();
    while (true) {
      this.lewatiSpasi();
      const op = this.sumber[this.indeks];
      if (op !== "*" && op !== "/") {
        return kiri;
      }
      this.indeks += 1;
      const kanan = this.faktor();
      const a = this.angka(kiri);
      const b = this.angka(kanan);
      if (op === "/" && b === 0) {
        throw new Error("Pembagian dengan nol.");
      }
      kiri = op === "*" ? a * b : a / b;
    }
  }

  private faktor(): NilaiRumus {
    this.lewatiSpasi();
    const karakter = this.sumber[this.indeks];
    if (karakter === "(") {
      this.indeks += 1;
      const nilai = this.ekspresi();
      this.lewatiSpasi();
      if (this.sumber[this.indeks] !== ")") {
        throw new Error("Tanda kurung tidak ditutup.");
      }
      this.indeks += 1;
      return nilai;
    }
    if (karakter === '"' || karakter === "'") {
      return this.teks();
    }
    if (this.sumber.startsWith("prop", this.indeks)) {
      return this.properti();
    }
    return this.bilangan();
  }

  private properti(): NilaiRumus {
    this.indeks += 4;
    this.lewatiSpasi();
    if (this.sumber[this.indeks] !== "(") {
      throw new Error("prop harus memakai tanda kurung.");
    }
    this.indeks += 1;
    this.lewatiSpasi();
    const nama = this.teks();
    this.lewatiSpasi();
    if (this.sumber[this.indeks] !== ")") {
      throw new Error("prop tidak ditutup.");
    }
    this.indeks += 1;
    return this.konteks.ambilProperti(String(nama));
  }

  private teks(): string {
    const kutip = this.sumber[this.indeks];
    if (kutip !== '"' && kutip !== "'") {
      throw new Error("Teks rumus harus memakai tanda kutip.");
    }
    this.indeks += 1;
    let hasil = "";
    while (this.indeks < this.sumber.length && this.sumber[this.indeks] !== kutip) {
      hasil += this.sumber[this.indeks];
      this.indeks += 1;
    }
    if (this.sumber[this.indeks] !== kutip) {
      throw new Error("Teks rumus tidak ditutup.");
    }
    this.indeks += 1;
    return hasil;
  }

  private bilangan(): number {
    this.lewatiSpasi();
    const awal = this.indeks;
    if (this.sumber[this.indeks] === "-") {
      this.indeks += 1;
    }
    while (/[0-9.]/.test(this.sumber[this.indeks] ?? "")) {
      this.indeks += 1;
    }
    const potongan = this.sumber.slice(awal, this.indeks);
    const nilai = Number(potongan);
    if (!potongan || Number.isNaN(nilai)) {
      throw new Error("Rumus tidak valid.");
    }
    return nilai;
  }

  private angka(nilai: NilaiRumus): number {
    if (typeof nilai === "number") {
      return nilai;
    }
    if (typeof nilai === "string" && nilai.trim() !== "" && !Number.isNaN(Number(nilai))) {
      return Number(nilai);
    }
    if (typeof nilai === "boolean") {
      return nilai ? 1 : 0;
    }
    return 0;
  }

  private lewatiSpasi(): void {
    while (this.sumber[this.indeks] === " ") {
      this.indeks += 1;
    }
  }
}

export function evaluasiRumus(
  rumus: string,
  ambilProperti: (nama: string) => NilaiRumus,
): NilaiRumus {
  if (!rumus.trim()) {
    return null;
  }
  return new ParserRumus(rumus, { ambilProperti }).parse();
}
