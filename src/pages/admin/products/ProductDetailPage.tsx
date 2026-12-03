import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  IoArrowBack,
  IoChevronDown,
  IoCreateOutline,
  IoCubeOutline,
  IoDocumentTextOutline,
  IoLockClosedOutline,
  IoLockOpenOutline,
  IoPricetagOutline,
  IoTimeOutline,
  IoTrashOutline,
} from 'react-icons/io5';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Button } from '@/components/common/Button';
import {
  deleteProduct,
  toggleProductStatus,
} from '@/features/products/productsSlice';
import { confirmAction, confirmDelete, toastSuccess } from '@/utils/alert';
import { formatDateTime, formatRelativeTime } from '@/utils/date';

export function ProductDetailPage() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [actionMenuOpen, setActionMenuOpen] = useState(false);
  const actionMenuRef = useRef<HTMLDivElement>(null);

  const product = useAppSelector((s) => s.products.items.find((p) => p.id === id));

  useEffect(() => {
    if (!actionMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        actionMenuRef.current &&
        !actionMenuRef.current.contains(e.target as Node)
      ) {
        setActionMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActionMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [actionMenuOpen]);

  if (!product) {
    return (
      <section className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-4">
        <p className="text-sm text-slate-600 dark:text-slate-300">Product not found.</p>
        <Button variant="outline" size="sm" onClick={() => navigate('/admin/products')}>
          {t('common.back')}
        </Button>
      </section>
    );
  }

  const isActive = product.isActive === 'Y';

  const handleToggleStatus = async () => {
    setActionMenuOpen(false);
    const ok = await confirmAction({
      title: isActive
        ? t('table.deactivateConfirmTitle')
        : t('table.activateConfirmTitle'),
      text: isActive
        ? t('table.deactivateConfirmText')
        : t('table.activateConfirmText'),
      confirmText: isActive ? t('table.deactivate') : t('table.activate'),
      isDanger: isActive,
    });
    if (!ok) return;
    await dispatch(toggleProductStatus(product.id));
    void toastSuccess(t('table.statusUpdated'));
  };

  const handleDelete = async () => {
    setActionMenuOpen(false);
    const ok = await confirmDelete();
    if (!ok) return;
    await dispatch(deleteProduct(product.id));
    void toastSuccess(t('table.deleteSuccess'));
    navigate('/admin/products');
  };

  return (
    <article className="w-full h-full flex flex-col gap-3">
      {/* Tinted Header Card */}
      <header className="shrink-0 sm:h-[68px] min-h-[68px] flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-l-4 border-l-teal-600 bg-gradient-to-r from-teal-50/70 via-[#f5f7f6] to-sky-50/50 dark:from-teal-950/25 dark:via-slate-900 dark:to-sky-950/15 px-4 py-2.5 shadow-xs">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/admin/products')}
            aria-label={t('common.back')}
            className="h-9 w-9 p-0!"
          >
            <IoArrowBack className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                {product.name}
              </h1>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                  isActive
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300'
                    : 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isActive ? 'bg-emerald-500' : 'bg-rose-500'
                  }`}
                />
                {isActive ? t('status.active') : t('status.inactive')}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t('products.detailTitle')} ·{' '}
              <span className="font-mono font-semibold text-teal-700 dark:text-teal-400">
                {product.sku}
              </span>
            </p>
          </div>
        </div>

        {/* Action Select Dropdown */}
        <div ref={actionMenuRef} className="relative">
          <Button
            variant="primary"
            size="sm"
            onClick={() => setActionMenuOpen((prev) => !prev)}
            rightIcon={
              <IoChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  actionMenuOpen ? 'rotate-180' : ''
                }`}
              />
            }
          >
            {t('table.actions')}
          </Button>

          {actionMenuOpen && (
            <div className="absolute right-0 z-40 mt-1.5 w-44 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-lg py-1 overflow-hidden">
              <button
                type="button"
                onClick={() => {
                  setActionMenuOpen(false);
                  navigate(`/admin/products/${product.id}/edit`);
                }}
                className="w-full px-3 py-2 text-left text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-teal-50 dark:hover:bg-slate-700 hover:text-teal-700 dark:hover:text-teal-300 flex items-center gap-2 transition-colors cursor-pointer"
              >
                <IoCreateOutline className="h-4 w-4 text-primary shrink-0" />
                <span>{t('common.edit')}</span>
              </button>

              <button
                type="button"
                onClick={() => void handleToggleStatus()}
                className="w-full px-3 py-2 text-left text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-teal-50 dark:hover:bg-slate-700 flex items-center gap-2 transition-colors cursor-pointer"
              >
                {isActive ? (
                  <>
                    <IoLockClosedOutline className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span>{t('table.deactivate')}</span>
                  </>
                ) : (
                  <>
                    <IoLockOpenOutline className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>{t('table.activate')}</span>
                  </>
                )}
              </button>

              <div className="my-1 border-t border-slate-100 dark:border-slate-700" />

              <button
                type="button"
                onClick={() => void handleDelete()}
                className="w-full px-3 py-2 text-left text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center gap-2 transition-colors cursor-pointer"
              >
                <IoTrashOutline className="h-4 w-4 shrink-0" />
                <span>{t('common.delete')}</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Row 1: Core Info (2/3) + Pricing & Stock (1/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 items-stretch">
        <section className="lg:col-span-2 h-full flex flex-col rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-t-2 border-t-teal-600 bg-[#f5f7f6] dark:bg-slate-900 shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-teal-600 text-white flex items-center justify-center shadow-xs shrink-0">
              <IoCubeOutline className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {t('products.detailTitle')}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t('products.infoSubtitle')}
              </p>
            </div>
          </div>

          <dl className="p-5 flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4 content-start">
            <div>
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t('products.sku')}
              </dt>
              <dd className="mt-1">
                <span className="inline-block font-mono text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                  {product.sku}
                </span>
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t('products.name')}
              </dt>
              <dd className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
                {product.name}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t('products.category')}
              </dt>
              <dd className="mt-1">
                <span className="inline-block text-xs font-semibold px-2.5 py-0.5 rounded-md bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border border-sky-200/60 dark:border-sky-900/50">
                  {product.category}
                </span>
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t('products.brand')}
              </dt>
              <dd className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
                {product.brand}
              </dd>
            </div>

            <div className="sm:col-span-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t('products.supplier')}
              </dt>
              <dd className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
                {product.supplier}
              </dd>
            </div>
          </dl>
        </section>

        <section className="h-full flex flex-col rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-t-2 border-t-emerald-500 bg-[#f5f7f6] dark:bg-slate-900 shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shadow-xs shrink-0">
              <IoPricetagOutline className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {t('products.price')} & {t('products.stock')}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t('products.pricingSubtitle')}
              </p>
            </div>
          </div>

          <dl className="p-5 flex-1 space-y-4">
            <div className="rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/50 px-3.5 py-2.5">
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                {t('products.price')}
              </dt>
              <dd className="text-xl font-extrabold tabular-nums text-emerald-900 dark:text-emerald-200 mt-0.5">
                Rp {product.price.toLocaleString('id-ID')}
              </dd>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {t('products.stock')}
                </dt>
                <dd className="text-base font-bold tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                  {product.stock}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {t('products.unit')}
                </dt>
                <dd className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {product.unit}
                </dd>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t('products.weight')}
              </dt>
              <dd className="text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                {product.weight.toLocaleString('id-ID')} g
              </dd>
            </div>
          </dl>
        </section>
      </div>

      {/* Row 2: Description (2/3) + Visual Timeline (1/3) */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-3 items-stretch">
        <section className="lg:col-span-2 h-full flex flex-col rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-t-2 border-t-sky-500 bg-[#f5f7f6] dark:bg-slate-900 shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-sky-600 text-white flex items-center justify-center shadow-xs shrink-0">
              <IoDocumentTextOutline className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {t('products.description')}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t('products.descriptionSubtitle')}
              </p>
            </div>
          </div>

          <div className="p-5 flex-1">
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {product.description || '-'}
            </p>
          </div>
        </section>

        <section className="h-full flex flex-col rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-t-2 border-t-amber-500 bg-[#f5f7f6] dark:bg-slate-900 shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-amber-500 text-white flex items-center justify-center shadow-xs shrink-0">
              <IoTimeOutline className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Timeline
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t('products.timelineSubtitle')}
              </p>
            </div>
          </div>

          <dl className="p-5 flex-1 space-y-4 text-xs">
            <div className="relative pl-5">
              <span className="absolute left-0 top-1 h-2.5 w-2.5 rounded-full bg-teal-500 ring-4 ring-teal-500/15" />
              <dt className="text-slate-500 dark:text-slate-400 font-medium">
                {t('products.createdAt')}
              </dt>
              <dd className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                <time dateTime={product.createdAt}>
                  {formatDateTime(product.createdAt)}
                </time>
              </dd>
            </div>

            <div className="relative pl-5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <span className="absolute left-0 top-3 h-2.5 w-2.5 rounded-full bg-amber-500 ring-4 ring-amber-500/15" />
              <dt className="text-slate-500 dark:text-slate-400 font-medium">
                {t('products.updatedAt')}
              </dt>
              <dd className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                <time dateTime={product.updatedAt}>
                  {formatDateTime(product.updatedAt)}
                </time>
                <span className="inline-block ml-1.5 text-[11px] font-medium text-amber-700 dark:text-amber-400">
                  ({formatRelativeTime(product.updatedAt)})
                </span>
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </article>
  );
}
