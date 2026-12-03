import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { useAppDispatch } from '@/app/hooks';
import { themeConfig } from '@/config/themeConfig';
import { initializeAuth } from '@/features/auth/authSlice';
import { AppRoutes } from '@/routes/AppRoutes';

function DocumentTitleSync() {
  const { pathname } = useLocation();
  const { i18n } = useTranslation();

  useEffect(() => {
    const syncTitle = () => {
      const heading = document.querySelector('main h1, h1');
      const pageTitle = heading?.textContent?.trim();
      document.title = pageTitle
        ? `${pageTitle} - ${themeConfig.appName}`
        : themeConfig.appName;
    };

    syncTitle();
    const observer = new MutationObserver(syncTitle);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    return () => observer.disconnect();
  }, [pathname, i18n.language]);

  return null;
}

export default function App() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    void dispatch(initializeAuth());
  }, [dispatch]);

  return (
    <BrowserRouter>
      <DocumentTitleSync />
      <AppRoutes />
    </BrowserRouter>
  );
}
