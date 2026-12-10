import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { login, register } from '../features/auth/authSlice';
import { ROLES, ROUTES } from '../config/constants';
import LoginForm from '../components/LoginForm';
import RegisterForm from '../components/RegisterForm';

function Login() {
  const [activeTab, setActiveTab] = useState('login');
  const [successMessage, setSuccessMessage] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect');
  const { loading, error, isAuthenticated } = useSelector((state) => state.auth);

  const handleLoginSubmit = (data) => {
    dispatch(login(data))
      .unwrap()
      .then((response) => {
        const roleId = response.data.user.roleId;
        const defaultPath =
          roleId === ROLES.ADMIN
            ? ROUTES.ADMIN.DASHBOARD
            : roleId === ROLES.DOCTOR
            ? ROUTES.DOCTOR.DASHBOARD
            : roleId === ROLES.RECEPTIONIST
            ? ROUTES.RECEPTION.DASHBOARD
            : ROUTES.PUBLIC.HOME;
        navigate(redirectTo || defaultPath);
      })
      .catch((err) => {
        console.error('Login failed:', err);
      });
  };

  const handleRegisterSubmit = (data) => {
    dispatch(register(data))
      .unwrap()
      .then(() => {
        setSuccessMessage('Đăng ký thành công! Vui lòng đăng nhập.');
        setActiveTab('login');
        setTimeout(() => setSuccessMessage(''), 5000);
      })
      .catch((err) => {
        console.error('Register failed:', err);
      });
  };

  return (
    <section className="md:bg-gray-50 min-h-screen flex items-center justify-center">
      <div className="w-full max-w-md mx-auto px-4 py-10 lg:py-32">
        <div className="bg-white md:rounded-lg p-6 md:ring-1 ring-slate-100">
            {/* Tabs */}
            <div className="flex border-b border-gray-200 mb-6">
              <button
                onClick={() => setActiveTab('login')}
                className={`flex-1 py-3 text-center font-medium transition-colors ${
                  activeTab === 'login'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-blue-600'
                }`}
              >
                Đăng nhập
              </button>
              <button
                onClick={() => setActiveTab('register')}
                className={`flex-1 py-3 text-center font-medium transition-colors ${
                  activeTab === 'register'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-blue-600'
                }`}
              >
                Đăng ký
              </button>
            </div>

            {/* Login Form */}
            {activeTab === 'login' && (
              <>
                {successMessage && (
                  <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-600 rounded-md text-sm">
                    {successMessage}
                  </div>
                )}
                {error && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-md text-sm">
                    {error}
                  </div>
                )}
                <LoginForm key="login" onSubmit={handleLoginSubmit} loading={loading} />
              </>
            )}

            {/* Register Form */}
            {activeTab === 'register' && (
              <>
                {error && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-md text-sm">
                    {error}
                  </div>
                )}
                <RegisterForm key="register" onSubmit={handleRegisterSubmit} loading={loading} />
              </>
            )}

            {/* Switch between login/register */}
            <div className="text-center text-sm p-6 border-t mt-8">
              {activeTab === 'login' ? (
                <>
                  Chưa có tài khoản?{' '}
                  <button
                    onClick={() => setActiveTab('register')}
                    className="font-medium cursor-pointer text-blue-600"
                  >
                    Đăng ký ngay
                  </button>
                </>
              ) : (
                <>
                  Đã có tài khoản?{' '}
                  <button
                    onClick={() => setActiveTab('login')}
                    className="font-medium cursor-pointer text-blue-600"
                  >
                    Đăng nhập ngay
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
    </section>
  );
}

export default Login;
