/**
 * Small flag pictures for the language choice. Drawn here rather than using
 * flag emoji, which Windows shows as plain letters ("PH", "US"). Decorative:
 * the language name is always written next to the flag.
 */
type FlagProps = { className?: string }

export function PhilippineFlag({ className = '' }: FlagProps) {
  // Stars sit in the three corners of the white triangle; the sun is in its middle.
  const star = (x: number, y: number) =>
    `M${x} ${y - 9}l2.6 6.4 6.9.4-5.3 4.4 1.7 6.7-5.9-3.7-5.9 3.7 1.7-6.7-5.3-4.4 6.9-.4z`
  return (
    <svg viewBox="0 0 200 100" aria-hidden="true" className={`shrink-0 rounded-[3px] ring-1 ring-black/15 ${className}`}>
      <rect width="200" height="50" fill="#0038a8" />
      <rect y="50" width="200" height="50" fill="#ce1126" />
      <path d="M0 0 L86.6 50 L0 100 Z" fill="#ffffff" />
      <g fill="#fcd116">
        <circle cx="29" cy="50" r="9" />
        <g stroke="#fcd116" strokeWidth="3" strokeLinecap="round">
          {[0, 45, 90, 135, 180, 225, 270, 315].map(angle => {
            const radians = (angle * Math.PI) / 180
            return <line key={angle} x1={29 + Math.cos(radians) * 12} y1={50 + Math.sin(radians) * 12} x2={29 + Math.cos(radians) * 19} y2={50 + Math.sin(radians) * 19} />
          })}
        </g>
        <path d={star(9, 12)} />
        <path d={star(9, 92)} />
        <path d={star(72, 52)} />
      </g>
    </svg>
  )
}

export function UsFlag({ className = '' }: FlagProps) {
  const stripe = 100 / 13
  return (
    <svg viewBox="0 0 200 100" aria-hidden="true" className={`shrink-0 rounded-[3px] ring-1 ring-black/15 ${className}`}>
      <rect width="200" height="100" fill="#ffffff" />
      {Array.from({ length: 7 }, (_, index) => (
        <rect key={index} y={index * 2 * stripe} width="200" height={stripe} fill="#b22234" />
      ))}
      <rect width="80" height={stripe * 7} fill="#3c3b6e" />
      <g fill="#ffffff">
        {Array.from({ length: 5 }, (_, row) =>
          Array.from({ length: 6 }, (_, column) => (
            <circle key={`${row}-${column}`} cx={7.5 + column * 13} cy={6 + row * 10.5} r="2.6" />
          )),
        )}
      </g>
    </svg>
  )
}
