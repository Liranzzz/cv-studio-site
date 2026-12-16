/*
  CV Studio mark, redrawn in monochrome from ~/CV/dashboard/app/icon.svg:
  a "C" that resolves into a rising check-arrow. The gradient tile is
  dropped so the mark sits as pure ink on paper; it inherits currentColor.
*/
export function LogoMark({ className = "", title }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox="5 9.5 24.5 15"
      fill="none"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <path
        d="M15.5 13.5C14.2 12 12.2 11.5 10.3 12C7.8 12.7 6.5 15.3 7 18C7.5 20.8 9.8 22.6 12.5 22.3C14.4 22.1 15.8 21 16.6 19.3L20.5 23.2L26.8 12.8"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M22.5 12.5H27.3V17.3" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
