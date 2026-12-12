import { isRouteErrorResponse, Link, useRouteError } from 'react-router';

// Used as the errorElement on the root layout route.
// Catches loader errors, action errors and unhandled thrown responses.
// React render errors (thrown during render) are caught by the class-based
// boundary in main.tsx.
export const AppErrorBoundary = () => {
  const error = useRouteError();

  const title = isRouteErrorResponse(error)
    ? `${error.status} — ${error.statusText}`
    : 'Something went wrong';

  const description =
    isRouteErrorResponse(error) && error.status === 404
      ? 'The page you requested could not be found.'
      : error instanceof Error
        ? error.message
        : 'An unexpected error occurred. Please try again.';

  return (
    <main
      id="main-content"
      role="alert"
      tabIndex={-1}
      className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 outline-none"
    >
      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      <p className="max-w-md text-center text-sm text-gray-500">{description}</p>
      <Link
        to="/"
        className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        Go back home
      </Link>
    </main>
  );
};
