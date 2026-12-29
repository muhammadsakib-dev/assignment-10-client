import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/02-auth/session";
import { getDashboardPathForRole } from "@/lib/06-validations";

export default async function DashboardEntryPage() {
  const user = await getServerSession();

  if (!user) {
    redirect("/login?callbackUrl=/dashboard");
  }

  if (user.accountStatus === "blocked") {
    redirect("/unauthorized?reason=blocked");
  }

  redirect(getDashboardPathForRole(user.role));
}
