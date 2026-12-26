interface PropertiLogoMark {
  ukuran?: number;
}

export function LogoMark({ ukuran = 28 }: PropertiLogoMark) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      width={ukuran}
      height={ukuran}
      fill="none"
      aria-hidden="true"
    >
      <path
        fill="#205BD8"
        d="M10 2h22l12 12v28a4 4 0 0 1-4 4H10a6 6 0 0 1-6-6V8a6 6 0 0 1 6-6Z"
      />
      <path fill="#123A99" d="M10 2v44a6 6 0 0 1-6-6V8a6 6 0 0 1 6-6Z" />
      <path fill="#AACFFF" d="M32 2v8a4 4 0 0 0 4 4h8Z" />
      <path fill="#FFF" d="M16 14h20v5h-7v16l-6 3V19h-7Z" />
    </svg>
  );
}
