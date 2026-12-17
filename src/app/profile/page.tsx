import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/session";
import { getDashboardPathForRole } from "@/lib/validations";

export default async function ProfileEntryPage() {
  const user = await getServerSession();

  if (!user) {
    redirect("/login?callbackUrl=/profile");
  }

  if (user.accountStatus === "blocked") {
    redirect("/unauthorized?reason=blocked");
  }

  redirect(`${getDashboardPathForRole(user.role)}/profile`);
}
