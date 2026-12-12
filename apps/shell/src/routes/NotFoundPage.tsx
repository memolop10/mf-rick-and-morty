import { Button, Result, Typography, theme } from 'antd';
import { CompassOutlined } from '@ant-design/icons';
import { Link } from 'react-router';

export default function NotFoundPage() {
  const { token } = theme.useToken();

  return (
    <Result
      // El status '404' de antd ignora el prop `icon` y pinta siempre su
      // ilustracion clara, que no encaja con el tema oscuro.
      status="warning"
      icon={<CompassOutlined style={{ color: token.colorTextTertiary }} />}
      title={<Typography.Title level={2}>404</Typography.Title>}
      subTitle="Esta dimensión no existe."
      extra={
        <Link to="/characters">
          <Button type="primary">Ir a personajes</Button>
        </Link>
      }
    />
  );
}
