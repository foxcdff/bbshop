import { useState, type FormEvent } from 'react';
import { Check, Clock, Image as ImageIcon } from 'lucide-react';
import type { Service } from '../../types';
import { useStore } from '../../store/AppStore';
import { useUi } from '../../store/UiContext';
import { CATEGORY_IMAGE, SERVICE_CATEGORIES, SERVICE_IMAGE_OPTIONS } from '../../data/images';
import { formatDurationLabel } from '../../lib/date';
import { formatPrice } from '../../lib/format';
import { Modal } from '../ui/Modal';
import { Toggle } from './Toggle';

interface ServiceFormModalProps {
  service?: Service | null;
  onClose: () => void;
}

interface FormErrors {
  name?: string;
  price?: string;
  duration?: string;
  description?: string;
}

const DURATION_PRESETS = [30, 45, 60, 90, 120];

export function ServiceFormModal({ service, onClose }: ServiceFormModalProps) {
  const { addService, updateService } = useStore();
  const { toast } = useUi();
  const isEdit = Boolean(service);

  const [name, setName] = useState(service?.name ?? '');
  const [category, setCategory] = useState(service?.category ?? SERVICE_CATEGORIES[0]);
  const [price, setPrice] = useState(service ? String(service.price) : '');
  const [duration, setDuration] = useState(service ? String(service.duration) : '60');
  const [description, setDescription] = useState(service?.description ?? '');
  const [badge, setBadge] = useState(service?.badge ?? '');
  const [image, setImage] = useState(service?.image ?? CATEGORY_IMAGE[SERVICE_CATEGORIES[0]] ?? SERVICE_IMAGE_OPTIONS[0].src);
  const [isActive, setIsActive] = useState(service?.isActive ?? true);
  const [errors, setErrors] = useState<FormErrors>({});

  const priceNumber = Number(price.replace(/\s/g, '').replace(',', '.'));
  const durationNumber = Number(duration);

  const handleCategoryChange = (nextCategory: string) => {
    const previousDefault = CATEGORY_IMAGE[category];
    setCategory(nextCategory);
    if (!service && (image === previousDefault || !image) && CATEGORY_IMAGE[nextCategory]) {
      setImage(CATEGORY_IMAGE[nextCategory]);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const next: FormErrors = {};
    if (name.trim().length < 2) next.name = 'Введите название услуги (минимум 2 символа)';
    if (!price.trim() || !Number.isFinite(priceNumber) || priceNumber <= 0) {
      next.price = 'Укажите цену больше нуля';
    } else if (priceNumber > 10_000_000) {
      next.price = 'Слишком большая сумма для демо-прайса';
    }
    if (!Number.isFinite(durationNumber) || durationNumber < 15 || durationNumber > 480) {
      next.duration = 'Длительность — от 15 до 480 минут';
    }
    if (description.trim().length < 10) next.description = 'Опишите услугу (минимум 10 символов)';
    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }

    const payload = {
      name: name.trim(),
      description: description.trim(),
      price: Math.round(priceNumber),
      duration: Math.round(durationNumber),
      category,
      image,
      isActive,
      badge: badge.trim() || undefined,
    };

    if (service) {
      updateService(service.id, payload);
      toast(`Услуга «${payload.name}» обновлена`, 'success');
    } else {
      addService(payload);
      toast(`Услуга «${payload.name}» добавлена`, 'success');
    }
    onClose();
  };

  return (
    <Modal
      onClose={onClose}
      size="lg"
      title={isEdit ? 'Редактировать услугу' : 'Новая услуга'}
      subtitle={
        isEdit
          ? 'Изменения цены и длительности применятся к новым записям, история визитов сохранится.'
          : 'Услуга появится на сайте и станет доступна для онлайн-записи.'
      }
      footer={
        <div className="adm-modal-actions adm-modal-actions--between">
          <span className="adm-modal-hint">
            {Number.isFinite(priceNumber) && priceNumber > 0 && Number.isFinite(durationNumber) && durationNumber > 0
              ? `${formatPrice(priceNumber)} · ${formatDurationLabel(durationNumber)}`
              : 'Заполните стоимость и длительность'}
          </span>
          <div className="adm-modal-actions">
            <button type="button" className="adm-btn adm-btn--outline" onClick={onClose}>
              Отмена
            </button>
            <button type="submit" form="service-form" className="adm-btn adm-btn--primary">
              <Check size={16} />
              {isEdit ? 'Сохранить изменения' : 'Добавить услугу'}
            </button>
          </div>
        </div>
      }
    >
      <form id="service-form" className="adm-form" onSubmit={handleSubmit} noValidate>
        <div className="adm-form-grid">
          <label className={`adm-field ${errors.name ? 'has-error' : ''}`}>
            <span className="adm-label">
              Название услуги <i>*</i>
            </span>
            <input
              className="adm-input"
              type="text"
              value={name}
              placeholder="Например, Мужская стрижка"
              autoFocus
              onChange={(event) => {
                setName(event.target.value);
                if (errors.name) setErrors((previous) => ({ ...previous, name: undefined }));
              }}
            />
            {errors.name && <span className="adm-error">{errors.name}</span>}
          </label>

          <label className="adm-field">
            <span className="adm-label">Категория</span>
            <select
              className="adm-select"
              value={category}
              onChange={(event) => handleCategoryChange(event.target.value)}
            >
              {SERVICE_CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
              {!SERVICE_CATEGORIES.includes(category as (typeof SERVICE_CATEGORIES)[number]) && (
                <option value={category}>{category}</option>
              )}
            </select>
          </label>

          <label className={`adm-field ${errors.price ? 'has-error' : ''}`}>
            <span className="adm-label">
              Цена, ₸ <i>*</i>
            </span>
            <div className="adm-input-suffix">
              <input
                className="adm-input"
                type="number"
                inputMode="numeric"
                min={0}
                step={500}
                value={price}
                placeholder="5000"
                onChange={(event) => {
                  setPrice(event.target.value);
                  if (errors.price) setErrors((previous) => ({ ...previous, price: undefined }));
                }}
              />
              <span>₸</span>
            </div>
            {errors.price ? (
              <span className="adm-error">{errors.price}</span>
            ) : (
              <span className="adm-hint">Отображается на сайте и в карточке записи</span>
            )}
          </label>

          <label className={`adm-field ${errors.duration ? 'has-error' : ''}`}>
            <span className="adm-label">
              Длительность, мин <i>*</i>
            </span>
            <div className="adm-input-suffix">
              <input
                className="adm-input"
                type="number"
                inputMode="numeric"
                min={15}
                max={480}
                step={5}
                value={duration}
                placeholder="60"
                onChange={(event) => {
                  setDuration(event.target.value);
                  if (errors.duration) setErrors((previous) => ({ ...previous, duration: undefined }));
                }}
              />
              <span>
                <Clock size={14} />
              </span>
            </div>
            {errors.duration ? (
              <span className="adm-error">{errors.duration}</span>
            ) : (
              <span className="adm-duration-presets">
                {DURATION_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className={`adm-mini-chip ${durationNumber === preset ? 'is-active' : ''}`}
                    onClick={() => {
                      setDuration(String(preset));
                      setErrors((previous) => ({ ...previous, duration: undefined }));
                    }}
                  >
                    {preset} мин
                  </button>
                ))}
              </span>
            )}
          </label>

          <label className={`adm-field adm-field--full ${errors.description ? 'has-error' : ''}`}>
            <span className="adm-label">
              Описание <i>*</i>
            </span>
            <textarea
              className="adm-textarea"
              rows={3}
              value={description}
              placeholder="Что входит в услугу и чем она полезна клиенту"
              onChange={(event) => {
                setDescription(event.target.value);
                if (errors.description) setErrors((previous) => ({ ...previous, description: undefined }));
              }}
            />
            {errors.description && <span className="adm-error">{errors.description}</span>}
          </label>

          <label className="adm-field">
            <span className="adm-label">
              Бейдж на карточке <small>необязательно</small>
            </span>
            <input
              className="adm-input"
              type="text"
              value={badge}
              maxLength={16}
              placeholder="Например, Хит"
              onChange={(event) => setBadge(event.target.value)}
            />
            <span className="adm-duration-presets">
              {['Хит', 'Новинка', 'Выгодно'].map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`adm-mini-chip ${badge === item ? 'is-active' : ''}`}
                  onClick={() => setBadge((previous) => (previous === item ? '' : item))}
                >
                  {item}
                </button>
              ))}
            </span>
          </label>

          <div className="adm-field">
            <span className="adm-label">Показ на сайте</span>
            <div className="adm-toggle-row">
              <Toggle
                checked={isActive}
                onChange={setIsActive}
                label="Показывать услугу на сайте и в онлайн-записи"
              />
              <span>
                <strong>{isActive ? 'Услуга активна' : 'Услуга скрыта'}</strong>
                <small>
                  {isActive
                    ? 'Клиенты видят её в прайсе и могут записаться'
                    : 'Не отображается на сайте; старые записи сохранятся'}
                </small>
              </span>
            </div>
          </div>

          <div className="adm-field adm-field--full">
            <span className="adm-label">
              <ImageIcon size={14} /> Обложка услуги
            </span>
            <div className="adm-image-picker" role="radiogroup" aria-label="Выбор обложки услуги">
              {SERVICE_IMAGE_OPTIONS.map((option) => {
                const selected = image === option.src;
                return (
                  <button
                    key={option.src}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`adm-image-option ${selected ? 'is-selected' : ''}`}
                    onClick={() => setImage(option.src)}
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
        </div>
      </form>
    </Modal>
  );
}
