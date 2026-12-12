import { theme as antdTheme, type ThemeConfig } from 'antd';

/** Chrome spacing shared by header, content and footer so todo queda en la misma rejilla. */
export const chrome = {
  gutter: 24,
  headerHeight: 64,
} as const;

/**
 * Seed tokens: los unicos colores elegidos a mano.
 * darkAlgorithm deriva de `colorBgBase` cada superficie, borde y nivel de texto,
 * asi que subir o bajar esta base reacomoda toda la UI de forma coherente.
 */
const seed: ThemeConfig['token'] = {
  colorPrimary: '#97ce4c', // verde portal
  colorInfo: '#3cc9e8', // cian de la nave
  colorBgBase: '#0d1117',
  colorTextBase: '#e6edf3',
  borderRadius: 10,
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
};

/**
 * Tokens ya derivados por el algoritmo oscuro. Los usamos para reemplazar el
 * chrome que antd deja fijo (Layout.headerBg = '#001529') por valores de
 * nuestra misma escala, en vez de hardcodear hex sueltos en los componentes.
 */
const t = antdTheme.getDesignToken({ algorithm: antdTheme.darkAlgorithm, token: seed });

export const appTheme: ThemeConfig = {
  algorithm: antdTheme.darkAlgorithm,
  token: seed,
  components: {
    Layout: {
      // El header pinta su propio padding dentro del JSX para poder ser full-bleed.
      headerBg: t.colorBgElevated,
      headerColor: t.colorText,
      headerHeight: chrome.headerHeight,
      headerPadding: '0',
      bodyBg: t.colorBgLayout,
      footerBg: t.colorBgLayout,
      footerPadding: `${chrome.gutter}px`,
    },
    Menu: {
      // Dentro del header el menu no debe traer fondo propio.
      itemBg: 'transparent',
      horizontalItemSelectedColor: t.colorPrimary,
      horizontalItemBorderRadius: t.borderRadius,
      activeBarHeight: 2,
    },
  },
};
