import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Lock, Ban } from 'lucide-react';

interface AvailabilityCalendarProps {
  bookedDates: string[];
  blockedDates: string[];
  selectedCheckIn?: string;
  selectedCheckOut?: string;
  onToggleBlockDate?: (dateStr: string) => void;
  compact?: boolean;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const toDateStr = (year: number, monthIdx: number, day: number): string => {
  const m = String(monthIdx + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
};

export const AvailabilityCalendar: React.FC<AvailabilityCalendarProps> = ({
  bookedDates,
  blockedDates,
  selectedCheckIn,
  selectedCheckOut,
  onToggleBlockDate,
  compact = false
}) => {
  const today = new Date();
  const todayStr = toDateStr(today.getFullYear(), today.getMonth(), today.getDate());
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  const bookedSet = useMemo(() => new Set(bookedDates), [bookedDates]);
  const blockedSet = useMemo(() => new Set(blockedDates), [blockedDates]);

  const cells = useMemo(() => {
    const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const items: (null | { day: number; dateStr: string })[] = [];
    for (let i = 0; i < firstDayOfWeek; i++) items.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      items.push({ day: d, dateStr: toDateStr(viewYear, viewMonth, d) });
    }
    return items;
  }, [viewYear, viewMonth]);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <div className={`rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 ${compact ? 'p-3' : 'p-4'} space-y-3`}>
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={handlePrevMonth}
          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
          aria-label="Previous month"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
        <span className="text-xs font-extrabold text-slate-900 dark:text-white">
          {MONTH_NAMES[viewMonth]} {viewYear}
        </span>
        <button
          type="button"
          onClick={handleNextMonth}
          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
          aria-label="Next month"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((wd) => (
          <div key={wd} className="text-[10px] font-bold text-slate-400 py-0.5">
            {wd}
          </div>
        ))}

        {cells.map((cell, idx) => {
          if (!cell) return <div key={`empty_${idx}`} />;
          const isPast = cell.dateStr < todayStr;
          const isBooked = bookedSet.has(cell.dateStr);
          const isBlocked = blockedSet.has(cell.dateStr);
          const isSelectedEdge = cell.dateStr === selectedCheckIn || cell.dateStr === selectedCheckOut;
          const isInSelectedRange = Boolean(
            selectedCheckIn &&
            selectedCheckOut &&
            cell.dateStr > selectedCheckIn &&
            cell.dateStr < selectedCheckOut
          );

          let cellStyle = 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 border-emerald-200/70 dark:border-emerald-900';
          if (isBooked) {
            cellStyle = 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-800';
          } else if (isBlocked) {
            cellStyle = 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-800';
          } else if (isSelectedEdge) {
            cellStyle = 'bg-emerald-600 text-white border-emerald-700 font-black';
          } else if (isInSelectedRange) {
            cellStyle = 'bg-emerald-200 dark:bg-emerald-900/60 text-emerald-950 dark:text-emerald-100 border-emerald-300 dark:border-emerald-700';
          } else if (isPast) {
            cellStyle = 'bg-slate-50 dark:bg-slate-800/40 text-slate-400 border-slate-200/50 dark:border-slate-800';
          }

          const clickable = Boolean(onToggleBlockDate && !isBooked && !isPast);

          return (
            <button
              key={cell.dateStr}
              type="button"
              disabled={!clickable}
              onClick={() => clickable && onToggleBlockDate?.(cell.dateStr)}
              title={
                isBooked
                  ? `${cell.dateStr} — Reserved / Locked (prevents double booking)`
                  : isBlocked
                  ? `${cell.dateStr} — Blocked by Host${clickable ? ' (click to unblock)' : ''}`
                  : isPast
                  ? `${cell.dateStr} — Past date`
                  : `${cell.dateStr} — Available${clickable ? ' (click to block)' : ''}`
              }
              className={`relative rounded-lg border text-[10px] font-semibold flex flex-col items-center justify-center ${compact ? 'h-7' : 'h-9'} transition ${cellStyle} ${
                clickable ? 'cursor-pointer hover:ring-2 hover:ring-emerald-400' : 'cursor-default'
              }`}
            >
              <span>{cell.day}</span>
              {isBooked && <Lock className="w-2.5 h-2.5 absolute bottom-0.5 right-0.5 opacity-80" />}
              {!isBooked && isBlocked && <Ban className="w-2.5 h-2.5 absolute bottom-0.5 right-0.5 opacity-80" />}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-3 pt-1 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-500 dark:text-slate-400">
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded bg-emerald-100 border border-emerald-300 dark:bg-emerald-950/60 dark:border-emerald-800" />
          Available
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded bg-rose-100 border border-rose-300 dark:bg-rose-950/60 dark:border-rose-800" />
          Reserved / Locked
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded bg-amber-100 border border-amber-300 dark:bg-amber-950/60 dark:border-amber-800" />
          Host Blocked
        </span>
        {onToggleBlockDate && (
          <span className="ml-auto text-[10px] italic text-slate-400">Click available/blocked day to toggle</span>
        )}
      </div>
    </div>
  );
};
