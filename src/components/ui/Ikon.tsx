interface PropertiIkon {
  nama: string;
  label?: string;
}

export function Ikon({ nama, label }: PropertiIkon) {
  return (
    <span
      className="material-symbols-rounded"
      aria-hidden={label ? undefined : true}
      aria-label={label}
    >
      {nama}
    </span>
  );
}
