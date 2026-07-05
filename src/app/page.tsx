import HomeClient from "@/components/HomeClient";
import { verifySession, getSkillData } from "@/lib/dal";

export default async function Home() {
  const session = await verifySession();
  const initialDomains = await getSkillData(session.userId);
  return <HomeClient username={session.username} initialDomains={initialDomains} />;
}
