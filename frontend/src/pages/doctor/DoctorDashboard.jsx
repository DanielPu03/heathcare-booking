import { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import api from '../../config/api';

function DoctorDashboard() {
  const [activeMenu, setActiveMenu] = useState('overview');
  const [positionName, setPositionName] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const user = JSON.parse(localStorage.getItem('userInfo')) || {};

  useEffect(() => {
    const fetchPositionName = async () => {
      if (user.positionId || user.position) {
        try {
          const positionId = user.positionId || user.position;
          const response = await api.get(`/allcodes?type=POSITION&keyMap=${positionId}`);
          const allcodes = response.data.data?.allcodes || response.data.allcodes || response.data || [];
          if (allcodes.length > 0) {
            setPositionName(allcodes[0].valueVi || allcodes[0].value);
          }
        } catch (error) {
          console.error('Error fetching position:', error);
        }
      }
    };

    fetchPositionName();

    const currentPath = location.pathname;
    const menuItem = menuItems
      .filter(item => currentPath.startsWith(item.path))
      .sort((a, b) => b.path.length - a.path.length)[0];
    setActiveMenu(menuItem?.id || 'overview');
  }, [location.pathname, user]);

  const handleLogout = () => {
    localStorage.removeItem('userInfo');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    window.location.href = '/login';
  };

  const menuItems = [
    { id: 'overview', label: 'Tổng quan', path: '/doctor/dashboard' },
    { id: 'schedule', label: 'Lịch làm việc', path: '/doctor/dashboard/schedule' },
    { id: 'appointments', label: 'Lịch hẹn khám', path: '/doctor/dashboard/appointments' },
    { id: 'medical-records', label: 'Hồ sơ bệnh án', path: '/doctor/dashboard/medical-records' },
    { id: 'reviews', label: 'Phản hồi', path: '/doctor/dashboard/reviews' },
    { id: 'profile', label: 'Thông tin cá nhân', path: '/doctor/dashboard/profile' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: '#f3f4f6' }}>
      {/* Header */}
      <div style={{ backgroundColor: 'white', borderBottom: '1px solid #e5e7eb', padding: '16px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>Trang quản lý bác sĩ</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ fontSize: '14px', color: '#6b7280' }}>
            Xin chào, {positionName} {user.firstName} {user.lastName}
          </span>
          <button
            onClick={handleLogout}
            style={{
              padding: '8px 16px',
              backgroundColor: '#dc2626',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 500,
              transition: 'background-color 0.2s',
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = '#b91c1c';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = '#dc2626';
            }}
          >
            Đăng xuất
          </button>
        </div>
      </div>

      {/* Main Layout */}
      <div style={{ display: 'flex', flex: 1 }}>
        {/* Sidebar */}
        <div style={{ width: '256px', backgroundColor: 'white', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', display: 'flex', flexDirection: 'column' }}>
          {/* Navigation */}
          <nav style={{ flex: 1, padding: '16px', overflowY: 'auto' }}>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {menuItems.map((item) => (
                <li key={item.id} style={{ marginBottom: '8px' }}>
                  <button
                    onClick={() => {
                      setActiveMenu(item.id);
                      navigate(item.path);
                    }}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '12px 16px',
                      borderRadius: '8px',
                      transition: 'background-color 0.2s',
                      border: 'none',
                      cursor: 'pointer',
                      backgroundColor: (activeMenu === item.id) ? '#2563eb' : 'transparent',
                      color: (activeMenu === item.id) ? 'white' : '#374151',
                    }}
                    onMouseEnter={(e) => {
                      if (!(activeMenu === item.id)) {
                        e.target.style.backgroundColor = '#f3f4f6';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!(activeMenu === item.id)) {
                        e.target.style.backgroundColor = 'transparent';
                      }
                    }}
                  >
                    <span style={{ fontSize: '20px' }}>{item.icon}</span>
                    <span style={{ fontWeight: 500 }}>{item.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Main Content */}
        <div style={{ flex: 1, padding: '32px', overflowY: 'auto' }}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default DoctorDashboard;
