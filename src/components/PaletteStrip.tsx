/**
 * Ciri khas Wearwise: strip palet warna sebuah outfit.
 * Muncul di setiap outfit (hero, hasil, lookbook) dan tidak di tempat lain.
 */
export function PaletteStrip({ colors, size = 12, label }: { colors: string[]; size?: number; label?: string }) {
  return (
    <span className="inline-flex items-center gap-1" role="img" aria-label={label ?? `Palet warna: ${colors.join(", ")}`}>
      {colors.map((c, i) => (
        <span
          key={c + i}
          className="rounded-full ring-1 ring-[rgba(31,27,22,0.12)] ring-inset"
          style={{ backgroundColor: c, width: size, height: size }}
        />
      ))}
    </span>
  );
}
