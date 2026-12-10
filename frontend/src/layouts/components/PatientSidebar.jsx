import { Link, useLocation } from 'react-router-dom';
import { ROUTES } from '../../config/constants';

function PatientSidebar() {
  const location = useLocation();

  const menuItems = [
    { label: 'Lịch khám', path: ROUTES.PATIENT.APPOINTMENTS },
    { label: 'Lịch sử thanh toán', path: ROUTES.PATIENT.BILLING },
    { label: 'Hồ sơ', path: ROUTES.PATIENT.PROFILE },
    { label: 'Tài khoản', path: ROUTES.PATIENT.ACCOUNT },
  ];

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('userInfo');
    window.location.href = '/';
  };

  return (
    <aside className="w-full bg-white border-r border-gray-200">
      <div className="p-4">
        <nav className="space-y-1">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`block py-3 px-4 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <button
            onClick={handleLogout}
            className="block w-full text-left py-3 px-4 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Đăng xuất
          </button>
        </nav>
      </div>
    </aside>
  );
}

export default PatientSidebar;
