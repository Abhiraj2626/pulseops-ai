import { redirect } from "next/navigation";

export default function Home() {
  return redirect("/org/acme-corp/team");
}
