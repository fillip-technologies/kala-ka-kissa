/**
 * Small line icon per discipline (stroke = currentColor).
 */
const PATHS = {
  visual: (
    <>
      <path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.6-1 1.2-1.8-.5-1 .3-2.2 1.4-2.2H17a4 4 0 0 0 4-4c0-5.5-4-10-9-10Z" />
      <circle cx="7.5" cy="11" r="1.2" />
      <circle cx="10.5" cy="7" r="1.2" />
      <circle cx="15" cy="7.5" r="1.2" />
    </>
  ),
  music: (
    <>
      <path d="M9 18V5.5l11-2V16" />
      <circle cx="6.5" cy="18" r="2.5" />
      <circle cx="17.5" cy="16" r="2.5" />
    </>
  ),
  dance: (
    <>
      <circle cx="12" cy="4.5" r="1.8" />
      <path d="M12 7v6l-4 7M12 13l4 7M6.5 9.5 12 8l5.5 2.5" />
    </>
  ),
  theatre: (
    <>
      <path d="M5 4h14v7a7 7 0 0 1-14 0V4Z" />
      <path d="M8.5 9h2M13.5 9h2M9 13.5c1.6 1.4 4.4 1.4 6 0" />
    </>
  ),
  film: (
    <>
      <rect x="3" y="6" width="13" height="12" rx="2.5" />
      <path d="m16 10.5 5-3v9l-5-3" />
    </>
  ),
  writing: (
    <>
      <path d="M4 20l4.2-1L19.5 7.7a2.1 2.1 0 0 0-3-3L5.2 15.8 4 20Z" />
      <path d="M14.5 6.5l3 3" />
    </>
  ),
  craft: (
    <>
      <path d="M8 3.5h8" />
      <path d="M9.5 3.5c0 3-4.5 5-4.5 10a7 7 0 0 0 14 0c0-5-4.5-7-4.5-10" />
      <path d="M6 13h12" />
    </>
  ),
}

export default function DisciplineIcon({ discipline, size = 22 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[discipline] ?? PATHS.visual}
    </svg>
  )
}
