import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getIronSession } from "iron-session";
import { one, type User } from "./db";

type SessionData = { userId?: number };

const sessionOptions = {
  password: process.env.SESSION_SECRET ?? "",
  cookieName: "wearwise_session",
  cookieOptions: {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7, // 7 hari
  },
};

export async function getSession() {
  if (sessionOptions.password.length < 32) {
    throw new Error("SESSION_SECRET di .env harus minimal 32 karakter.");
  }
  return getIronSession<SessionData>(await cookies(), sessionOptions);
}

/** User yang sedang login, atau null. Data selalu dibaca ulang dari database (kuota selalu terbaru). */
export async function getCurrentUser(): Promise<User | null> {
  const session = await getSession();
  if (!session.userId) return null;
  // Akun yang diblokir admin langsung kehilangan sesinya.
  return one<User>("SELECT * FROM users WHERE id = ? AND is_blocked = 0", session.userId) ?? null;
}

/** Wajib login. Jika belum, arahkan ke halaman login lalu kembali ke `next`. */
export async function requireUser(next = "/"): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return user;
}

/** Wajib admin. Dicek di server, bukan sekadar menyembunyikan menu. */
export async function requireAdmin(): Promise<User> {
  const user = await requireUser("/admin");
  if (user.role !== "ADMIN") redirect("/");
  return user;
}
