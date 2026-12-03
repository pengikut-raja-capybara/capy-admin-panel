import { useTranslation } from 'react-i18next';
import { IoDocumentTextOutline } from 'react-icons/io5';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import type { ActivityLogRecord } from '@/features/activityLogs/activityLogsTypes';
import { formatDateTime, formatRelativeTime } from '@/utils/date';

interface ActivityLogDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  log: ActivityLogRecord | null;
}

export function ActivityLogDetailModal({
  isOpen,
  onClose,
  log,
}: ActivityLogDetailModalProps) {
  const { t } = useTranslation();

  if (!log) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidthClass="max-w-lg"
      title={t('activityLogs.detailTitle')}
      subtitle={t('activityLogs.detailSubtitle')}
      icon={<IoDocumentTextOutline className="h-4 w-4" />}
      footer={
        <Button variant="outline" size="sm" onClick={onClose}>
          {t('common.close')}
        </Button>
      }
    >
      <dl className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
              ID
            </dt>
            <dd className="mt-1">
              <span className="inline-block font-mono text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                {log.id}
              </span>
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('activityLogs.ipAddress')}
            </dt>
            <dd className="mt-1">
              <span className="inline-block font-mono text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                {log.ipAddress}
              </span>
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('activityLogs.user')}
            </dt>
            <dd className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
              {log.user}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('activityLogs.email')}
            </dt>
            <dd className="text-sm font-medium text-slate-800 dark:text-slate-200 mt-1 break-all">
              {log.email}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('activityLogs.module')}
            </dt>
            <dd className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
              {log.module}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('activityLogs.action')}
            </dt>
            <dd className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
              {log.action}
            </dd>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
          <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t('activityLogs.createdAt')}
          </dt>
          <dd className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
            <time dateTime={log.createdAt}>{formatDateTime(log.createdAt)}</time>
            <span className="ml-2 text-xs font-normal text-slate-500 dark:text-slate-400">
              ({formatRelativeTime(log.createdAt)})
            </span>
          </dd>
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
          <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t('activityLogs.description')}
          </dt>
          <dd className="text-sm text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">
            {log.description}
          </dd>
        </div>
      </dl>
    </Modal>
  );
}
