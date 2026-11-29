import { useState } from 'react';
import { AlertCircle, Download } from 'lucide-react';
import { Modal } from '../../shared/ui';

type Translate = (key: string, vars?: Record<string, string | number>) => string;

/**
 * Final confirmation gate for irreversible account/data deletion.
 * The delete action stays disabled until the user explicitly consents.
 */
export default function DeleteAllModal({
  t, onConfirm, onClose,
}: { t: Translate; onConfirm: () => void; onClose: () => void }) {
  const [consented, setConsented] = useState(false);

  const close = () => {
    setConsented(false);
    onClose();
  };

  return (
    <Modal
      title={t('settings.deleteAll')}
      desc={t('settings.deleteAllConfirm')}
      onClose={close}
      actions={
        <>
          <button className="btn outline" onClick={close}>{t('common.cancel')}</button>
          <button
            className="btn danger"
            disabled={!consented}
            onClick={() => { setConsented(false); onConfirm(); }}
          >
            {t('common.delete')}
          </button>
        </>
      }
    >
      <div className="delete-alert" role="alert">
        <AlertCircle size={17} />
        <span>{t('settings.deleteAllWarning')}</span>
      </div>
      <label className="delete-consent">
        <input
          type="checkbox"
          checked={consented}
          onChange={(event) => setConsented(event.target.checked)}
        />
        <span>{t('settings.deleteAllConsent')}</span>
      </label>
      <p className="delete-backup-hint">
        <Download size={13} />
        <span>{t('settings.deleteAllBackupHint')}</span>
      </p>
    </Modal>
  );
}
