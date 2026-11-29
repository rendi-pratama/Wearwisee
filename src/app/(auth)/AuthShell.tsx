import { HERO } from "@/lib/photos";

/** Kerangka halaman masuk/daftar: form di kiri, foto kampanye di kanan (desktop). */
export function AuthShell({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return (
    <div className="container-page grid gap-12 py-10 lg:grid-cols-[minmax(0,440px)_1fr] lg:gap-20 lg:py-16">
      <div>
        <h1 className="heading text-[32px] sm:text-[36px]">{title}</h1>
        <p className="mt-2 text-[15px] text-sub">{intro}</p>
        <div className="mt-8">{children}</div>
      </div>
      <img src={HERO.src} alt={HERO.alt} className="hidden aspect-[4/5] max-h-[640px] w-full rounded-[12px] object-cover object-top lg:block" />
    </div>
  );
}
