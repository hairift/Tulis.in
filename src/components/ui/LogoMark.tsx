interface PropertiLogoMark {
  ukuran?: number;
}

export function LogoMark({ ukuran = 28 }: PropertiLogoMark) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      width={ukuran}
      height={ukuran}
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="6"
        y="3.5"
        width="20"
        height="25"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path d="M10.2 3.5v25" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M13.4 11.2h8.4M17.6 11.2v10.2"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}
