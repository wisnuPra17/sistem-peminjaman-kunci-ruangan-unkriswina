import { redirect } from "next/navigation";
import { auth } from "@/auth";
import AppShell from "@/components/layout/AppShell";

export default async function PenggunaLayout({ children }) {
  const session = await auth();
  const userId = Number(session?.user?.numericId ?? session?.user?.id);

  if (!session?.user || !Number.isInteger(userId) || userId <= 0) {
    redirect("/login");
  }
  if (session.user.accountType !== "PENGGUNA") {
    redirect("/admin/dashboard");
  }
  return <AppShell user={session.user}>{children}</AppShell>;
}
