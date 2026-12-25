import { describe, expect, it } from "vitest";
import { akanMembuatSiklus, kumpulkanKeturunan } from "@/lib/pohon-halaman";

const daftar = [
  { id: "a", idInduk: null },
  { id: "b", idInduk: "a" },
  { id: "c", idInduk: "b" },
];

describe("pohon halaman", () => {
  it("menolak pemindahan yang membuat siklus", () => {
    expect(akanMembuatSiklus("a", "c", daftar)).toBe(true);
    expect(akanMembuatSiklus("c", "a", daftar)).toBe(false);
    expect(akanMembuatSiklus("b", null, daftar)).toBe(false);
  });

  it("mengumpulkan keturunan secara rekursif", () => {
    expect(kumpulkanKeturunan("a", daftar)).toEqual(["b", "c"]);
  });
});
