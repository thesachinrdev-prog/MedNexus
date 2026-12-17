import React, { useMemo, useState } from 'react';
import dayjs from 'dayjs';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Activity } from 'lucide-react';
import { HEALTH_METRIC_META } from '../../../../data/mockData';
import { formatDate } from '../../../../utils/formatters';
import { EmptyMessage } from '../../patientUi';

const METRICS = [
  { id: 'bloodPressure', label: 'Blood Pressure' },
  { id: 'heartRate', label: 'Heart Rate' },
  { id: 'respiratoryRate', label: 'Resp. Rate' },
  { id: 'temperatureF', label: 'Temperature' },
  { id: 'spo2', label: 'SpO2' },
  { id: 'weightKg', label: 'Weight' },
  { id: 'bmi', label: 'BMI' },
];

function VitalTooltip({ active, payload, metricId }) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload;
  const meta = HEALTH_METRIC_META[metricId];
  if (!row || !meta) return null;

  return (
    <div className="bg-white border border-[#E5EDF1] rounded-lg px-3.5 py-2.5 shadow-sm text-xs">
      <p className="font-semibold text-[#172B3A]">
        {formatDate(row.date)} {row.time ? `· ${row.time}` : ''}
      </p>
      <p className="text-[#147F80] font-semibold mt-1 tabular-nums">
        {metricId === 'bloodPressure'
          ? `${row.systolic} / ${row.diastolic} ${meta.unit}`
          : `${row[metricId]} ${meta.unit}`}
      </p>
      <p className="text-[11px] text-[#64748B] mt-0.5">{row.source}</p>
    </div>
  );
}

export default function VitalSignsTab({ measurements = [] }) {
  const [metricId, setMetricId] = useState('bloodPressure');
  const meta = HEALTH_METRIC_META[metricId] || HEALTH_METRIC_META.bloodPressure;

  const sorted = useMemo(
    () =>
      [...measurements]
        .sort((a, b) => a.date.localeCompare(b.date))
        .map((m) => ({
          ...m,
          shortDate: dayjs(m.date).format('DD MMM'),
        })),
    [measurements]
  );

  if (sorted.length === 0) {
    return (
      <div className="bg-white border border-[#E5EDF1] rounded-lg">
        <EmptyMessage
          icon={Activity}
          title="No vital sign observations recorded"
          description="Clinical vital observations logged during hospital encounters appear here."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Longitudinal Observation Chart */}
      <div className="bg-white border border-[#E5EDF1] rounded-lg p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-[#F1F6F9]">
          <div>
            <h2 className="text-sm font-semibold text-[#172B3A]">
              Longitudinal Clinical Observations · {meta.label}
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Recorded chronological readings across encounters ({sorted.length} entries)
            </p>
          </div>

          <div className="inline-flex flex-wrap rounded-md border border-[#E5EDF1] bg-[#FAFBFC] p-0.5 text-xs">
            {METRICS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMetricId(m.id)}
                className={`px-2.5 py-1 rounded font-medium transition-colors ${
                  metricId === m.id
                    ? 'bg-white text-[#172B3A] shadow-sm'
                    : 'text-[#64748B] hover:text-[#172B3A]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="h-[270px] w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sorted} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF1" vertical={false} />
              <XAxis
                dataKey="shortDate"
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
                domain={['auto', 'auto']}
                unit={` ${meta.unit}`}
                width={72}
              />
              <Tooltip content={<VitalTooltip metricId={metricId} />} />
              {metricId === 'bloodPressure' ? (
                <>
                  <Line
                    type="monotone"
                    dataKey="systolic"
                    stroke="#147F80"
                    strokeWidth={2.25}
                    dot={{ r: 3.5, fill: '#147F80', strokeWidth: 0 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="diastolic"
                    stroke="#64748B"
                    strokeWidth={1.75}
                    strokeDasharray="4 3"
                    dot={{ r: 3, fill: '#64748B', strokeWidth: 0 }}
                  />
                </>
              ) : (
                <Line
                  type="monotone"
                  dataKey={metricId}
                  stroke="#147F80"
                  strokeWidth={2.25}
                  dot={{ r: 3.5, fill: '#147F80', strokeWidth: 0 }}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Clinical Observation Flowsheet (All 8 Parameters) */}
      <div className="bg-white border border-[#E5EDF1] rounded-lg overflow-hidden">
        <div className="px-5 py-3 border-b border-[#E5EDF1] bg-[#FAFBFC] flex items-center justify-between text-xs">
          <span className="font-semibold text-[#172B3A]">Clinical Observation Flowsheet</span>
          <span className="text-[#64748B]">Chronological (newest first)</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAFBFC] border-b border-[#E5EDF1] text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B]">
              <tr>
                <th className="px-4 py-3">Date &amp; Time</th>
                <th className="px-3 py-3">BP (mmHg)</th>
                <th className="px-3 py-3">HR (bpm)</th>
                <th className="px-3 py-3">RR (/min)</th>
                <th className="px-3 py-3">Temp (°F)</th>
                <th className="px-3 py-3">SpO2 (%)</th>
                <th className="px-3 py-3">Ht (cm)</th>
                <th className="px-3 py-3">Wt (kg)</th>
                <th className="px-3 py-3">BMI</th>
                <th className="px-4 py-3">Context / Recorded By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F6F9] tabular-nums">
              {[...sorted].reverse().map((row) => (
                <tr key={row.id} className="hover:bg-[#FAFBFC]">
                  <td className="px-4 py-3 whitespace-nowrap">
                    <p className="font-semibold text-[#172B3A]">{formatDate(row.date)}</p>
                    <p className="text-[11px] text-[#64748B]">{row.time || '—'}</p>
                  </td>
                  <td className="px-3 py-3 font-semibold text-[#147F80]">
                    {row.systolic}/{row.diastolic}
                  </td>
                  <td className="px-3 py-3 text-[#172B3A]">{row.heartRate}</td>
                  <td className="px-3 py-3 text-[#172B3A]">{row.respiratoryRate || '—'}</td>
                  <td className="px-3 py-3 text-[#172B3A]">{row.temperatureF}</td>
                  <td className="px-3 py-3 text-[#172B3A]">{row.spo2 || '—'}</td>
                  <td className="px-3 py-3 text-[#64748B]">{row.heightCm || '—'}</td>
                  <td className="px-3 py-3 text-[#172B3A]">{row.weightKg}</td>
                  <td className="px-3 py-3 text-[#64748B]">{row.bmi}</td>
                  <td className="px-4 py-3 font-sans">
                    <p className="text-[#172B3A]">{row.source}</p>
                    <p className="text-[11px] text-[#64748B]">{row.recordedBy}</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
