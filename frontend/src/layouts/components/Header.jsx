import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '../../config/constants';
import { useAuth } from '../../hooks/useAuth';

function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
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
      <div id="header-container" className="flex relative items-stretch">
        <div className="flex items-center space-x-2 mr-auto p-4">
          <button
            type="button"
            aria-label="Open navigation menu"
            className="lg:hidden"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <span className="sr-only">Open Navigation</span>
            <svg width="24" height="24" aria-hidden="true" role="img" focusable="false" viewBox="0 0 24 24" fill="none">
              <path fillRule="evenodd" clipRule="evenodd" d="M4.5 6H19.5V7.5H4.5V6ZM4.5 12H19.5V13.5H4.5V12ZM19.5 18H4.5V19.5H19.5V18Z" fill="currentColor"></path>
            </svg>
          </button>
          <Link to={ROUTES.PUBLIC.HOME} aria-label="Healthcare Booking logo">
            <span className="text-xl font-bold text-blue-600">Healthcare Booking</span>
          </Link>
        </div>

        <nav className={`bg-white absolute z-[100] top-0 right-0 left-0 transition transform origin-top-right h-screen lg:flex lg:h-auto overflow-scroll lg:overflow-visible lg:relative ${
          isMenuOpen ? 'block' : 'hidden'
        }`}>
          <div className="lg:hidden sticky top-0">
            <button
              type="button"
              aria-label="Toggle navigation"
              className="bg-slate-100 rounded-full p-1 m-3"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <span className="sr-only">Close Navigation</span>
              <svg width="24" height="24" viewBox="0 0 26 26" fill="none">
                <path d="M9.5459 9.54593L15.9099 15.9099" stroke="#1F2937" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"></path>
                <path d="M9.54595 15.9099L15.9099 9.54593" stroke="#1F2937" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"></path>
              </svg>
            </button>
          </div>

          <div className="lg:flex items-stretch">
            <ul className="px-6 lg:px-0 font-semibold lg:flex text-sm items-center">
              <li className="group relative">
                <a data-toggle="dropdown" href="#" className="hidden lg:inline-flex flex-row whitespace-nowrap hover:bg-slate-100 p-4 rounded-lg lg:items-center lg:py-2 lg:mx-2">
                  Đặt khám
                  <div className="hidden lg:inline-block dropdown-toggle self-center ml-1">
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1" strokeLinecap="round"/>
                    </svg>
                  </div>
                </a>
                <ul className="hidden group-hover:block absolute top-full left-0 bg-white shadow-lg rounded-lg p-2 min-w-[200px] z-50">
                  <li className="lg:mt-4">
                    <Link to={ROUTES.PUBLIC.DOCTORS} className="flex whitespace-nowrap hover:bg-slate-100 p-4 rounded-lg flex-col lg:items-start lg:p-4 lg:mx-4">
                      Đặt khám bác sĩ
                      <p className="hidden md:block text-sm font-normal text-gray-700">Đặt lịch khám không chờ đợi</p>
                    </Link>
                  </li>
                  <li className="lg:mt-4">
                    <Link to={ROUTES.PUBLIC.CLINICS} className="flex whitespace-nowrap hover:bg-slate-100 p-4 rounded-lg flex-col lg:items-start lg:p-4 lg:mx-4">
                      Đặt khám phòng khám
                      <p className="hidden md:block text-sm font-normal text-gray-700">Đa dạng chuyên khoa và dịch vụ</p>
                    </Link>
                  </li>
                  <li className="lg:mt-4">
                    <Link to={ROUTES.PUBLIC.SPECIALTIES} className="flex whitespace-nowrap hover:bg-slate-100 p-4 rounded-lg flex-col lg:items-start lg:p-4 lg:mx-4">
                      Đặt khám chuyên khoa
                      <p className="hidden md:block text-sm font-normal text-gray-700">Tìm kiếm theo chuyên khoa</p>
                    </Link>
                  </li>
                </ul>
              </li>
            </ul>
          </div>
        </nav>

        <div className="inline-flex items-center">
          <div className="inline-flex space-x-3 items-center">
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                    <span className="text-white text-sm font-semibold">
                      {user?.firstName?.[0]}{user?.lastName?.[0]}
                    </span>
                  </div>
                  <span className="text-sm font-medium text-gray-900">
                    {user?.firstName} {user?.lastName}
                  </span>
                  <svg
                    className={`w-4 h-4 text-gray-500 transition-transform ${
                      isDropdownOpen ? 'rotate-180' : ''
                    }`}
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
                    {!isAdmin && (
                      <>
                        <Link
                          to={ROUTES.PATIENT.APPOINTMENTS}
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-3 px-4 py-2 hover:bg-gray-100 text-gray-700"
                        >
                          <span>📅</span>
                          <span>Lịch khám</span>
                        </Link>
                        <Link
                          to={ROUTES.PATIENT.BILLING}
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-3 px-4 py-2 hover:bg-gray-100 text-gray-700"
                        >
                          <span>💳</span>
                          <span>Lịch sử thanh toán</span>
                        </Link>
                        <Link
                          to={ROUTES.PATIENT.PROFILE}
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-3 px-4 py-2 hover:bg-gray-100 text-gray-700"
                        >
                          <span>👤</span>
                          <span>Hồ sơ</span>
                        </Link>
                        <Link
                          to={ROUTES.PATIENT.ACCOUNT}
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-3 px-4 py-2 hover:bg-gray-100 text-gray-700"
                        >
                          <span>⚙️</span>
                          <span>Tài khoản</span>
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
              <div className="px-4">
                <Link to={ROUTES.PUBLIC.LOGIN} className="btn-outline my-2 py-2 whitespace-nowrap border-2 border-blue-600 text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 transition-colors">
                  Đăng nhập
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
