import { useState } from 'react';
import { Clock, Pencil, Plus, Scissors, Trash2 } from 'lucide-react';
import type { Service } from '../../types';
import { useStore } from '../../store/AppStore';
import { useUi } from '../../store/UiContext';
import { formatDurationLabel } from '../../lib/date';
import { formatPrice } from '../../lib/format';
import { Toggle } from '../../components/admin/Toggle';
import { ServiceFormModal } from '../../components/admin/ServiceFormModal';
import { imagePath } from '../../data/images';

export function ServicesPage() {
  const { services, bookings, deleteService, updateService } = useStore();
  const { toast, confirm } = useUi();

  const [modal, setModal] = useState<{ service: Service | null; key: number } | null>(null);
  const [modalKey, setModalKey] = useState(0);

  const activeCount = services.filter((service) => service.isActive).length;

  const openCreate = () => {
    setModalKey((previous) => previous + 1);
    setModal({ service: null, key: modalKey + 1 });
  };

  const openEdit = (service: Service) => {
    setModalKey((previous) => previous + 1);
    setModal({ service, key: modalKey + 1 });
  };

  const handleToggle = (service: Service, checked: boolean) => {
    updateService(service.id, { isActive: checked });
    toast(
      checked ? `Услуга «${service.name}» снова доступна на сайте` : `Услуга «${service.name}» скрыта с сайта`,
      'info',
    );
  };

  const handleDelete = async (service: Service) => {
    const related = bookings.filter((booking) => booking.serviceId === service.id).length;
    const ok = await confirm({
      title: 'Удалить услугу?',
      message: (
        <>
          <strong>{service.name}</strong> · {formatPrice(service.price)} · {formatDurationLabel(service.duration)}
          <br />
          {related > 0
            ? `Услуга удалится из прайса. В истории уже созданных записей (${related} шт.) название, цена и длительность сохранятся.`
            : 'Услуга удалится из прайса и станет недоступна для онлайн-записи.'}
        </>
      ),
      confirmLabel: 'Удалить услугу',
      cancelLabel: 'Оставить',
      tone: 'danger',
    });
    if (!ok) return;
    deleteService(service.id);
    toast(`Услуга «${service.name}» удалена`, 'info');
  };

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <h2 className="adm-page-title">
            Услуги <span className="adm-count-pill">{services.length}</span>
          </h2>
          <p className="adm-page-subtitle">
            Прайс-лист сайта: стоимость, длительность и обложки карточек. Активных услуг: {activeCount} из{' '}
            {services.length}.
          </p>
        </div>
        <div className="adm-page-head-actions">
          <button type="button" className="adm-btn adm-btn--primary" onClick={openCreate}>
            <Plus size={17} />
            Добавить услугу
          </button>
        </div>
      </div>

      {services.length === 0 ? (
        <div className="adm-card adm-empty">
          <span className="adm-empty-icon">
            <Scissors size={26} />
          </span>
          <strong>Услуг пока нет</strong>
          <p>Добавьте первую услугу: название, цену и длительность. Она сразу появится на сайте.</p>
          <div className="adm-empty-actions">
            <button type="button" className="adm-btn adm-btn--primary" onClick={openCreate}>
              <Plus size={16} />
              Добавить услугу
            </button>
          </div>
        </div>
      ) : (
        <div className="adm-entity-list">
          {services.map((service) => {
            const usageCount = bookings.filter(
              (booking) => booking.serviceId === service.id && booking.status !== 'cancelled',
            ).length;
            return (
              <article className={`adm-entity adm-entity--service ${service.isActive ? '' : 'is-hidden'}`} key={service.id}>
                <div className="adm-entity-media">
                  <img src={imagePath(service.image)} alt={service.name} loading="lazy" />
                  {service.badge && <span className="adm-entity-badge">{service.badge}</span>}
                </div>

                <div className="adm-entity-main">
                  <div className="adm-entity-title-row">
                    <h3>{service.name}</h3>
                    <span className="adm-tag">{service.category}</span>
                    {!service.isActive && <span className="adm-tag adm-tag--muted">Скрыта с сайта</span>}
                  </div>
                  <p className="adm-entity-desc">{service.description}</p>
                  <div className="adm-entity-meta">
                    <span>
                      <Clock size={14} />
                      {formatDurationLabel(service.duration)}
                    </span>
                    <span>Записей: {usageCount}</span>
                  </div>
                </div>

                <div className="adm-entity-price">
                  <span>Стоимость</span>
                  <strong>{formatPrice(service.price)}</strong>
                </div>

                <div className="adm-entity-toggle">
                  <Toggle
                    checked={service.isActive}
                    onChange={(checked) => handleToggle(service, checked)}
                    label={`${service.name}: показывать на сайте`}
                  />
                  <span>{service.isActive ? 'На сайте' : 'Скрыта'}</span>
                </div>

                <div className="adm-entity-actions">
                  <button
                    type="button"
                    className="adm-btn adm-btn--outline adm-btn--icon"
                    onClick={() => openEdit(service)}
                    aria-label={`Редактировать услугу ${service.name}`}
                    title="Редактировать"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    className="adm-btn adm-btn--danger-soft adm-btn--icon"
                    onClick={() => void handleDelete(service)}
                    aria-label={`Удалить услугу ${service.name}`}
                    title="Удалить"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {modal && (
        <ServiceFormModal key={modal.key} service={modal.service} onClose={() => setModal(null)} />
      )}
    </div>
  );
}
