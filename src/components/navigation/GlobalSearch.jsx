import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  CornerDownLeft,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { EASE_OUT } from '../../utils/motion';

const CATEGORY_ORDER = [
  'Patients',
  'Doctors',
  'Staff',
  'Appointments',
  'Departments',
  'Laboratory',
  'Pharmacy',
  'Billing',
  'Inpatient & Beds',
  'Clinical Records',
];

function mapTypeToGroup(type = '') {
  const t = type.toLowerCase();
  if (t === 'patient') return 'Patients';
  if (
    t === 'doctor' ||
    t.includes('cardiology') ||
    t.includes('neurology') ||
    t.includes('pediatrics') ||
    t.includes('orthopedics')
  ) {
    return 'Doctors';
  }
  if (t === 'staff') return 'Staff';
  if (t === 'appointment') return 'Appointments';
  if (t === 'department') return 'Departments';
  if (t.includes('lab')) return 'Laboratory';
  if (t === 'medicine' || t === 'prescription') return 'Pharmacy';
  if (t === 'invoice' || t === 'billing') return 'Billing';
  if (t === 'ip admission' || t === 'ward bed' || t === 'op visit') return 'Inpatient & Beds';
  if (t === 'medical record') return 'Clinical Records';
  return type || 'Other';
}

/**
 * Standardized role-aware Global Search component rendered inside GlobalTopbar.
 */
export default function GlobalSearch({
  searchRef,
  searchInputRef,
  searchQuery,
  setSearchQuery,
  searchFocused,
  setSearchFocused,
  searchPlaceholder = 'Search records...',
  searchResults = [],
  quickLinks = [],
  onSelectResult,
  onNavigate,
}) {
  const shouldReduceMotion = useReducedMotion();
  const panelRef = useRef(null);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeIndex, setActiveIndex] = useState(-1);
  const [panelLeftOffset, setPanelLeftOffset] = useState(0);

  const enrichedResults = useMemo(
    () =>
      searchResults.map((res) => ({
        ...res,
        group: res.categoryGroup || mapTypeToGroup(res.type),
      })),
    [searchResults]
  );

  const availableCategories = useMemo(() => {
    const counts = {};
    enrichedResults.forEach((item) => {
      counts[item.group] = (counts[item.group] || 0) + 1;
    });
    const sorted = Object.keys(counts).sort((a, b) => {
      const ia = CATEGORY_ORDER.indexOf(a);
      const ib = CATEGORY_ORDER.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.localeCompare(b);
    });
    return sorted.map((name) => ({ name, count: counts[name] }));
  }, [enrichedResults]);

  useEffect(() => {
    if (
      selectedCategory !== 'All' &&
      !availableCategories.some((c) => c.name === selectedCategory)
    ) {
      setSelectedCategory('All');
    }
  }, [availableCategories, selectedCategory]);

  const filteredResults = useMemo(() => {
    if (selectedCategory === 'All') return enrichedResults;
    return enrichedResults.filter((r) => r.group === selectedCategory);
  }, [enrichedResults, selectedCategory]);

  const groupedResults = useMemo(() => {
    const groupsMap = new Map();
    filteredResults.forEach((item) => {
      if (!groupsMap.has(item.group)) groupsMap.set(item.group, []);
      groupsMap.get(item.group).push(item);
    });
    return Array.from(groupsMap.entries());
  }, [filteredResults]);

  const trimmedQuery = searchQuery.trim();
  const flatSelectableItems = trimmedQuery ? filteredResults : quickLinks;

  useEffect(() => {
    setActiveIndex(-1);
  }, [trimmedQuery, selectedCategory, searchFocused]);

  const recalculatePosition = useCallback(() => {
    if (typeof window === 'undefined' || !searchRef?.current) return;
    const inputRect = searchRef.current.getBoundingClientRect();
    const measuredWidth =
      panelRef.current?.offsetWidth || Math.min(460, window.innerWidth - 32);
    const overflowRight = inputRect.left + measuredWidth - (window.innerWidth - 16);
    setPanelLeftOffset(overflowRight > 0 ? -overflowRight : 0);
  }, [searchRef]);

  useLayoutEffect(() => {
    if (!searchFocused) {
      setPanelLeftOffset(0);
      return;
    }
    recalculatePosition();
    window.addEventListener('resize', recalculatePosition);
    return () => window.removeEventListener('resize', recalculatePosition);
  }, [searchFocused, recalculatePosition]);

  const handleInputKeyDown = (e) => {
    if (!searchFocused) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (flatSelectableItems.length === 0) return;
      setActiveIndex((prev) => (prev + 1) % flatSelectableItems.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (flatSelectableItems.length === 0) return;
      setActiveIndex((prev) =>
        prev <= 0 ? flatSelectableItems.length - 1 : prev - 1
      );
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      const target = flatSelectableItems[activeIndex];
      if (!target) return;
      if (trimmedQuery) {
        onSelectResult(target);
      } else {
        onNavigate(target.path);
        setSearchFocused(false);
      }
    }
  };

  return (
    <div ref={searchRef} className="relative hidden sm:block shrink-0">
      <div className="relative flex items-center w-[168px] lg:w-[196px] xl:w-[210px] 2xl:w-[250px]">
        <Search
          className={`w-[16px] h-[16px] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors duration-150 ${
            searchFocused ? 'text-[#147F80]' : 'text-[#64748B]'
          }`}
          strokeWidth={1.85}
          aria-hidden="true"
        />

        <input
          ref={searchInputRef}
          type="text"
          value={searchQuery}
          onFocus={() => setSearchFocused(true)}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setSearchFocused(true);
          }}
          onKeyDown={handleInputKeyDown}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          aria-expanded={searchFocused}
          aria-controls="global-topbar-search-panel"
          className={`w-full h-10 pl-10 text-[13px] font-normal rounded-full border text-[#172B3A] placeholder:text-[#94A3B8] transition-all duration-150 focus:outline-none ${
            searchQuery ? 'pr-9' : 'pr-4 xl:pr-[62px]'
          } ${
            searchFocused
              ? 'bg-white border-[#147F80] ring-[3px] ring-[#147F80]/10 shadow-[0_2px_10px_-3px_rgba(20,127,128,0.12)]'
              : 'bg-[#F8FAFC] border-[#E5EDF1] hover:border-[#CBD5E1] hover:bg-white'
          }`}
        />

        {searchQuery ? (
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
              searchInputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="w-7 h-7 rounded-full text-[#94A3B8] hover:text-[#172B3A] hover:bg-[#F1F5F7] flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2 transition-colors duration-150"
          >
            <X className="w-[15px] h-[15px]" strokeWidth={1.9} />
          </button>
        ) : (
          <kbd
            className={`hidden xl:inline-flex items-center px-2 py-0.5 rounded-full border text-[10.5px] font-mono font-medium absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none select-none transition-colors duration-150 ${
              searchFocused
                ? 'bg-[#F0FDFA] border-[#147F80]/30 text-[#147F80]'
                : 'bg-white border-[#E5EDF1] text-[#64748B]'
            }`}
            aria-hidden="true"
          >
            Ctrl K
          </kbd>
        )}
      </div>

      <AnimatePresence>
        {searchFocused && (
          <motion.div
            ref={panelRef}
            id="global-topbar-search-panel"
            role="dialog"
            aria-label="Global workspace search"
            style={{
              top: 'calc(100% + 8px)',
              left: `${panelLeftOffset}px`,
            }}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? false : { opacity: 0, y: 4 }}
            transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.18, ease: EASE_OUT }}
            className="absolute w-[360px] md:w-[420px] xl:w-[460px] max-w-[calc(100vw-2rem)] bg-white rounded-xl border border-[#E5EDF1] shadow-[0_18px_42px_-12px_rgba(23,43,58,0.16)] overflow-hidden z-50"
          >
            <div className="px-4 py-2.5 border-b border-[#E5EDF1] bg-[#FAFBFC] flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.07em] text-[#64748B]">
                <Sparkles className="w-3.5 h-3.5 text-[#147F80]" aria-hidden="true" />
                {trimmedQuery ? `Search Results (${filteredResults.length})` : 'Quick Search & Navigation'}
              </span>
              <span className="text-[11px] text-[#94A3B8]">
                {trimmedQuery ? 'Select to navigate' : 'Shortcuts & records'}
              </span>
            </div>

            {trimmedQuery ? (
              <>
                {availableCategories.length > 0 && (
                  <div className="px-3 py-2 border-b border-[#E5EDF1] bg-white flex items-center gap-1 overflow-x-auto sidebar-scroll">
                    <button
                      type="button"
                      onClick={() => setSelectedCategory('All')}
                      className={`px-2.5 py-1 rounded-full text-[11.5px] font-medium whitespace-nowrap transition-colors duration-150 ${
                        selectedCategory === 'All'
                          ? 'bg-[#172B3A] text-white'
                          : 'text-[#64748B] hover:text-[#172B3A] hover:bg-[#F8FAFC]'
                      }`}
                    >
                      All ({enrichedResults.length})
                    </button>
                    {availableCategories.map((cat) => (
                      <button
                        key={cat.name}
                        type="button"
                        onClick={() => setSelectedCategory(cat.name)}
                        className={`px-2.5 py-1 rounded-full text-[11.5px] font-medium whitespace-nowrap transition-colors duration-150 ${
                          selectedCategory === cat.name
                            ? 'bg-[#147F80] text-white'
                            : 'text-[#64748B] hover:text-[#172B3A] hover:bg-[#F8FAFC]'
                        }`}
                      >
                        {cat.name} ({cat.count})
                      </button>
                    ))}
                  </div>
                )}

                {filteredResults.length > 0 ? (
                  <div className="max-h-[340px] overflow-y-auto divide-y divide-[#F1F5F7]">
                    {groupedResults.map(([groupName, items]) => (
                      <div key={groupName} className="py-1.5">
                        <div className="px-4 py-1 flex items-center justify-between">
                          <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                            {groupName}
                          </span>
                          <span className="text-[11px] text-[#94A3B8] tabular-nums">
                            {items.length}
                          </span>
                        </div>
                        <ul>
                          {items.map((res) => {
                            const Icon = res.icon;
                            const flatIdx = flatSelectableItems.indexOf(res);
                            const isHighlighted = flatIdx === activeIndex;

                            return (
                              <li key={`${res.type}-${res.id}`}>
                                <button
                                  type="button"
                                  onClick={() => onSelectResult(res)}
                                  onMouseEnter={() => setActiveIndex(flatIdx)}
                                  className={`w-full px-4 py-2.5 flex items-center gap-3 text-left transition-colors duration-150 ${
                                    isHighlighted ? 'bg-[#F0FDFA]/85' : 'hover:bg-[#F8FAFC]'
                                  }`}
                                >
                                  <div
                                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border transition-colors ${
                                      isHighlighted
                                        ? 'bg-white border-[#147F80]/30 text-[#147F80]'
                                        : 'bg-[#F8FAFC] border-[#E5EDF1] text-[#147F80]'
                                    }`}
                                  >
                                    <Icon className="w-[17px] h-[17px]" strokeWidth={1.85} />
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <p className="text-[13px] font-semibold text-[#172B3A] truncate leading-tight">
                                      {res.title}
                                    </p>
                                    <p className="text-[12px] text-[#64748B] truncate mt-0.5">
                                      {res.subtitle}
                                    </p>
                                  </div>
                                  <span className="text-[11px] font-medium text-[#64748B] bg-[#F1F5F7] px-2 py-0.5 rounded-full shrink-0">
                                    {res.type}
                                  </span>
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="px-5 py-8 text-center">
                    <p className="text-[13px] font-semibold text-[#172B3A]">
                      No matching records found
                    </p>
                    <p className="text-[12px] text-[#64748B] mt-1">
                      No results for &ldquo;{searchQuery}&rdquo;. Try another keyword or identifier.
                    </p>
                  </div>
                )}
              </>
            ) : (
              quickLinks.length > 0 && (
                <div className="p-2 grid grid-cols-1 sm:grid-cols-2 gap-1">
                  {quickLinks.map((item, idx) => {
                    const Icon = item.icon;
                    const isHighlighted = idx === activeIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => {
                          onNavigate(item.path);
                          setSearchFocused(false);
                        }}
                        className={`group px-3 py-2.5 rounded-lg border text-left flex items-center gap-2.5 transition-colors duration-150 ${
                          isHighlighted
                            ? 'bg-[#F0FDFA]/85 border-[#147F80]/25'
                            : 'border-transparent hover:bg-[#F8FAFC] hover:border-[#E5EDF1]'
                        }`}
                      >
                        <div className="w-8 h-8 rounded-lg bg-[#F8FAFC] border border-[#E5EDF1] text-[#147F80] flex items-center justify-center shrink-0">
                          <Icon className="w-[17px] h-[17px]" strokeWidth={1.85} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[12.5px] font-semibold text-[#172B3A] truncate">
                            {item.label}
                          </p>
                          <p className="text-[11.5px] text-[#64748B] truncate">
                            {item.description}
                          </p>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-[#94A3B8] opacity-0 group-hover:opacity-100 group-hover:text-[#147F80] transition-opacity shrink-0" />
                      </button>
                    );
                  })}
                </div>
              )
            )}

            <div className="px-4 py-2 border-t border-[#E5EDF1] bg-[#FAFBFC] flex items-center justify-between text-[11px] text-[#64748B]">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded bg-white border border-[#E5EDF1] font-mono text-[10px]">
                    ↑↓
                  </kbd>
                  Navigate
                </span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded bg-white border border-[#E5EDF1] font-mono text-[10px] inline-flex items-center">
                    <CornerDownLeft className="w-2.5 h-2.5" />
                  </kbd>
                  Select
                </span>
              </div>
              <span className="inline-flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-white border border-[#E5EDF1] font-mono text-[10px]">
                  Esc
                </kbd>
                Close
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
