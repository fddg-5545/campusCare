"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const chartPalette = ["#145345", "#0F766E", "#3B8270", "#D97706"];

function PaletteDot({ cx, cy, index }) {
  return (
    <circle
      cx={cx}
      cy={cy}
      r={3.5}
      fill={chartPalette[index % chartPalette.length]}
      stroke="white"
      strokeWidth={1.5}
    />
  );
}

function ChartLegend() {
  return (
    <Legend
      iconSize={9}
      wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }}
    />
  );
}

function DarkTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs text-white shadow-xl">
      <p className="mb-1.5 font-semibold text-slate-300">{label}</p>
      {payload.map((item) => (
        <p className="font-semibold" key={item.dataKey} style={{ color: item.color || item.fill }}>
          {item.name || item.dataKey}: {item.value}
        </p>
      ))}
    </div>
  );
}

function ChartCard({ title, description, children }) {
  return (
    <article className="surface-editorial min-w-0 p-5 sm:p-6">
      <h3 className="font-serif text-xl font-medium text-text">{title}</h3>
      {description ? <p className="mt-1 text-xs text-muted-text">{description}</p> : null}
      <div className="mt-5 h-80">{children}</div>
    </article>
  );
}

export function AdminAnalytics({ analytics, latestIncidents = [] }) {
  const incidentsPerDay = (analytics.incidents_per_day ?? []).map((row) => ({
    day: row.day,
    count: row.count,
  }));
  const locationData = analytics.incidents_by_location ?? [];
  const hourData = analytics.incidents_by_hour ?? [];
  const incidentTypes = analytics.incident_types ?? [];
  const incidentTypeColors = {
    fire_related: "#D97706",
    injury: "#0F766E",
    medical: "#145345",
    other: "#3B8270",
  };
  const waitByDay = (analytics.average_opd_wait_by_day ?? []).map((row) => ({
    day: row.day,
    minutes: row.minutes,
  }));

  return (
    <div className="space-y-5">
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Median time to acknowledge", analytics.median_acknowledge_minutes, "minutes"],
          ["Median time to arrive", analytics.median_arrive_minutes, "minutes"],
          ["Median time to resolve", analytics.median_resolve_minutes, "minutes"],
          ["Escalation rate", analytics.escalation_rate, "%"],
          ["Appointments today", analytics.appointments_today, ""],
          ["Average OPD wait", analytics.average_opd_wait_minutes, "minutes"],
          ["No-show rate", analytics.no_show_rate, "%"],
        ].map(([label, value, suffix]) => (
          <article className="surface-editorial h-full p-4" key={label}>
            <p className="text-xs text-muted-text">{label}</p>
            <p className="mt-2 font-mono text-xl font-semibold text-text tabular-nums">
              {value == null ? "Not available" : `${value}${suffix ? ` ${suffix}` : ""}`}
            </p>
          </article>
        ))}
      </section>

      <section className="grid items-stretch gap-6 xl:grid-cols-2">
        <ChartCard title="Incidents per day" description="Reports created in the selected range">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={incidentsPerDay}>
              <defs>
                <linearGradient id="incidentVolumeFill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#0F766E" stopOpacity={0.3} />
                  <stop offset="65%" stopColor="#3B8270" stopOpacity={0.12} />
                  <stop offset="100%" stopColor="#3B8270" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#edf2ef" vertical={false} />
              <XAxis dataKey="day" tick={{ fill: "#718078", fontSize: 10 }} />
              <YAxis allowDecimals={false} tick={{ fill: "#718078", fontSize: 10 }} />
              <Tooltip content={<DarkTooltip />} />
              <ChartLegend />
              <Area
                type="monotone"
                dataKey="count"
                name="Incidents reported"
                stroke="#145345"
                strokeWidth={2.5}
                fill="url(#incidentVolumeFill)"
                dot={<PaletteDot />}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Incidents by location" description="Campus locations with the most reports">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={locationData} layout="vertical">
              <CartesianGrid stroke="#edf2ef" horizontal={false} />
              <XAxis type="number" allowDecimals={false} tick={{ fill: "#718078", fontSize: 10 }} />
              <YAxis type="category" dataKey="name" width={110} tick={{ fill: "#718078", fontSize: 10 }} />
              <Tooltip content={<DarkTooltip />} />
              <ChartLegend />
              <Bar dataKey="count" name="Location reports" radius={[0, 8, 8, 0]}>
                {locationData.map((row, index) => (
                  <Cell fill={chartPalette[index % chartPalette.length]} key={`${row.name}-${index}`} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Incidents by hour" description="Campus time in Asia/Kolkata">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={hourData}>
              <CartesianGrid stroke="#edf2ef" vertical={false} />
              <XAxis dataKey="hour" tick={{ fill: "#718078", fontSize: 10 }} />
              <YAxis allowDecimals={false} tick={{ fill: "#718078", fontSize: 10 }} />
              <Tooltip content={<DarkTooltip />} />
              <ChartLegend />
              <Bar dataKey="count" name="Hourly reports" radius={[8, 8, 0, 0]}>
                {hourData.map((row, index) => (
                  <Cell fill={chartPalette[(index + 2) % chartPalette.length]} key={`${row.hour}-${index}`} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Incident types" description="Distribution of reported incident categories">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={incidentTypes} dataKey="count" nameKey="name" innerRadius={58} outerRadius={96} paddingAngle={3} cornerRadius={5}>
                {incidentTypes.map((incidentType) => (
                  <Cell
                    fill={incidentTypeColors[incidentType.name] ?? chartPalette[incidentTypes.indexOf(incidentType) % chartPalette.length]}
                    key={incidentType.name}
                  />
                ))}
              </Pie>
              <Tooltip content={<DarkTooltip />} />
              <ChartLegend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Average OPD wait" description="Minutes from check-in to called" >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={waitByDay}>
              <CartesianGrid stroke="#edf2ef" vertical={false} />
              <XAxis dataKey="day" tick={{ fill: "#718078", fontSize: 10 }} />
              <YAxis tick={{ fill: "#718078", fontSize: 10 }} />
              <Tooltip content={<DarkTooltip />} />
              <ChartLegend />
              <Line
                type="monotone"
                dataKey="minutes"
                name="Average wait"
                stroke="#3B8270"
                strokeWidth={2.5}
                dot={<PaletteDot />}
                activeDot={{ r: 5, fill: "#145345", stroke: "white", strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <article className="surface-editorial min-w-0 p-5 sm:p-6">
          <h3 className="font-serif text-xl font-medium text-text">Latest incidents</h3>
          <p className="mt-1 text-xs text-muted-text">
            Response-time summary for recent reports. Simulations are labelled and included in aggregate incident metrics.
          </p>
          {latestIncidents.length ? (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead className="border-b border-border text-muted-text">
                  <tr>
                    <th className="py-2 pr-3">Reported</th>
                    <th className="py-2 pr-3">Type</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 pr-3">Acknowledge</th>
                    <th className="py-2 pr-3">Resolve</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {latestIncidents.map((incident) => (
                    <tr key={incident.id}>
                      <td className="py-3 pr-3 text-muted-text">{new Date(incident.reported_at).toLocaleString("en-IN")}</td>
                      <td className="py-3 pr-3 font-medium text-text">
                        <a className="underline decoration-primary/30 underline-offset-4" href={`/emergency/${incident.id}`}>
                          {incident.type}
                          {incident.is_simulated ? (
                            <span className="ml-2 inline-flex rounded-full bg-primary-soft px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-primary">
                              Simulated
                            </span>
                          ) : null}
                        </a>
                      </td>
                      <td className={`py-3 pr-3 ${["reported", "escalated"].includes(incident.status) ? "font-semibold text-[#E11D48]" : "text-text"}`}>{incident.status}</td>
                      <td className="py-3 pr-3 text-text">{incident.acknowledge_minutes == null ? "—" : `${incident.acknowledge_minutes} min`}</td>
                      <td className="py-3 pr-3 text-text">{incident.resolve_minutes == null ? "—" : `${incident.resolve_minutes} min`}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-5 rounded-xl bg-[#f7faf8] px-4 py-8 text-center text-xs text-muted-text">
              No incidents were reported in this range.
            </p>
          )}
        </article>
      </section>
    </div>
  );
}
