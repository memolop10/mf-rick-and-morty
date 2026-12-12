import { Suspense, type ReactNode } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { Button, Result, Skeleton } from 'antd';

interface RemoteBoundaryProps {
  /** Human-readable remote name, used in the fallback and in logs. */
  name: string;
  children: ReactNode;
}

/**
 * Isolates a remote: while it downloads we show a skeleton, and if it fails
 * (remote server down, runtime error inside it) the rest of the shell keeps working.
 */
export default function RemoteBoundary({ name, children }: RemoteBoundaryProps) {
  return (
    <ErrorBoundary
      onError={(error) => console.error(`[shell] remote "${name}" failed`, error)}
      fallback={
        <Result
          status="warning"
          title={`No se pudo cargar ${name}`}
          subTitle="El microfrontend no está disponible en este momento."
          extra={
            <Button type="primary" onClick={() => window.location.reload()}>
              Reintentar
            </Button>
          }
        />
      }
    >
      <Suspense fallback={<Skeleton active paragraph={{ rows: 6 }} />}>{children}</Suspense>
    </ErrorBoundary>
  );
}
