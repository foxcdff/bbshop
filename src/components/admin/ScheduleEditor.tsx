import type { DaySchedule } from '../../types';
import { WEEKDAYS_FULL, WEEKDAYS_SHORT, minutesToTime } from '../../lib/date';
import { Toggle } from './Toggle';

export const SCHEDULE_TIME_OPTIONS: string[] = Array.from({ length: 31 }, (_, index) => minutesToTime(8 * 60 + index * 30));
const START_OPTIONS = SCHEDULE_TIME_OPTIONS.slice(0, -1);
const END_OPTIONS = SCHEDULE_TIME_OPTIONS.slice(1);

interface ScheduleEditorProps {
  value: DaySchedule[];
  onChange: (next: DaySchedule[]) => void;
  idPrefix: string;
}

/** Редактор недельного графика: 7 дней, переключатель рабочего дня и время начала/окончания. */
export function ScheduleEditor({ value, onChange, idPrefix }: ScheduleEditorProps) {
  const updateDay = (index: number, patch: Partial<DaySchedule>) => {
    onChange(value.map((day, dayIndex) => (dayIndex === index ? { ...day, ...patch } : day)));
  };

  return (
    <div className="adm-schedule">
      <div className="adm-schedule-head" aria-hidden="true">
        <span>День</span>
        <span>Рабочий</span>
        <span>Начало</span>
        <span />
        <span>Окончание</span>
      </div>
      {value.map((day, index) => (
        <div className={`adm-schedule-row ${day.enabled ? '' : 'is-off'}`} key={WEEKDAYS_FULL[index]}>
          <span className="adm-schedule-day">
            <strong>{WEEKDAYS_SHORT[index]}</strong>
            <span>{WEEKDAYS_FULL[index]}</span>
          </span>
          <Toggle
            checked={day.enabled}
            onChange={(checked) => updateDay(index, { enabled: checked })}
            label={`${WEEKDAYS_FULL[index]} — рабочий день`}
          />
          <select
            className="adm-select adm-select--sm"
            value={day.start}
            disabled={!day.enabled}
            aria-label={`${WEEKDAYS_FULL[index]}: время начала`}
            onChange={(event) => {
              const start = event.target.value;
              const patch: Partial<DaySchedule> = { start };
              if (start >= day.end) patch.end = SCHEDULE_TIME_OPTIONS[Math.min(SCHEDULE_TIME_OPTIONS.length - 1, SCHEDULE_TIME_OPTIONS.indexOf(start) + 1)];
              updateDay(index, patch);
            }}
          >
            {START_OPTIONS.map((time) => (
              <option key={time} value={time}>
                {time}
              </option>
            ))}
          </select>
          <span className="adm-schedule-dash" aria-hidden="true">
            —
          </span>
          <select
            className="adm-select adm-select--sm"
            value={day.end}
            disabled={!day.enabled}
            aria-label={`${WEEKDAYS_FULL[index]}: время окончания`}
            onChange={(event) => updateDay(index, { end: event.target.value })}
          >
            {END_OPTIONS.filter((time) => time > day.start).map((time) => (
              <option key={time} value={time}>
                {time}
              </option>
            ))}
          </select>
        </div>
      ))}
      <p className="adm-schedule-note" id={`${idPrefix}-note`}>
        Время указано местное (Астана, UTC+5). Запись создаётся с шагом 30 минут и только в пределах смены.
      </p>
    </div>
  );
}
