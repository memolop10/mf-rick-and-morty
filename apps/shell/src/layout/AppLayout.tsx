import { Layout, Menu, Typography, theme as antdTheme } from 'antd';
import { Link, Outlet, useLocation } from 'react-router';
import { chrome } from '../theme';

const { Header, Content, Footer } = Layout;

export default function AppLayout() {
  const { pathname } = useLocation();
  const { token } = antdTheme.useToken();
  const selectedKey = pathname.startsWith('/characters') ? 'characters' : '';

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header
        style={{
          // Full-bleed: ocupa todo el ancho y queda fijo arriba al hacer scroll.
          display: 'flex',
          alignItems: 'center',
          gap: token.marginLG,
          paddingInline: chrome.gutter,
          position: 'sticky',
          top: 0,
          zIndex: 10,
          borderBottom: `1px solid ${token.colorSplit}`,
        }}
      >
        <Link to="/characters" style={{ display: 'flex', alignItems: 'center', gap: token.marginXS }}>
          <span
            aria-hidden
            style={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              background: token.colorPrimary,
              boxShadow: `0 0 10px ${token.colorPrimary}`,
              flex: '0 0 auto',
            }}
          />
          <Typography.Title
            level={5}
            style={{
              color: token.colorText,
              margin: 0,
              whiteSpace: 'nowrap',
              letterSpacing: 0.2,
            }}
          >
            Rick &amp; Morty Explorer
          </Typography.Title>
        </Link>

        <Menu
          mode="horizontal"
          selectedKeys={[selectedKey]}
          items={[{ key: 'characters', label: <Link to="/characters">Personajes</Link> }]}
          style={{ flex: 1, minWidth: 0, borderBottom: 'none', background: 'transparent' }}
        />
      </Header>

      <Content style={{ padding: chrome.gutter }}>
        <Outlet />
      </Content>

      <Footer
        style={{
          textAlign: 'center',
          color: token.colorTextTertiary,
          fontSize: token.fontSizeSM,
          borderTop: `1px solid ${token.colorSplit}`,
        }}
      >
        Datos de{' '}
        <a href="https://rickandmortyapi.com" target="_blank" rel="noreferrer">
          The Rick and Morty API
        </a>{' '}
        &middot; Microfrontends con Webpack Module Federation
      </Footer>
    </Layout>
  );
}
