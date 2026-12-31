import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/02-auth/session";
import { getSafeCallbackUrl, resolvePostLoginPath } from "@/lib/06-validations";

interface DashboardEntryPageProps {
  searchParams: Promise<{ next?: string | string[] }>;
}

export default async function DashboardEntryPage({
  searchParams,
}: DashboardEntryPageProps) {
  const [user, resolvedParams] = await Promise.all([
    getServerSession(),
    searchParams,
  ]);

  const rawNext =
    typeof resolvedParams.next === "string" ? resolvedParams.next : null;
  const safeNext = getSafeCallbackUrl(rawNext);

  if (!user) {
    const fallbackCallback = safeNext ?? "/dashboard";
    redirect(`/login?callbackUrl=${encodeURIComponent(fallbackCallback)}`);
  }

  if (user.accountStatus === "blocked") {
    redirect("/unauthorized?reason=blocked");
  }

  redirect(resolvePostLoginPath(user.role, safeNext));
}
