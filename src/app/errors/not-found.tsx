import { useEffect, useRef } from 'react';
import { Link } from 'react-router';

import { APP_NAME } from '@/shared/constants';

export const NotFound = () => {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    document.title = `Page not found — ${APP_NAME}`;
    headingRef.current?.focus();
  }, []);

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 outline-none"
    >
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="text-2xl font-bold tracking-tight outline-none"
      >
        Page not found
      </h1>
      <p className="text-sm text-gray-500">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link
        to="/"
        className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        Go back home
      </Link>
    </main>
  );
};
