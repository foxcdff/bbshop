import { useState } from 'react';
import { CalendarClock, Clock3, Pencil, Plus, Trash2, UserRound } from 'lucide-react';
import type { Master } from '../../types';
import { useStore } from '../../store/AppStore';
import { useUi } from '../../store/UiContext';
import { formatExperience, todayISO } from '../../lib/date';
import { formatWorkingHours } from '../../lib/format';
import { Toggle } from '../../components/admin/Toggle';
import { MasterFormModal } from '../../components/admin/MasterFormModal';
import { imagePath } from '../../data/images';

export function MastersPage() {
  const { masters, bookings, deleteMaster, updateMaster } = useStore();
  const { toast, confirm } = useUi();
  const today = todayISO();

  const [modal, setModal] = useState<{ master: Master | null; key: number } | null>(null);
  const [modalKey, setModalKey] = useState(0);

  const onlineCount = masters.filter((master) => master.onlineEnabled).length;

  const openModal = (master: Master | null) => {
    const nextKey = modalKey + 1;
    setModalKey(nextKey);
    setModal({ master, key: nextKey });
  };

  const handleToggle = (master: Master, checked: boolean) => {
    updateMaster(master.id, { onlineEnabled: checked });
    toast(
      checked
        ? `${master.name} снова доступен для онлайн-записи`
        : `${master.name} временно отключён от онлайн-записи`,
      'info',
    );
  };

  const handleDelete = async (master: Master) => {
    const activeCount = bookings.filter(
      (booking) => booking.masterId === master.id && booking.status !== 'cancelled' && booking.date >= today,
    ).length;
    const ok = await confirm({
      title: 'Удалить мастера?',
      message: (
        <>
          <strong>
            {master.name} — {master.role.toLowerCase()}
          </strong>
          <br />
          {activeCount > 0
            ? `У мастера ${activeCount} активных записей. Они останутся в расписании и истории с прежним именем мастера, но новые онлайн-записи к нему будут недоступны.`
            : 'Мастер исчезнет с сайта и из выбора при онлайн-записи. История визитов сохранится.'}
        </>
      ),
      confirmLabel: 'Удалить мастера',
      cancelLabel: 'Оставить',
      tone: 'danger',
    });
    if (!ok) return;
    deleteMaster(master.id);
    toast(`Мастер ${master.name} удалён из команды`, 'info');
  };

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <h2 className="adm-page-title">
            Мастера <span className="adm-count-pill">{masters.length}</span>
          </h2>
          <p className="adm-page-subtitle">
            Профили барберов, график работы и доступность для онлайн-записи. Принимают онлайн-записи: {onlineCount} из{' '}
            {masters.length}.
          </p>
        </div>
        <div className="adm-page-head-actions">
          <button type="button" className="adm-btn adm-btn--primary" onClick={() => openModal(null)}>
            <Plus size={17} />
            Добавить мастера
          </button>
        </div>
      </div>

      {masters.length === 0 ? (
        <div className="adm-card adm-empty">
          <span className="adm-empty-icon">
            <UserRound size={26} />
          </span>
          <strong>В команде пока нет мастеров</strong>
          <p>Добавьте первого барбера, выберите фото и настройте рабочую неделю — он появится на сайте.</p>
          <div className="adm-empty-actions">
            <button type="button" className="adm-btn adm-btn--primary" onClick={() => openModal(null)}>
              <Plus size={16} />
              Добавить мастера
            </button>
          </div>
        </div>
      ) : (
        <div className="adm-masters-grid">
          {masters.map((master) => {
            const todayActive = bookings.filter(
              (booking) =>
                booking.masterId === master.id && booking.date === today && booking.status !== 'cancelled',
            ).length;
            const totalActive = bookings.filter(
              (booking) =>
                booking.masterId === master.id && booking.status !== 'cancelled' && booking.date >= today,
            ).length;

            return (
              <article className={`adm-master-card ${master.onlineEnabled ? '' : 'is-offline'}`} key={master.id}>
                <div className="adm-master-photo">
                  <img src={imagePath(master.photo)} alt={`${master.name} — ${master.role}`} loading="lazy" />
                  <span className="adm-master-exp">{formatExperience(master.experience)}</span>
                  {!master.onlineEnabled && <span className="adm-master-offline">Онлайн-запись отключена</span>}
                </div>

                <div className="adm-master-body">
                  <div className="adm-master-head">
                    <div>
                      <h3>{master.name}</h3>
                      <span>{master.role}</span>
                    </div>
                    <div className="adm-master-actions">
                      <button
                        type="button"
                        className="adm-btn adm-btn--outline adm-btn--icon"
                        onClick={() => openModal(master)}
                        aria-label={`Редактировать мастера ${master.name}`}
                        title="Редактировать"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        className="adm-btn adm-btn--danger-soft adm-btn--icon"
                        onClick={() => void handleDelete(master)}
                        aria-label={`Удалить мастера ${master.name}`}
                        title="Удалить"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  <p className="adm-master-bio">{master.bio}</p>

                  <div className="adm-master-tags">
                    {master.specialties.map((specialty) => (
                      <span className="adm-tag" key={specialty}>
                        {specialty}
                      </span>
                    ))}
                  </div>

                  <div className="adm-master-schedule">
                    <span className="adm-master-schedule-label">
                      <CalendarClock size={15} />
                      График работы
                    </span>
                    <p>{formatWorkingHours(master.schedule)}</p>
                  </div>

                  <div className="adm-master-stats">
                    <span>
                      <Clock3 size={14} />
                      Сегодня записей: <strong>{todayActive}</strong>
                    </span>
                    <span>
                      Активных записей: <strong>{totalActive}</strong>
                    </span>
                  </div>

                  <div className="adm-master-foot">
                    <div className="adm-toggle-row adm-toggle-row--compact">
                      <Toggle
                        checked={master.onlineEnabled}
                        onChange={(checked) => handleToggle(master, checked)}
                        label={`${master.name}: онлайн-запись`}
                      />
                      <span>
                        <strong>{master.onlineEnabled ? 'Онлайн-запись включена' : 'Онлайн-запись отключена'}</strong>
                        <small>
                          {master.onlineEnabled
                            ? 'Клиенты могут выбирать мастера на сайте'
                            : 'Доступен только для записей через администратора'}
                        </small>
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {modal && (
        <MasterFormModal key={modal.key} master={modal.master} onClose={() => setModal(null)} />
      )}
    </div>
  );
}
