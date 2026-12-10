import { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';

function ReceptionistDashboard() {
  const [activeMenu, setActiveMenu] = useState('overview');
  const [clinic, setClinic] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  const user = JSON.parse(localStorage.getItem('userInfo')) || {};
  const selectedClinicId = user.clinicId ? String(user.clinicId) : '';

  useEffect(() => {
    if (user.clinic) {
      setClinic(user.clinic);
    }
  }, []);

  useEffect(() => {
    const currentPath = location.pathname;
    const item = menuItems
      .filter((m) => currentPath.startsWith(m.path))
      .sort((a, b) => b.path.length - a.path.length)[0];
    setActiveMenu(item?.id || 'overview');
  }, [location.pathname]);

  const handleLogout = () => {
    localStorage.removeItem('userInfo');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    window.location.href = '/login';
  };

  const menuItems = [
    { id: 'overview', label: 'Tổng quan', path: '/reception/dashboard' },
    { id: 'doctors', label: 'Bác sĩ & lịch trực', path: '/reception/dashboard/doctors' },
    { id: 'bookings', label: 'Lịch khám', path: '/reception/dashboard/bookings' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      <div className="bg-white border-b border-gray-200 px-8 py-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold text-gray-800">Trang Lễ tân</h1>
          {selectedClinicId ? (
            <span className="text-sm text-blue-700 bg-blue-50 px-3 py-1 rounded-full">
              {clinic ? clinic.name : `Phòng khám #${selectedClinicId}`}
            </span>
          ) : (
            <span className="text-sm text-red-700 bg-red-50 px-3 py-1 rounded-full">
              Chưa được phân công phòng khám
            </span>
          )}
        </div>
        <div className="flex items-center gap-6">
          <span className="text-sm text-gray-600">
            Xin chào, {user.firstName} {user.lastName}
          </span>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700"
          >
            Đăng xuất
          </button>
        </div>
      </div>

      <div className="flex flex-1">
        <aside className="w-64 bg-white shadow-sm p-4">
          <nav className="space-y-2">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveMenu(item.id);
                  navigate(item.path);
                }}
                className={`w-full text-left px-4 py-3 rounded-lg transition font-medium ${
                  activeMenu === item.id
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </aside>

        <main className="flex-1 p-8 overflow-y-auto">
          <Outlet context={{ selectedClinicId }} />
        </main>
      </div>
    </div>
  );
}

export default ReceptionistDashboard;
