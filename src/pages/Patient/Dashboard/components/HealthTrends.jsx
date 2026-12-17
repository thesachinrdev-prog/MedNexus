import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import dayjs from 'dayjs';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Activity, ArrowRight } from 'lucide-react';
import { HEALTH_METRIC_META } from '../../../../data/mockData';
import { formatDate } from '../../../../utils/formatters';

const METRICS = [
  { id: 'bloodPressure', label: 'Blood Pressure' },
  { id: 'heartRate', label: 'Heart Rate' },
  { id: 'weightKg', label: 'Weight' },
  { id: 'bmi', label: 'BMI' },
  { id: 'temperatureF', label: 'Temp' },
];

const RANGES = [
  { id: '30d', label: '30D', days: 30 },
  { id: '90d', label: '90D', days: 90 },
  { id: '6m', label: '6M', days: 180 },
];

function TrendTooltip({ active, payload, metricId }) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload;
  const meta = HEALTH_METRIC_META[metricId];
  if (!row || !meta) return null;

  return (
    <div className="bg-white border border-[#E5EDF1] rounded-lg px-3.5 py-2.5 shadow-sm text-xs">
      <p className="font-semibold text-[#172B3A]">{formatDate(row.date)}</p>
      <p className="text-[11px] text-[#64748B] mt-0.5">{row.source}</p>
      <p className="font-semibold text-[#147F80] mt-1.5 tabular-nums">
        {metricId === 'bloodPressure'
          ? `${row.systolic} / ${row.diastolic} ${meta.unit}`
          : `${row[metricId]} ${meta.unit}`}
      </p>
    </div>
  );
}

export default function HealthTrends({ measurements = [] }) {
  const [metricId, setMetricId] = useState('bloodPressure');
  const [rangeId, setRangeId] = useState('6m');

  const meta = HEALTH_METRIC_META[metricId] || HEALTH_METRIC_META.bloodPressure;

  const chartSeries = useMemo(() => {
    const selectedRange = RANGES.find((r) => r.id === rangeId);
    const base = [...measurements]
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((m) => ({
        ...m,
        shortDate: dayjs(m.date).format('DD MMM'),
      }));

    if (!selectedRange?.days) return base;
    return base.filter((m) => dayjs().diff(dayjs(m.date), 'day') <= selectedRange.days);
  }, [measurements, rangeId]);

  const latest = chartSeries.length > 0 ? chartSeries[chartSeries.length - 1] : null;
  const first = chartSeries.length > 1 ? chartSeries[0] : null;

  const deltaLabel = useMemo(() => {
    if (!latest || !first) return null;
    if (metricId === 'bloodPressure') {
      const diff = Number(latest.systolic) - Number(first.systolic);
      return `${diff > 0 ? '+' : ''}${diff} mmHg systolic since ${formatDate(first.date, 'DD MMM')}`;
    }
    const diff = Number(latest[metricId]) - Number(first[metricId]);
    const formatted = metricId === 'heartRate' ? Math.round(diff) : diff.toFixed(1);
    return `${Number(formatted) > 0 ? '+' : ''}${formatted} ${meta.unit} since ${formatDate(first.date, 'DD MMM')}`;
  }, [latest, first, metricId, meta.unit]);

  return (
    <section
      aria-label="Health Trends"
      className="bg-white rounded-[12px] border border-[#E5EDF1] p-5 sm:p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#F1F6F9]">
        <div>
          <p className="text-[12px] font-medium text-[#64748B]">Health Trends · {meta.label}</p>
          <div className="flex items-baseline gap-2.5 mt-1 flex-wrap">
            <p className="text-[28px] font-semibold tracking-[-0.025em] text-[#172B3A] tabular-nums leading-none">
              {latest ? (
                <>
                  {metricId === 'bloodPressure'
                    ? `${latest.systolic} / ${latest.diastolic}`
                    : latest[metricId]}
                  <span className="text-xs font-normal text-[#64748B] ml-1.5">
                    {meta.unit}
                  </span>
                </>
              ) : (
                <span className="text-base font-medium text-[#64748B]">
                  No measurements logged
                </span>
              )}
            </p>
            {deltaLabel && (
              <span className="text-[11px] font-medium text-[#147F80] tabular-nums">
                ({deltaLabel})
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-md border border-[#E5EDF1] bg-[#FAFBFC] p-0.5 text-xs overflow-x-auto">
            {METRICS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMetricId(m.id)}
                className={`px-2.5 py-1 rounded font-medium transition-colors whitespace-nowrap ${
                  metricId === m.id
                    ? 'bg-white text-[#172B3A] shadow-sm'
                    : 'text-[#64748B] hover:text-[#172B3A]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-md border border-[#E5EDF1] bg-[#FAFBFC] p-0.5 text-xs">
            {RANGES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRangeId(r.id)}
                className={`px-2.5 py-1 rounded font-medium transition-colors ${
                  rangeId === r.id
                    ? 'bg-white text-[#172B3A] shadow-sm'
                    : 'text-[#64748B] hover:text-[#172B3A]'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="pt-5">
        {chartSeries.length === 0 ? (
          <div className="h-[270px] flex flex-col items-center justify-center text-center px-4">
            <Activity className="w-5 h-5 text-[#94A3B8] mb-2" />
            <p className="text-xs font-semibold text-[#172B3A]">
              No recorded measurements in this time range
            </p>
            <p className="text-xs text-[#64748B] mt-1 max-w-sm">
              Switch time range or visit Health History to inspect or log readings.
            </p>
          </div>
        ) : (
          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartSeries}
                margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="patientVitalArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#147F80" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#147F80" stopOpacity={0} />
                  </linearGradient>
                </defs>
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
                  width={68}
                />
                <Tooltip content={<TrendTooltip metricId={metricId} />} />

                {metricId === 'bloodPressure' ? (
                  <>
                    <Area
                      type="monotone"
                      dataKey="systolic"
                      name="Systolic"
                      stroke="#147F80"
                      strokeWidth={2.25}
                      fill="url(#patientVitalArea)"
                      dot={{ r: 3.5, fill: '#147F80', strokeWidth: 0 }}
                      activeDot={{ r: 5 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="diastolic"
                      name="Diastolic"
                      stroke="#64748B"
                      strokeWidth={1.75}
                      strokeDasharray="4 3"
                      fill="transparent"
                      dot={{ r: 3, fill: '#64748B', strokeWidth: 0 }}
                    />
                  </>
                ) : (
                  <Area
                    type="monotone"
                    dataKey={metricId}
                    name={meta.label}
                    stroke="#147F80"
                    strokeWidth={2.25}
                    fill="url(#patientVitalArea)"
                    dot={{ r: 3.5, fill: '#147F80', strokeWidth: 0 }}
                    activeDot={{ r: 5 }}
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-[#F1F6F9] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11.5px] text-[#64748B]">
        <span>
          {latest
            ? `Last recorded ${formatDate(latest.date)} · ${latest.source} (Personal reference only, not a medical diagnosis)`
            : 'Recorded visit observations · Personal reference only'}
        </span>
        <Link
          to="/patient/health-history"
          className="font-semibold text-[#147F80] hover:underline inline-flex items-center gap-1 shrink-0"
        >
          View Health Analytics <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </section>
  );
}
