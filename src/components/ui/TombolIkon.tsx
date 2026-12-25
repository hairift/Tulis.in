import { Ikon } from "@/components/ui/Ikon";

interface PropertiTombolIkon {
  ikon: string;
  label: string;
  onClick: () => void;
  ditekan?: boolean;
}

export function TombolIkon({
  ikon,
  label,
  onClick,
  ditekan,
}: PropertiTombolIkon) {
  return (
    <button
      type="button"
      className="tombol-ikon"
      aria-label={label}
      aria-pressed={ditekan}
      onClick={onClick}
    >
      <Ikon nama={ikon} />
    </button>
  );
}
