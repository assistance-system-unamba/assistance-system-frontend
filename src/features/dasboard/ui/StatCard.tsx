import clsx from "clsx";

export default function StatCard({ title, value, color }: { title: string; value: string | number; color:string }) {
    const bg = color === 'teal' ? 'bg-teal-600':'bg-'+color+'-600';
    return (
      <div className={clsx("flex flex-col rounded-2xl shadow-xl w-50 h-30 gap-2 py-1.5 px-2",bg)}>
        <div className={clsx("text-white text-center rounded-xl h-8 w-full px-2 py-1")}>
          <p className="font-bold text-xl">{title}</p>
        </div>
        <div className="bg-white rounded-2xl text-center w-full h-full grid place-content-center">
          <p className="text-4xl font-bold text-gray-800">{value}</p>
        </div>
      </div>
    );
  }
  