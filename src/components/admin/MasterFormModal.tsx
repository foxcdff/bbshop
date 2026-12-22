import { useState, type FormEvent } from 'react';
import { Check, Image as ImageIcon } from 'lucide-react';
import type { DaySchedule, Master } from '../../types';
import { useStore } from '../../store/AppStore';
import { useUi } from '../../store/UiContext';
import { MASTER_PHOTO_OPTIONS } from '../../data/images';
import { formatExperience } from '../../lib/date';
import { Modal } from '../ui/Modal';
import { Toggle } from './Toggle';
import { ScheduleEditor } from './ScheduleEditor';

interface MasterFormModalProps {
  master?: Master | null;
  onClose: () => void;
}

interface FormErrors {
  name?: string;
  role?: string;
  experience?: string;
  bio?: string;
  specialties?: string;
  schedule?: string;
}

function defaultSchedule(): DaySchedule[] {
  return Array.from({ length: 7 }, (_, index) => ({
    enabled: index !== 6,
    start: '10:00',
    end: '22:00',
  }));
}

function cloneSchedule(schedule: DaySchedule[]): DaySchedule[] {
  return schedule.map((day) => ({ ...day }));
}

export function MasterFormModal({ master, onClose }: MasterFormModalProps) {
  const { addMaster, updateMaster } = useStore();
  const { toast } = useUi();
  const isEdit = Boolean(master);

  const [name, setName] = useState(master?.name ?? '');
  const [role, setRole] = useState(master?.role ?? 'Барбер');
  const [experience, setExperience] = useState(master ? String(master.experience) : '3');
  const [bio, setBio] = useState(master?.bio ?? '');
  const [photo, setPhoto] = useState(master?.photo ?? MASTER_PHOTO_OPTIONS[0].src);
  const [specialtiesInput, setSpecialtiesInput] = useState(master?.specialties.join(', ') ?? '');
  const [schedule, setSchedule] = useState<DaySchedule[]>(() =>
    master ? cloneSchedule(master.schedule) : defaultSchedule(),
  );
  const [onlineEnabled, setOnlineEnabled] = useState(master?.onlineEnabled ?? true);
  const [errors, setErrors] = useState<FormErrors>({});

  const experienceNumber = Number(experience);
  const workingDays = schedule.filter((day) => day.enabled).length;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const next: FormErrors = {};
    if (name.trim().length < 2) next.name = 'Введите имя мастера (минимум 2 символа)';
    if (role.trim().length < 2) next.role = 'Укажите должность, например «Барбер»';
    if (!Number.isFinite(experienceNumber) || experienceNumber < 0 || experienceNumber > 50) {
      next.experience = 'Стаж — целое число от 0 до 50 лет';
    }
    if (bio.trim().length < 10) next.bio = 'Расскажите о мастере (минимум 10 символов)';
    const specialties = specialtiesInput
      .split(/[,;]/)
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 8);
    if (specialties.length === 0) next.specialties = 'Добавьте хотя бы одну специализацию через запятую';
    if (workingDays === 0) next.schedule = 'Выберите хотя бы один рабочий день';
    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }

    const payload = {
      name: name.trim(),
      role: role.trim(),
      experience: Math.round(experienceNumber),
      bio: bio.trim(),
      photo,
      specialties,
      schedule: cloneSchedule(schedule),
      onlineEnabled,
    };

    if (master) {
      updateMaster(master.id, payload);
      toast(`Данные мастера ${payload.name} обновлены`, 'success');
    } else {
      addMaster(payload);
      toast(`Мастер ${payload.name} добавлен в команду`, 'success');
    }
    onClose();
  };

  return (
    <Modal
      onClose={onClose}
      size="lg"
      title={isEdit ? `Редактировать мастера · ${master?.name ?? ''}` : 'Новый мастер'}
      subtitle={
        isEdit
          ? 'Изменения графика и статуса онлайн-записи сразу отразятся на сайте и в календаре.'
          : 'Заполните профиль, выберите фото и настройте рабочую неделю мастера.'
      }
      footer={
        <div className="adm-modal-actions adm-modal-actions--between">
          <span className="adm-modal-hint">
            {Number.isFinite(experienceNumber) && experienceNumber >= 0
              ? `${formatExperience(Math.round(experienceNumber))} · рабочих дней: ${workingDays}`
              : 'Укажите стаж и график'}
          </span>
          <div className="adm-modal-actions">
            <button type="button" className="adm-btn adm-btn--outline" onClick={onClose}>
              Отмена
            </button>
            <button type="submit" form="master-form" className="adm-btn adm-btn--primary">
              <Check size={16} />
              {isEdit ? 'Сохранить изменения' : 'Добавить мастера'}
            </button>
          </div>
        </div>
      }
    >
      <form id="master-form" className="adm-form" onSubmit={handleSubmit} noValidate>
        <div className="adm-form-grid">
          <label className={`adm-field ${errors.name ? 'has-error' : ''}`}>
            <span className="adm-label">
              Имя мастера <i>*</i>
            </span>
            <input
              className="adm-input"
              type="text"
              value={name}
              placeholder="Например, Артём"
              autoFocus
              onChange={(event) => {
                setName(event.target.value);
                if (errors.name) setErrors((previous) => ({ ...previous, name: undefined }));
              }}
            />
            {errors.name && <span className="adm-error">{errors.name}</span>}
          </label>

          <label className={`adm-field ${errors.role ? 'has-error' : ''}`}>
            <span className="adm-label">
              Должность <i>*</i>
            </span>
            <input
              className="adm-input"
              type="text"
              value={role}
              placeholder="Барбер / Старший барбер"
              onChange={(event) => {
                setRole(event.target.value);
                if (errors.role) setErrors((previous) => ({ ...previous, role: undefined }));
              }}
            />
            {errors.role ? (
              <span className="adm-error">{errors.role}</span>
            ) : (
              <span className="adm-duration-presets">
                {['Барбер', 'Старший барбер', 'Топ-барбер'].map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={`adm-mini-chip ${role === item ? 'is-active' : ''}`}
                    onClick={() => {
                      setRole(item);
                      setErrors((previous) => ({ ...previous, role: undefined }));
                    }}
                  >
                    {item}
                  </button>
                ))}
              </span>
            )}
          </label>

          <label className={`adm-field ${errors.experience ? 'has-error' : ''}`}>
            <span className="adm-label">
              Стаж, лет <i>*</i>
            </span>
            <input
              className="adm-input"
              type="number"
              inputMode="numeric"
              min={0}
              max={50}
              step={1}
              value={experience}
              placeholder="3"
              onChange={(event) => {
                setExperience(event.target.value);
                if (errors.experience) setErrors((previous) => ({ ...previous, experience: undefined }));
              }}
            />
            {errors.experience ? (
              <span className="adm-error">{errors.experience}</span>
            ) : (
              <span className="adm-hint">На сайте отображается как «{formatExperience(Math.max(0, Math.round(experienceNumber) || 0))}»</span>
            )}
          </label>

          <label className={`adm-field ${errors.specialties ? 'has-error' : ''}`}>
            <span className="adm-label">
              Специализации <i>*</i>
            </span>
            <input
              className="adm-input"
              type="text"
              value={specialtiesInput}
              placeholder="Классические стрижки, Переходы, Опасная бритва"
              onChange={(event) => {
                setSpecialtiesInput(event.target.value);
                if (errors.specialties) setErrors((previous) => ({ ...previous, specialties: undefined }));
              }}
            />
            {errors.specialties ? (
              <span className="adm-error">{errors.specialties}</span>
            ) : (
              <span className="adm-hint">Перечислите через запятую — на сайте покажем их тегами</span>
            )}
          </label>

          <label className={`adm-field adm-field--full ${errors.bio ? 'has-error' : ''}`}>
            <span className="adm-label">
              О мастере <i>*</i>
            </span>
            <textarea
              className="adm-textarea"
              rows={3}
              value={bio}
              placeholder="Опыт, стиль работы, сильные стороны и подход к клиентам"
              onChange={(event) => {
                setBio(event.target.value);
                if (errors.bio) setErrors((previous) => ({ ...previous, bio: undefined }));
              }}
            />
            {errors.bio && <span className="adm-error">{errors.bio}</span>}
          </label>

          <div className="adm-field adm-field--full">
            <span className="adm-label">
              <ImageIcon size={14} /> Фотография мастера
            </span>
            <div className="adm-image-picker adm-image-picker--masters" role="radiogroup" aria-label="Выбор фотографии мастера">
              {MASTER_PHOTO_OPTIONS.map((option) => {
                const selected = photo === option.src;
                return (
                  <button
                    key={option.src}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`adm-image-option adm-image-option--portrait ${selected ? 'is-selected' : ''}`}
                    onClick={() => setPhoto(option.src)}
                    title={option.label}
                  >
                    <img src={option.src} alt={option.label} loading="lazy" />
                    <span>{option.label}</span>
                    {selected && (
                      <i className="adm-image-check" aria-hidden="true">
                        <Check size={12} strokeWidth={3} />
                      </i>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="adm-field adm-field--full">
            <span className="adm-label">
              График работы <i>*</i>
            </span>
            <ScheduleEditor
              value={schedule}
              idPrefix="master-schedule"
              onChange={(next) => {
                setSchedule(next);
                if (errors.schedule) setErrors((previous) => ({ ...previous, schedule: undefined }));
              }}
            />
            {errors.schedule && <span className="adm-error">{errors.schedule}</span>}
          </div>

          <div className="adm-field adm-field--full">
            <span className="adm-label">Онлайн-запись</span>
            <div className="adm-toggle-row">
              <Toggle
                checked={onlineEnabled}
                onChange={setOnlineEnabled}
                label="Разрешить онлайн-запись к мастеру"
              />
              <span>
                <strong>{onlineEnabled ? 'Мастер доступен для онлайн-записи' : 'Онлайн-запись временно отключена'}</strong>
                <small>
                  {onlineEnabled
                    ? 'Клиент может выбрать мастера на сайте, а свободные слоты считаются по его графику'
                    : 'Мастер скрыт из выбора на сайте; администратор по-прежнему может записывать к нему вручную'}
                </small>
              </span>
            </div>
          </div>
        </div>
      </form>
    </Modal>
  );
}
