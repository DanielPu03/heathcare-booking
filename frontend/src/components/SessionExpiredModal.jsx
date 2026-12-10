import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setSessionExpired } from '../features/auth/authSlice';

function SessionExpiredModal() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const show = useAppSelector((state) => state.auth.showSessionExpired);

  if (!show) return null;

  const handleLogin = () => {
    dispatch(setSessionExpired(false));
    navigate('/login');
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-white/70 backdrop-blur-sm">
      <div className="bg-white rounded-lg shadow-lg p-6 w-[420px] max-w-[90%]">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
            <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900">Thông báo</h3>
        </div>
        <p className="text-gray-600 mb-6">
          Phiên đăng nhập của bạn đã hết. Vui lòng đăng nhập lại để tiếp tục sử dụng hệ thống.
        </p>
        <div className="flex justify-end">
          <button
            onClick={handleLogin}
            className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Đăng nhập lại
          </button>
        </div>
      </div>
    </div>
  );
}

export default SessionExpiredModal;
