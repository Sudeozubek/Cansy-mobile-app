import { usePathname } from 'expo-router';
import { useEffect, useRef } from 'react';
import { trackScreen } from '@/lib/analytics';

export function AnalyticsNavigationListener() {
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    if (pathname === lastPath.current) {
      return;
    }

    lastPath.current = pathname;
    trackScreen(pathname);
  }, [pathname]);

  return null;
}
