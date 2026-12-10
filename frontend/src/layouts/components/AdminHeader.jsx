import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '../../config/constants';
import { useAuth } from '../../hooks/useAuth';

function AdminHeader() {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const { user, isAuthenticated, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate(ROUTES.PUBLIC.HOME);
    setIsDropdownOpen(false);
  };

  return (
    <header className="w-full h-[60px] sticky top-0 bg-white z-[1000] border-b border-b-slate-100">
      <div className="w-full h-full px-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link to={ROUTES.PUBLIC.HOME} className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">LT</span>
            </div>
            <span className="text-xl font-bold text-gray-800">Healthcare Booking</span>
          </Link>
        </div>

        <div className="flex items-center gap-6">
          {isAuthenticated && user ? (
            <div className="relative">
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-2 hover:bg-gray-50 px-3 py-2 rounded-lg transition-colors"
              >
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-medium">
                  {user.firstName?.charAt(0) || user.lastName?.charAt(0) || 'U'}
                </div>
                <span className="text-gray-700 font-medium">
                  {user.firstName} {user.lastName}
                </span>
                <svg
                  className={`w-4 h-4 text-gray-500 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              {isDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                  {isAdmin && (
                    <>
                      <Link
                        to={ROUTES.ADMIN.DASHBOARD}
                        onClick={() => setIsDropdownOpen(false)}
                        className="flex items-center gap-3 px-4 py-2 hover:bg-gray-100 text-gray-700"
                      >
                        <span>🔧</span>
                        <span>Dashboard Admin</span>
                      </Link>
                      <div className="border-t border-gray-200 my-2"></div>
                    </>
                  )}
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 px-4 py-2 hover:bg-gray-100 text-red-600 w-full text-left"
                  >
                    <span>🚪</span>
                    <span>Đăng xuất</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to={ROUTES.PUBLIC.LOGIN}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Đăng nhập
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export default AdminHeader;
