import { Button, Result } from 'antd';
import { useNavigate } from 'react-router-dom';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <Result
        status="404"
        title="404"
        subTitle="Lo sentimos, la página que buscas no existe."
        extra={
          <Button type="primary" size="large" onClick={() => navigate('/dashboard')}>
            Volver al Dashboard
          </Button>
        }
      />
    </div>
  );
};

export default NotFound;
