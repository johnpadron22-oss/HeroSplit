import { useMemo } from 'react';
import { addDays, format, isAfter, startOfWeek, subWeeks } from 'date-fns';
import type { WorkoutLog } from '@/hooks/use-workouts';
import { usePrivacyMode } from '@/contexts/privacy-mode';
import { cn } from '@/lib/utils';

interface ProgressChartProps {
  logs: WorkoutLog[];
}

const WEEKS = 12;
const WEEKDAY_LABELS = ['Mon', '', 'Wed', '', 'Fri', '', ''];

// Minutes trained on a day → fill strength (one accent, four steps).
function level(minutes: number): 0 | 1 | 2 | 3 {
  if (minutes <= 0) return 0;
  if (minutes < 30) return 1;
  if (minutes < 50) return 2;
  return 3;
}

// Shades of the single accent token (DESIGN.md --hero); level 0 is the empty square.
const LEVEL_BG = ['hsl(0 0% 100% / 0.05)', 'hsl(var(--hero) / 0.3)', 'hsl(var(--hero) / 0.6)', 'hsl(var(--hero))'] as const;

/**
 * Training calendar: the last 12 weeks of real workout logs, one square per
 * day (contribution-grid layout). Brightness = minutes trained that day.
 */
export function ProgressChart({ logs }: ProgressChartProps) {
  const { isPrivate } = usePrivacyMode();

  const { columns, monthLabels, workouts, minutes } = useMemo(() => {
    const byDay = new Map<string, number>();
    for (const log of logs) byDay.set(log.date, (byDay.get(log.date) ?? 0) + (log.duration || 0));

    const today = new Date();
    const start = startOfWeek(subWeeks(today, WEEKS - 1), { weekStartsOn: 1 });
    const startKey = format(start, 'yyyy-MM-dd');

    const columns: { key: string; label: string; minutes: number; future: boolean; isToday: boolean }[][] = [];
    const monthLabels: string[] = [];
    let prevMonth = '';
    for (let w = 0; w < WEEKS; w++) {
      const week = [];
      for (let d = 0; d < 7; d++) {
        const day = addDays(start, w * 7 + d);
        const key = format(day, 'yyyy-MM-dd');
        week.push({
          key,
          label: format(day, 'EEE, MMM d'),
          minutes: byDay.get(key) ?? 0,
          future: isAfter(day, today),
          isToday: key === format(today, 'yyyy-MM-dd'),
        });
      }
      const month = format(addDays(start, w * 7), 'MMM');
      monthLabels.push(month !== prevMonth ? month : '');
      prevMonth = month;
      columns.push(week);
    }

    const inRange = logs.filter((l) => l.date >= startKey);
    return {
      columns,
      monthLabels,
      workouts: inRange.length,
      minutes: inRange.reduce((s, l) => s + (l.duration || 0), 0),
    };
  }, [logs]);

  return (
    <div className="space-y-4 max-w-xl">
      <p className="text-sm text-muted-foreground">
        {workouts === 0 ? (
          'No workouts in the last 12 weeks yet. Your next session lights up today’s square.'
        ) : (
          <>
            <span className="font-display font-bold text-foreground tabular-nums">{isPrivate ? '•••' : workouts}</span>{' '}
            workouts ·{' '}
            <span className="font-display font-bold text-foreground tabular-nums">{isPrivate ? '•••' : minutes}</span>{' '}
            min in the last 12 weeks
          </>
        )}
      </p>

      <div className="flex gap-2">
        <div className="grid grid-rows-[auto_repeat(7,minmax(0,1fr))] gap-1 text-[10px] text-muted-foreground">
          <span aria-hidden className="h-3" />
          {WEEKDAY_LABELS.map((d, i) => (
            <span key={i} className="flex items-center leading-none">{d}</span>
          ))}
        </div>

        <div className="grid flex-1 gap-1" style={{ gridTemplateColumns: `repeat(${WEEKS}, minmax(0, 1fr))` }}>
          {columns.map((week, w) => (
            <div key={w} className="grid grid-rows-[auto_repeat(7,minmax(0,1fr))] gap-1">
              <span className="h-3 text-[10px] leading-3 text-muted-foreground whitespace-nowrap">{monthLabels[w]}</span>
              {week.map((day) => {
                const lvl = level(day.minutes);
                const text = day.minutes
                  ? `${day.label}: ${isPrivate ? 'trained' : `${day.minutes} min`}`
                  : `${day.label}: rest`;
                return (
                  <div
                    key={day.key}
                    role="img"
                    aria-label={day.future ? undefined : text}
                    aria-hidden={day.future || undefined}
                    title={day.future ? undefined : text}
                    style={{ backgroundColor: LEVEL_BG[isPrivate && lvl > 0 ? 2 : lvl] }}
                    className={cn(
                      'aspect-square w-full rounded-sm',
                      day.future && 'opacity-0',
                      day.isToday && 'ring-1 ring-foreground/70 ring-offset-1 ring-offset-card',
                    )}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {!isPrivate && (
        <div className="flex items-center justify-end gap-1.5 text-[10px] text-muted-foreground" aria-hidden>
          <span>Less</span>
          {LEVEL_BG.map((c) => <span key={c} className="size-2.5 rounded-sm" style={{ backgroundColor: c }} />)}
          <span>More</span>
        </div>
      )}
    </div>
  );
}
