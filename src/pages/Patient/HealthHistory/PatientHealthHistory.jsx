import React, { useMemo, useState } from 'react';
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
import { Activity, Plus, Info } from 'lucide-react';
import { useHospital } from '../../../context/HospitalContext';
import { useUser } from '../../../context/UserContext';
import PageHeader from '../../../components/common/PageHeader';
import Badge from '../../../components/common/Badge';
import Modal from '../../../components/common/Modal';
import { HEALTH_METRIC_META } from '../../../data/mockData';
import { formatDate } from '../../../utils/formatters';
import {
  CARD,
  INPUT,
  LABEL,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
  PatientReveal,
  EmptyMessage,
} from '../patientUi';

const HEALTH_METRICS = [
  { id: 'bloodPressure', label: 'Blood Pressure' },
  { id: 'heartRate', label: 'Heart Rate' },
  { id: 'weightKg', label: 'Body Weight' },
  { id: 'bmi', label: 'BMI' },
  { id: 'temperatureF', label: 'Temperature' },
];

const TIME_RANGES = [
  { id: 'daily', label: 'Daily', days: 1 },
  { id: '7d', label: 'Weekly', days: 7 },
  { id: '30d', label: 'Monthly', days: 30 },
  { id: '1y', label: 'Yearly', days: 365 },
  { id: 'all', label: 'All', days: null },
  { id: 'custom', label: 'Custom', days: null },
];

function MeasurementTooltip({ active, payload, metricId }) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload;
  const meta = HEALTH_METRIC_META[metricId];
  if (!row || !meta) return null;

  const displayVal =
    metricId === 'bloodPressure'
      ? `${row.systolic} / ${row.diastolic} ${meta.unit}`
      : `${row[metricId]} ${meta.unit}`;

  return (
    <div className="bg-white border border-[#E5EDF1] rounded-lg px-3.5 py-2.5 shadow-[0_8px_24px_-6px_rgba(23,43,58,0.12)] text-xs">
      <p className="font-semibold text-[#172B3A]">{formatDate(row.date)}</p>
      <p className="text-[#147F80] font-semibold mt-1 tabular-nums">{displayVal}</p>
      <p className="text-[11px] text-[#64748B] mt-1">{row.source}</p>
      {meta.referenceRange && (
        <p className="text-[10.5px] text-[#94A3B8] mt-0.5">Ref: {meta.referenceRange}</p>
      )}
    </div>
  );
}

export default function PatientHealthHistory() {
  const { activePatientId } = useUser();
  const { patients, healthMeasurements, labRequests, addHealthMeasurement } = useHospital();

  const [metricId, setMetricId] = useState('bloodPressure');
  const [rangeId, setRangeId] = useState('all');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [logOpen, setLogOpen] = useState(false);
  const [logForm, setLogForm] = useState({
    date: dayjs().format('YYYY-MM-DD'),
    systolic: '126',
    diastolic: '82',
    heartRate: '74',
    weightKg: '74.5',
    bmi: '24.8',
    temperatureF: '98.4',
  });

  const patient = patients.find((p) => p.id === activePatientId);
  const meta = HEALTH_METRIC_META[metricId] || HEALTH_METRIC_META.bloodPressure;

  const myMeasurements = useMemo(() => {
    if (!patient) return [];
    const rangeObj = TIME_RANGES.find((r) => r.id === rangeId);

    return healthMeasurements
      .filter((m) => m.patientId === patient.id)
      .filter((m) => {
        if (rangeId === 'custom') {
          if (customStart && m.date < customStart) return false;
          if (customEnd && m.date > customEnd) return false;
          return true;
        }
        if (!rangeObj?.days) return true;
        return dayjs().diff(dayjs(m.date), 'day') <= rangeObj.days;
      })
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((m) => ({
        ...m,
        shortDate: dayjs(m.date).format('DD MMM'),
      }));
  }, [patient, healthMeasurements, rangeId, customStart, customEnd]);

  const myLabParameters = useMemo(() => {
    if (!patient) return [];
    return labRequests
      .filter((lab) => lab.patientId === patient.id && (lab.results || []).length > 0)
      .flatMap((lab) =>
        (lab.results || []).map((res) => ({
          id: `${lab.id}-${res.parameter}`,
          testName: lab.testName,
          date: lab.requestDate,
          parameter: res.parameter,
          value: res.value,
          unit: res.unit,
          referenceRange: res.referenceRange,
          status: lab.resultStatus,
        }))
      );
  }, [patient, labRequests]);

  const stats = useMemo(() => {
    if (myMeasurements.length === 0) return null;
    const latest = myMeasurements[myMeasurements.length - 1];
    const previous = myMeasurements.length > 1 ? myMeasurements[myMeasurements.length - 2] : null;

    if (metricId === 'bloodPressure') {
      const avgSys = Math.round(
        myMeasurements.reduce((s, r) => s + Number(r.systolic || 0), 0) / myMeasurements.length
      );
      const avgDia = Math.round(
        myMeasurements.reduce((s, r) => s + Number(r.diastolic || 0), 0) / myMeasurements.length
      );
      const delta = previous ? Number(latest.systolic) - Number(previous.systolic) : null;
      return {
        latestDisplay: `${latest.systolic} / ${latest.diastolic}`,
        avgDisplay: `${avgSys} / ${avgDia}`,
        deltaDisplay:
          delta !== null
            ? `${delta > 0 ? '+' : ''}${delta} sys vs prior reading`
            : 'Single measurement',
        count: myMeasurements.length,
        latestDate: latest.date,
      };
    }

    const avg =
      myMeasurements.reduce((s, r) => s + Number(r[metricId] || 0), 0) / myMeasurements.length;
    const decimals = metricId === 'heartRate' ? 0 : 1;
    const deltaVal = previous ? Number(latest[metricId]) - Number(previous[metricId]) : null;
    const formattedDelta =
      deltaVal !== null
        ? metricId === 'heartRate'
          ? Math.round(deltaVal)
          : deltaVal.toFixed(1)
        : null;

    return {
      latestDisplay: `${latest[metricId]}`,
      avgDisplay: `${avg.toFixed(decimals)}`,
      deltaDisplay:
        formattedDelta !== null
          ? `${Number(formattedDelta) > 0 ? '+' : ''}${formattedDelta} ${meta.unit} vs prior`
          : 'Single measurement',
      count: myMeasurements.length,
      latestDate: latest.date,
    };
  }, [myMeasurements, metricId, meta.unit]);

  const handleLogSubmit = (e) => {
    e.preventDefault();
    if (!patient) return;
    addHealthMeasurement({
      patientId: patient.id,
      date: logForm.date,
      systolic: Number(logForm.systolic),
      diastolic: Number(logForm.diastolic),
      heartRate: Number(logForm.heartRate),
      weightKg: Number(logForm.weightKg),
      bmi: Number(logForm.bmi),
      temperatureF: Number(logForm.temperatureF),
      source: 'Patient Self-Log (Demo)',
      recordedBy: patient.fullName,
    });
    setLogOpen(false);
  };

  if (!patient) {
    return (
      <div className="space-y-5">
        <PageHeader title="Health History" subtitle="Longitudinal health measurements." />
        <div className={CARD}>
          <EmptyMessage
            icon={Activity}
            title="Patient profile unavailable"
            description="Sign in as a patient to inspect longitudinal measurements."
          />
        </div>
      </div>
    );
  }

  return (
    <PatientReveal className="space-y-6">
      <PageHeader
        title="Health Analytics"
        subtitle="Longitudinal vital measurements and recorded laboratory biomarkers over time."
        actions={
          <button
            type="button"
            onClick={() => setLogOpen(true)}
            className={PRIMARY_BUTTON}
          >
            <Plus className="w-3.5 h-3.5" />
            Log Measurement
          </button>
        }
      />

      <div className="bg-white border border-[#E5EDF1] rounded-[12px] px-4 py-2.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1 overflow-x-auto">
          {HEALTH_METRICS.map((m) => {
            const active = metricId === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMetricId(m.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#147F80] text-white font-semibold'
                    : 'text-[#64748B] hover:text-[#172B3A] hover:bg-[#F7F9FB]'
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        <div className="inline-flex rounded-lg border border-[#E5EDF1] bg-[#F7F9FB] p-0.5 self-start lg:self-auto">
          {TIME_RANGES.map((r) => {
            const active = rangeId === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setRangeId(r.id)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                  active
                    ? 'bg-white text-[#172B3A] shadow-sm'
                    : 'text-[#64748B] hover:text-[#172B3A]'
                }`}
              >
                {r.label}
              </button>
            );
          })}
        </div>
      </div>

      {rangeId === 'custom' && (
        <div className="bg-white border border-[#E5EDF1] rounded-[12px] px-4 py-3 flex flex-wrap items-center gap-3 text-xs">
          <span className="font-medium text-[#64748B]">Custom Window:</span>
          <input
            type="date"
            aria-label="Analytics start date"
            value={customStart}
            onChange={(e) => setCustomStart(e.target.value)}
            className="h-8 px-2.5 rounded-lg border border-[#E5EDF1] bg-[#F7F9FA] text-[#172B3A]"
          />
          <span className="text-[#64748B]">to</span>
          <input
            type="date"
            aria-label="Analytics end date"
            value={customEnd}
            onChange={(e) => setCustomEnd(e.target.value)}
            className="h-8 px-2.5 rounded-lg border border-[#E5EDF1] bg-[#F7F9FA] text-[#172B3A]"
          />
        </div>
      )}

      <div className="flex items-start gap-2.5 px-4 py-3 rounded-[12px] bg-[#F0FDFA] border border-[#CCFBF1] text-xs text-[#172B3A]">
        <Info className="w-4 h-4 text-[#147F80] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="font-semibold">Informational Tracking Notice:</strong> Personal health analytics reflect actual recorded vitals and laboratory entries only and are provided for informational review, not as a substitute for licensed clinical diagnosis or medical advice.
        </p>
      </div>

      <div className={`${CARD} p-5 sm:p-6`}>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pb-5 mb-5 border-b border-[#F1F6F9]">
          <div>
            <p className="text-[11px] font-medium text-[#64748B]">Latest {meta.label}</p>
            <p className="text-2xl font-semibold text-[#172B3A] mt-1 tabular-nums">
              {stats ? stats.latestDisplay : '—'}{' '}
              {stats && <span className="text-xs font-normal text-[#64748B]">{meta.unit}</span>}
            </p>
            {stats && (
              <p className="text-[11px] text-[#147F80] mt-0.5 tabular-nums">{stats.deltaDisplay}</p>
            )}
          </div>
          <div>
            <p className="text-[11px] font-medium text-[#64748B]">Period Average</p>
            <p className="text-2xl font-semibold text-[#172B3A] mt-1 tabular-nums">
              {stats ? stats.avgDisplay : '—'}{' '}
              {stats && <span className="text-xs font-normal text-[#64748B]">{meta.unit}</span>}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-[#64748B]">Recorded Entries</p>
            <p className="text-2xl font-semibold text-[#172B3A] mt-1 tabular-nums">
              {myMeasurements.length}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-[#64748B]">Reference Baseline</p>
            <p className="text-xs font-medium text-[#147F80] mt-2 leading-snug">
              {meta.referenceRange || 'Individual clinical target'}
            </p>
          </div>
        </div>

        {myMeasurements.length === 0 ? (
          <div className="py-12 border border-dashed border-[#E5EDF1] rounded-lg bg-[#FAFBFC]">
            <EmptyMessage
              icon={Activity}
              title={`No ${meta.label.toLowerCase()} measurements in this timeframe`}
              description="Try expanding the date range or log a sample reading to inspect trends."
            />
          </div>
        ) : (
          <div className="h-[340px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={myMeasurements}
                margin={{ top: 10, right: 16, left: -10, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="healthAnalyticsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#147F80" stopOpacity={0.2} />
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
                  width={70}
                />
                <Tooltip content={<MeasurementTooltip metricId={metricId} />} />

                {metricId === 'bloodPressure' ? (
                  <>
                    <Area
                      type="monotone"
                      dataKey="systolic"
                      name="Systolic"
                      stroke="#147F80"
                      strokeWidth={2.5}
                      fill="url(#healthAnalyticsFill)"
                      dot={{ r: 4, fill: '#147F80', strokeWidth: 0 }}
                      activeDot={{ r: 5.5 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="diastolic"
                      name="Diastolic"
                      stroke="#64748B"
                      strokeWidth={2}
                      strokeDasharray="4 3"
                      fill="transparent"
                      dot={{ r: 3.5, fill: '#64748B', strokeWidth: 0 }}
                    />
                  </>
                ) : (
                  <Area
                    type="monotone"
                    dataKey={metricId}
                    name={meta.label}
                    stroke="#147F80"
                    strokeWidth={2.5}
                    fill="url(#healthAnalyticsFill)"
                    dot={{ r: 4, fill: '#147F80', strokeWidth: 0 }}
                    activeDot={{ r: 5.5 }}
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}

        <p className="mt-4 pt-3 border-t border-[#F1F6F9] text-[11px] text-[#64748B]">
          Recorded measurements represent logged clinic or demonstration values only and are displayed separately from clinical interpretation.
        </p>
      </div>

      {/* Measurement History Table */}
      <div className="bg-white rounded-xl border border-[#E5EDF1] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#F1F6F9] flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#172B3A]">Measurement History</h3>
          <span className="text-xs text-[#64748B]">{meta.unit}</span>
        </div>

        {myMeasurements.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#64748B]">
            No measurements recorded for this selection.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAFBFC] border-b border-[#E5EDF1] text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
                <tr>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Measured Value</th>
                  <th className="px-5 py-3">Unit</th>
                  <th className="px-5 py-3">Source</th>
                  <th className="px-5 py-3">Recorded By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F6F9]">
                {[...myMeasurements].reverse().map((row) => (
                  <tr key={row.id} className="hover:bg-[#FAFBFC]">
                    <td className="px-5 py-3 font-medium text-[#172B3A] tabular-nums whitespace-nowrap">
                      {formatDate(row.date)}
                    </td>
                    <td className="px-5 py-3 font-semibold text-[#147F80] tabular-nums">
                      {metricId === 'bloodPressure'
                        ? `${row.systolic} / ${row.diastolic}`
                        : row[metricId]}
                    </td>
                    <td className="px-5 py-3 text-[#64748B]">{meta.unit}</td>
                    <td className="px-5 py-3 text-[#172B3A]">{row.source}</td>
                    <td className="px-5 py-3 text-[#64748B]">{row.recordedBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recorded Laboratory Biomarkers (if any exist for this patient) */}
      {myLabParameters.length > 0 && (
        <div className="bg-white rounded-xl border border-[#E5EDF1] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#F1F6F9] flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#172B3A]">
              Recorded Laboratory Measurements
            </h3>
            <span className="text-xs text-[#64748B]">Diagnostic biomarkers</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAFBFC] border-b border-[#E5EDF1] text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
                <tr>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Test</th>
                  <th className="px-5 py-3">Parameter</th>
                  <th className="px-5 py-3">Recorded Value</th>
                  <th className="px-5 py-3">Reference Range</th>
                  <th className="px-5 py-3">Flag</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F6F9]">
                {myLabParameters.map((item) => (
                  <tr key={item.id} className="hover:bg-[#FAFBFC]">
                    <td className="px-5 py-3 text-[#64748B] tabular-nums whitespace-nowrap">
                      {formatDate(item.date)}
                    </td>
                    <td className="px-5 py-3 font-medium text-[#172B3A]">{item.testName}</td>
                    <td className="px-5 py-3 text-[#64748B]">{item.parameter}</td>
                    <td className="px-5 py-3 font-semibold text-[#172B3A] tabular-nums">
                      {item.value} {item.unit}
                    </td>
                    <td className="px-5 py-3 text-[#64748B] tabular-nums">{item.referenceRange}</td>
                    <td className="px-5 py-3">
                      <Badge status={item.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        isOpen={logOpen}
        onClose={() => setLogOpen(false)}
        title="Log Sample Health Measurement"
        subtitle="Stored in-memory for demonstration only"
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setLogOpen(false)} className={SECONDARY_BUTTON}>
              Cancel
            </button>
            <button type="submit" form="patient-log-vitals" className={PRIMARY_BUTTON}>
              Save Reading
            </button>
          </>
        }
      >
        <form id="patient-log-vitals" onSubmit={handleLogSubmit} className="grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <label className={LABEL}>Measurement Date</label>
            <input
              type="date"
              required
              max={dayjs().format('YYYY-MM-DD')}
              value={logForm.date}
              onChange={(e) => setLogForm({ ...logForm, date: e.target.value })}
              className={INPUT}
            />
          </div>
          <div>
            <label className={LABEL}>Systolic (mmHg)</label>
            <input
              type="number"
              required
              min="70"
              max="240"
              value={logForm.systolic}
              onChange={(e) => setLogForm({ ...logForm, systolic: e.target.value })}
              className={INPUT}
            />
          </div>
          <div>
            <label className={LABEL}>Diastolic (mmHg)</label>
            <input
              type="number"
              required
              min="40"
              max="150"
              value={logForm.diastolic}
              onChange={(e) => setLogForm({ ...logForm, diastolic: e.target.value })}
              className={INPUT}
            />
          </div>
          <div>
            <label className={LABEL}>Heart Rate (bpm)</label>
            <input
              type="number"
              required
              min="35"
              max="200"
              value={logForm.heartRate}
              onChange={(e) => setLogForm({ ...logForm, heartRate: e.target.value })}
              className={INPUT}
            />
          </div>
          <div>
            <label className={LABEL}>Weight (kg)</label>
            <input
              type="number"
              step="0.1"
              required
              min="20"
              max="250"
              value={logForm.weightKg}
              onChange={(e) => setLogForm({ ...logForm, weightKg: e.target.value })}
              className={INPUT}
            />
          </div>
          <div>
            <label className={LABEL}>BMI (kg/m²)</label>
            <input
              type="number"
              step="0.1"
              required
              min="10"
              max="60"
              value={logForm.bmi}
              onChange={(e) => setLogForm({ ...logForm, bmi: e.target.value })}
              className={INPUT}
            />
          </div>
          <div>
            <label className={LABEL}>Temperature (°F)</label>
            <input
              type="number"
              step="0.1"
              required
              min="94"
              max="108"
              value={logForm.temperatureF}
              onChange={(e) => setLogForm({ ...logForm, temperatureF: e.target.value })}
              className={INPUT}
            />
          </div>
        </form>
      </Modal>
    </PatientReveal>
  );
}
