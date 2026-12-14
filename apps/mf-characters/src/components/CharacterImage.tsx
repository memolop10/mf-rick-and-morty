import { useEffect, useRef, useState } from 'react';
import { PictureOutlined } from '@ant-design/icons';
import { theme } from 'antd';

/**
 * Imagen de personaje con un reintento y degradado propio.
 *
 * Chrome bloquea a veces estas imagenes con `ERR_BLOCKED_BY_ORB`: la peticion
 * de un `<img>` sin `crossorigin` va en modo `no-cors`, la respuesta es opaca
 * y queda bajo el alcance de Opaque Response Blocking. El bloqueo es
 * transitorio -- la misma URL responde 200 antes y despues -- pero un `<img>`
 * que falla no reintenta nunca por su cuenta, asi que la tarjeta se quedaba
 * rota hasta desmontarla.
 */
const MAX_RETRIES = 1;
const RETRY_DELAY_MS = 300;

interface CharacterImageProps {
  src: string;
  alt: string;
  style?: React.CSSProperties;
  /** `lazy` en el grid; `eager` cuando la imagen es el contenido principal. */
  loading?: 'lazy' | 'eager';
}

export default function CharacterImage({ src, alt, style, loading = 'lazy' }: CharacterImageProps) {
  const { token } = theme.useToken();
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);
  const retryTimer = useRef<number | undefined>(undefined);

  // Otro personaje en la misma posicion del grid empieza de cero.
  useEffect(() => {
    setAttempt(0);
    setFailed(false);
  }, [src]);

  useEffect(() => () => window.clearTimeout(retryTimer.current), []);

  const handleError = () => {
    if (attempt >= MAX_RETRIES) {
      setFailed(true);
      return;
    }
    retryTimer.current = window.setTimeout(() => setAttempt((n) => n + 1), RETRY_DELAY_MS);
  };

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        style={{
          ...style,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: token.colorFillQuaternary,
          color: token.colorTextQuaternary,
          fontSize: 28,
        }}
      >
        <PictureOutlined />
      </div>
    );
  }

  return (
    <img
      // Remontar el elemento es lo que relanza la peticion: cambiar el estado
      // no hace que un <img> ya fallido lo vuelva a intentar.
      key={attempt}
      src={src}
      alt={alt}
      loading={loading}
      // Modo CORS: la respuesta deja de ser opaca y sale del alcance de ORB.
      // La API sirve estas imagenes con `Access-Control-Allow-Origin: *`.
      crossOrigin="anonymous"
      // Tamano intrinseco de los avatares de la API: reserva el hueco antes
      // de que llegue el archivo.
      width={300}
      height={300}
      onError={handleError}
      style={style}
    />
  );
}
