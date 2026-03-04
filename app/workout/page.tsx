import { Dumbbell } from "lucide-react";
import Link from "next/link";

export default function Workout() {
  const workouts = [
    {
      name: "Pushups",
      id: "pushups",
      icon: <Dumbbell size={32} />,
      color: "border-blue-500/50",
    },
    {
      name: "Squats",
      id: "squats",
      icon: <Dumbbell size={32} />,
      color: "border-green-500/50",
    },
    {
      name: "Planks",
      id: "planks",
      icon: <Dumbbell size={32} />,
      color: "border-purple-500/50",
    },
  ];

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center gap-12 bg-black px-6">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-white tracking-tight">
          VisionFit Coach
        </h1>
        <p className="text-gray-400 mt-2">
          Select your discipline to begin AI-tracked training
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-8">
        {workouts.map((item) => (
          <Link key={item.id} href={`/workout/${item.id}`} className="group">
            <div
              className={`relative flex flex-col items-center justify-center h-64 w-64 rounded-2xl bg-zinc-900 border ${item.color} p-8 transition-all duration-300 group-hover:scale-105 group-hover:bg-zinc-800 group-hover:shadow-[0_0_30px_rgba(255,255,255,0.1)]`}
            >
              <div className="mb-4 text-white transition-transform group-hover:rotate-12">
                {item.icon}
              </div>
              <h2 className="text-2xl font-semibold text-white">{item.name}</h2>
              <div className="mt-4 text-xs font-mono text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity">
                START TRACKING →
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
