import StatCard from "@/features/dasboard/ui/StatCard";
import clsx from "clsx";

export default function Usuarios(){
  return(
    <div className={clsx("bg-amber-200 w-full h-full rounded-2xl shadow","flex flex-col items-center")}>
      <div className="flex flex-row gap-2">
        <StatCard title="Total Eventos" value={8} color="blue" />
        <StatCard title="Total Eventos" value={15} color="teal" />
        <StatCard title="Total Eventos" value={10} color="teal" />
      </div>

      <div>
        
      </div>

      <div>

      </div>
    </div>
  );
}