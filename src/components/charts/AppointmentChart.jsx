import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

export default function AppointmentChart({ data = [] }) {
  return (
    <div className="h-[245px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 10, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="aptCompGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#159B70" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#159B70" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="aptUpGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#5287C7" stopOpacity={0.18} />
              <stop offset="95%" stopColor="#5287C7" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: '#64748B' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#64748B' }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />
          <Tooltip
            contentStyle={{
              borderRadius: 10,
              borderColor: '#E5EDF1',
              fontSize: 12,
              color: '#142B3B',
            }}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Area
            type="monotone"
            dataKey="completed"
            name="Completed"
            stroke="#159B70"
            strokeWidth={2}
            fill="url(#aptCompGrad)"
          />
          <Area
            type="monotone"
            dataKey="upcoming"
            name="Upcoming"
            stroke="#5287C7"
            strokeWidth={2}
            fill="url(#aptUpGrad)"
          />
          <Area
            type="monotone"
            dataKey="cancelled"
            name="Cancelled"
            stroke="#DC6262"
            strokeWidth={1.8}
            fill="transparent"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
