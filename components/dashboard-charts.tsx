"use client";

import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type DashboardChartsProps = {
  statusData: Array<{
    name: string;
    value: number;
    color: string;
  }>;
  completedTasks: number;
  pendingTasks: number;
};

export function DashboardCharts({
  statusData,
  completedTasks,
  pendingTasks,
}: DashboardChartsProps) {
  const totalTasks = completedTasks + pendingTasks;
  const completionRate =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);
  const deliveryData = [
    { name: "Completed", tasks: completedTasks, color: "#22c55e" },
    { name: "Pending", tasks: pendingTasks, color: "#38bdf8" },
  ];

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <article className="premium-card rounded-2xl p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold">Task distribution</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Workflow stages across your projects
            </p>
          </div>
          <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
            {totalTasks} total
          </span>
        </div>
        <div className="mt-3 h-52">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statusData}
                dataKey="value"
                nameKey="name"
                innerRadius={53}
                outerRadius={79}
                paddingAngle={3}
                strokeWidth={0}
              >
                {statusData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<ChartTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {statusData.map((entry) => (
            <div key={entry.name} className="flex items-center gap-2 text-xs">
              <span
                className="size-2.5 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-muted-foreground">{entry.name}</span>
              <span className="font-semibold">{entry.value}</span>
            </div>
          ))}
        </div>
      </article>

      <article className="premium-card rounded-2xl p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold">Delivery progress</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Completed work against remaining workload
            </p>
          </div>
          <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-300">
            {completionRate}% done
          </span>
        </div>
        <div className="mt-4 h-52">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={deliveryData} barSize={44}>
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#94a3b8", fontSize: 12 }}
              />
              <YAxis hide allowDecimals={false} />
              <Tooltip cursor={{ fill: "rgba(148, 163, 184, 0.08)" }} content={<ChartTooltip />} />
              <Bar dataKey="tasks" radius={[10, 10, 4, 4]}>
                {deliveryData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </article>
    </div>
  );
}

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number; payload?: { name?: string } }>;
  label?: string;
}) {
  if (!active || !payload?.length) {
    return null;
  }

  const point = payload[0];
  const title = label || point.payload?.name || point.name;

  return (
    <div className="rounded-lg border border-white/10 bg-slate-900 px-3 py-2 shadow-lg">
      <p className="text-xs font-medium text-muted-foreground">{title}</p>
      <p className="mt-1 text-sm font-semibold">{point.value} tasks</p>
    </div>
  );
}
