export default function Logo({ className = 'h-10 w-auto' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 24" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="SolarPermit logo">
      <rect width="100" height="24" rx="4" fill="transparent" />
      <g transform="translate(4,2)">
        <circle cx="6" cy="10" r="6" fill="#10B981" />
        <path d="M18 2 L28 2 L28 18 L18 18 Z" fill="#064E3B" />
        <text x="42" y="16" fontFamily="Inter, sans-serif" fontSize="12" fill="#E6FFFA">SolarPermit</text>
      </g>
    </svg>
  );
}
