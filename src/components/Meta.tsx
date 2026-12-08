/** Baris metadata kecil: setiap item berdiri sendiri, dipisah jarak (bukan simbol). */
export function Meta({ items, className = "" }: { items: React.ReactNode[]; className?: string }) {
  const shown = items.filter((x) => x !== null && x !== undefined && x !== false && x !== "");
  return (
    <p className={`flex flex-wrap gap-x-4 gap-y-1 ${className}`}>
      {shown.map((x, i) => (
        <span key={i}>{x}</span>
      ))}
    </p>
  );
}
