import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function RootPage() {
  const cookieStore = await cookies();
  const role = cookieStore.get("medwallet_role")?.value;

  if (role === "admin") {
    redirect("/admin/refunds");
  } else if (role === "care_giver" || role === "provider_staff") {
    redirect("/provider/terminal");
  } else if (role === "enrollee") {
    redirect("/dashboard");
  }

  redirect("/login");
}
