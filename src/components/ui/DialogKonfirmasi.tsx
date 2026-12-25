"use client";

interface PropertiDialogKonfirmasi {
  judul: string;
  pesan: string;
  teksBatal: string;
  teksSetuju: string;
  bahaya?: boolean;
  onBatal: () => void;
  onSetuju: () => void;
}

export function DialogKonfirmasi({
  judul,
  pesan,
  teksBatal,
  teksSetuju,
  bahaya = false,
  onBatal,
  onSetuju,
}: PropertiDialogKonfirmasi) {
  return (
    <div className="tirai" onClick={onBatal}>
      <div
        className="dialog dialog-konfirmasi"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="dialog-konfirmasi-judul"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="dialog-konfirmasi-judul">{judul}</h2>
        <p>{pesan}</p>
        <div className="aksi-pengaturan">
          <button type="button" className="tombol nada" onClick={onBatal}>
            {teksBatal}
          </button>
          <button
            type="button"
            className={bahaya ? "tombol bahaya" : "tombol nada"}
            onClick={onSetuju}
          >
            {teksSetuju}
          </button>
        </div>
      </div>
    </div>
  );
}