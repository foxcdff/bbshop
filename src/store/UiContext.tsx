import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { Modal } from '../components/ui/Modal';

export type ToastTone = 'success' | 'error' | 'info';

export interface ConfirmOptions {
  title: string;
  message?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'danger' | 'primary';
}

interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
}

interface ConfirmState extends ConfirmOptions {
  resolve: (confirmed: boolean) => void;
}

interface UiContextValue {
  toast: (message: string, tone?: ToastTone) => void;
  confirm: (options: ConfirmOptions) => Promise<boolean>;
}

const UiContext = createContext<UiContextValue | null>(null);

export function UiProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);
  const toastCounter = useRef(0);

  const dismissToast = useCallback((id: number) => {
    setToasts((previous) => previous.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    (message: string, tone: ToastTone = 'success') => {
      toastCounter.current += 1;
      const id = toastCounter.current;
      setToasts((previous) => [...previous.slice(-3), { id, message, tone }]);
      window.setTimeout(() => dismissToast(id), 4200);
    },
    [dismissToast],
  );

  const confirm = useCallback((options: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      setConfirmState({ ...options, resolve });
    });
  }, []);

  const closeConfirm = useCallback(
    (result: boolean) => {
      setConfirmState((current) => {
        current?.resolve(result);
        return null;
      });
    },
    [],
  );

  const value = useMemo<UiContextValue>(() => ({ toast, confirm }), [toast, confirm]);

  return (
    <UiContext.Provider value={value}>
      {children}

      <div className="toast-viewport" aria-live="polite" aria-atomic="false">
        {toasts.map((item) => (
          <div key={item.id} className={`toast toast--${item.tone}`} role="status">
            <span className="toast-icon">
              {item.tone === 'success' && <CheckCircle2 size={18} />}
              {item.tone === 'error' && <AlertCircle size={18} />}
              {item.tone === 'info' && <Info size={18} />}
            </span>
            <span className="toast-message">{item.message}</span>
            <button type="button" className="toast-close" onClick={() => dismissToast(item.id)} aria-label="Скрыть уведомление">
              <X size={15} />
            </button>
          </div>
        ))}
      </div>

      {confirmState && (
        <Modal
          onClose={() => closeConfirm(false)}
          size="sm"
          title={confirmState.title}
          className="confirm-modal"
          ariaLabel={confirmState.title}
        >
          <div className={`confirm-body confirm-body--${confirmState.tone ?? 'danger'}`}>
            <div className="confirm-icon">
              <AlertTriangle size={22} />
            </div>
            <div className="confirm-text">{confirmState.message}</div>
          </div>
          <div className="confirm-actions">
            <button type="button" className="adm-btn adm-btn--outline" onClick={() => closeConfirm(false)}>
              {confirmState.cancelLabel ?? 'Назад'}
            </button>
            <button
              type="button"
              className={`adm-btn ${confirmState.tone === 'primary' ? 'adm-btn--primary' : 'adm-btn--danger'}`}
              onClick={() => closeConfirm(true)}
            >
              {confirmState.confirmLabel ?? 'Подтвердить'}
            </button>
          </div>
        </Modal>
      )}
    </UiContext.Provider>
  );
}

export function useUi(): UiContextValue {
  const context = useContext(UiContext);
  if (!context) throw new Error('useUi must be used within UiProvider');
  return context;
}
