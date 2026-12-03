import { DashboardHeader } from "@/features/dashboard/components/DashboardHeader";
import { DashboardHome } from "@/features/dashboard/components/DashboardHome";

export default function AdminHomePage() {
  return (
    <div className="flex flex-col gap-6">
      <DashboardHeader />
      <DashboardHome />
    </div>
  );
}
