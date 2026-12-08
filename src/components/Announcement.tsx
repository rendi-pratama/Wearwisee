import { getSettings } from "@/lib/settings";

/** Pengumuman dari admin (Admin → Pengaturan). Tidak tampil bila kosong. */
export function Announcement() {
  const text = getSettings().announcement.trim();
  if (!text) return null;
  return (
    <div className="border-b border-line">
      <p className="container-page py-2 text-center text-[14px] leading-5 text-sub" role="status">
        {text}
      </p>
    </div>
  );
}
