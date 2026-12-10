import { useNavigate, useSearchParams } from 'react-router-dom';

function BookingFailed() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const message = searchParams.get('message') || 'Giao dịch thanh toán không thành công.';
  const bookingId = searchParams.get('bookingId');

  const handleRetry = () => {
    navigate('/patient/appointments');
  };

  const handleGoHome = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="max-w-lg w-full mx-4">
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center">
              <svg className="w-12 h-12 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Thanh toán thất bại
          </h1>

          <p className="text-gray-600 mb-6">{message}</p>

          <div className="bg-yellow-50 rounded-lg p-4 mb-6 text-left">
            <h3 className="font-semibold text-yellow-900 mb-2">Bạn có thể:</h3>
            <ul className="text-sm text-yellow-800 space-y-1">
              <li>• Thử lại thanh toán trong mục lịch đặt của bạn</li>
              <li>• Kiểm tra số dư tài khoản / thẻ</li>
              <li>• Liên hệ hỗ trợ nếu vấn đề tiếp diễn</li>
            </ul>
          </div>

          <div className="space-y-3">
            <button
              onClick={handleRetry}
              className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Xem lịch đặt của tôi
            </button>
            <button
              onClick={handleGoHome}
              className="w-full px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
            >
              Về trang chủ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BookingFailed;
