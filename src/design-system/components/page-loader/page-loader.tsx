import { APP_NAME } from '@/shared/constants';
import { cn } from '@/shared/lib/cn';
import type { PageLoaderProps } from './types';

export const PageLoader = ({ className }: PageLoaderProps) => (
  <div
    role="status"
    aria-label={`Loading ${APP_NAME}`}
    aria-live="polite"
    className={cn('flex min-h-[50vh] items-center justify-center', className)}
  >
    <span
      aria-hidden="true"
      className="select-none font-mono text-3xl font-semibold tracking-subtitle"
      style={{
        backgroundImage:
          'linear-gradient(90deg, #144794 0%, #144794 20%, #93b8f8 50%, #144794 80%, #144794 100%)',
        backgroundSize: '200% 100%',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
        animation: 'skeleton-wave 1.8s linear infinite, pulse 1.5s ease-in-out infinite',
      }}
    >
      {APP_NAME}
    </span>

    <span className="sr-only">Loading…</span>
  </div>
);
