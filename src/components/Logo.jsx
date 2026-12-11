// Логотип клуба: три столбика цветов ICPC + «скобки» кода. Чистый SVG.
export default function Logo({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect x="0.5" y="0.5" width="39" height="39" fill="none" stroke="#2c3644" />
      <path d="M6 4H4v32h2M34 4h2v32h-2" fill="none" stroke="#c8ff2e" strokeWidth="1.5" />
      <rect x="10" y="22" width="5" height="10" fill="#ffc72c" />
      <rect x="17.5" y="15" width="5" height="17" fill="#e8413c" />
      <rect x="25" y="8" width="5" height="24" fill="#2f8fe0" />
    </svg>
  );
}
