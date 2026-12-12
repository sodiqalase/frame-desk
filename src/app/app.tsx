import { RouterProvider } from 'react-router';
import { router } from './routes/router';

// Single responsibility: mount the router.
// All providers live in AppProviders (app/providers/app-providers.tsx).
export const App = () => <RouterProvider router={router} />;
