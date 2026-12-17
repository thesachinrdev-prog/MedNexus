import React, { useEffect, useMemo, useRef, useState } from 'react';
import { animate, useReducedMotion } from 'framer-motion';
import { formatINR, formatNumberIN } from '../../utils/formatters';

function parseMetricDisplay(value) {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return { kind: 'number', target: value, decimals: Number.isInteger(value) ? 0 : 1 };
  }

  const str = String(value ?? '').trim();

  // Currency in INR: e.g., "₹4,82,500"
  const currencyMatch = str.match(/^₹\s*([\d,]+(?:\.\d+)?)$/);
  if (currencyMatch) {
    const raw = Number(currencyMatch[1].replace(/,/g, ''));
    const dec = currencyMatch[1].includes('.') ? currencyMatch[1].split('.')[1].length : 0;
    if (Number.isFinite(raw)) {
      return { kind: 'inr', target: raw, decimals: dec };
    }
  }

  // Ratio / fraction: e.g., "18 / 30"
  const ratioMatch = str.match(/^([\d,]+)\s*(\/\s*.+)$/);
  if (ratioMatch) {
    const raw = Number(ratioMatch[1].replace(/,/g, ''));
    if (Number.isFinite(raw)) {
      return { kind: 'ratio', target: raw, suffix: ` ${ratioMatch[2].trim()}` };
    }
  }

  // Pure formatted integer/float string: e.g., "1,240" or "94%"
  const numSuffixMatch = str.match(/^([\d,]+(?:\.\d+)?)(%?)$/);
  if (numSuffixMatch) {
    const raw = Number(numSuffixMatch[1].replace(/,/g, ''));
    const dec = numSuffixMatch[1].includes('.') ? numSuffixMatch[1].split('.')[1].length : 0;
    if (Number.isFinite(raw)) {
      return { kind: 'formatted', target: raw, decimals: dec, suffix: numSuffixMatch[2] || '' };
    }
  }

  return { kind: 'static', raw: str };
}

function formatParsed(parsed, current) {
  if (parsed.kind === 'inr') {
    return formatINR(parsed.decimals ? Number(current.toFixed(parsed.decimals)) : Math.round(current), parsed.decimals > 0);
  }
  if (parsed.kind === 'ratio') {
    return `${formatNumberIN(Math.round(current))}${parsed.suffix}`;
  }
  if (parsed.kind === 'formatted') {
    const num = parsed.decimals ? Number(current.toFixed(parsed.decimals)) : Math.round(current);
    return `${formatNumberIN(num)}${parsed.suffix}`;
  }
  if (parsed.kind === 'number') {
    const num = parsed.decimals ? Number(current.toFixed(parsed.decimals)) : Math.round(current);
    return formatNumberIN(num);
  }
  return parsed.raw;
}

export default function AnimatedCounter({ value, duration = 0.75 }) {
  const prefersReducedMotion = useReducedMotion();
  const parsed = useMemo(() => parseMetricDisplay(value), [value]);
  const prevTargetRef = useRef(parsed.kind === 'static' ? 0 : parsed.target);
  const [displayValue, setDisplayValue] = useState(() =>
    parsed.kind === 'static' ? parsed.raw : formatParsed(parsed, prefersReducedMotion ? parsed.target : 0)
  );

  useEffect(() => {
    if (parsed.kind === 'static') {
      setDisplayValue(parsed.raw);
      return undefined;
    }

    if (prefersReducedMotion) {
      setDisplayValue(formatParsed(parsed, parsed.target));
      prevTargetRef.current = parsed.target;
      return undefined;
    }

    const from = prevTargetRef.current === parsed.target ? 0 : prevTargetRef.current;
    const controls = animate(from, parsed.target, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        setDisplayValue(formatParsed(parsed, latest));
      },
      onComplete: () => {
        prevTargetRef.current = parsed.target;
        setDisplayValue(formatParsed(parsed, parsed.target));
      },
    });

    return () => controls.stop();
  }, [parsed, duration, prefersReducedMotion]);

  return <span>{displayValue}</span>;
}
