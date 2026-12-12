import { QueryClient } from '@tanstack/react-query';
import { ApiError } from '@rm/shared';

/**
 * Cliente propio del remote: cada microfrontend es dueño de su cache y puede
 * correr standalone sin depender de que el host monte un provider.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
      refetchOnWindowFocus: false,
      // Reintentar un 404 no tiene sentido: el personaje no va a aparecer.
      // Solo insistimos ante fallos de red o 5xx.
      retry: (failureCount, error) => {
        if (error instanceof ApiError && error.status >= 400 && error.status < 500) return false;
        return failureCount < 2;
      },
    },
  },
});
