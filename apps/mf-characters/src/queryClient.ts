import { QueryClient } from '@tanstack/react-query';
import { ApiError } from '@rm/shared';

/**
 * Cliente propio del remote: cada microfrontend es dueño de su cache, asi
 * no dependemos de que el host monte un provider para poder correr standalone.
 *
 * El dataset de la API es estatico, de ahi el staleTime alto: volver atras
 * desde el detalle no deberia disparar otra peticion.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
      // Un 4xx no se arregla reintentando; solo insistimos ante red o 5xx.
      retry: (failureCount, error) => {
        if (error instanceof ApiError && error.status >= 400 && error.status < 500) return false;
        return failureCount < 2;
      },
      refetchOnWindowFocus: false,
    },
  },
});
