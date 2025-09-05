import { UserProvider } from "@/shared/context/UserContext";
import Sidebar from "@/features/dasboard/ui/Sidebar";
import DashboardHeader from "@/features/dasboard/ui/DashboardHeader";
import clsx from "clsx";

export default function SystemLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-slate-950 grid grid-cols-7 grid-rows-3 h-full w-full gap-1">
      {/* Sidebar */}
      <div className="col-span-1 row-span-3 h-full">
        <Sidebar />
      </div>

      {/* Main */}
      <main
        className={clsx(
          "col-span-6 row-span-3",
          "px-2 pb-5 mx-2",
          "flex flex-col"
        )}
      >
        <DashboardHeader />
        <div className="rounded-2xl bg-white p-4 h-full w-full">
          {children}
        </div>
      </main>
    </div>   
  );
}
