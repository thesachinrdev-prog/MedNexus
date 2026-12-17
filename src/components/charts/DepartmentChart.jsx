import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

export default function DepartmentChart({ data = [] }) {
  return (
    <div className="h-[245px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 4, right: 18, left: 10, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" horizontal={false} />
          <XAxis
            type="number"
            tick={{ fontSize: 11, fill: '#64748B' }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />
          <YAxis
            dataKey="department"
            type="category"
            width={92}
            tick={{ fontSize: 11, fill: '#142B3B', fontWeight: 500 }}
            axisLine={false}
            tickLine={false}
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
          <Bar
            dataKey="appointments"
            name="Appointments"
            fill="#5287C7"
            radius={[0, 4, 4, 0]}
            barSize={10}
          />
          <Bar
            dataKey="admissions"
            name="IP Admissions"
            fill="#147F80"
            radius={[0, 4, 4, 0]}
            barSize={10}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
