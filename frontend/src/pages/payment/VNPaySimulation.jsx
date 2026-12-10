import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../../config/api';

function VNPaySimulation() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [bookingInfo, setBookingInfo] = useState(null);

  const bookingId = searchParams.get('bookingId');

  useEffect(() => {
    if (bookingId) {
      fetchBookingInfo();
    }
  }, [bookingId]);

  const fetchBookingInfo = async () => {
    try {
      const response = await api.get(`/bookings/${bookingId}`);
      setBookingInfo(response.data.data.booking);
    } catch (error) {
      console.error('Error fetching booking info:', error);
    }
  };

  const handlePayment = async () => {
    setLoading(true);
    try {
      await api.post('/payments/vnpay/simulate', {
        bookingId,
        success: true,
      });
      navigate(`/booking/success?bookingId=${bookingId}`);
    } catch (error) {
      console.error('Error processing payment:', error);
      alert('Thanh toán thất bại. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate(`/booking?doctorId=${bookingInfo?.doctorId}`);
  };

  if (!bookingInfo) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4">Đang tải thông tin...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 to-blue-700 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-md w-full overflow-hidden">
        {/* VNPay Header */}
        <div className="bg-blue-600 text-white p-6 text-center">
          <div className="text-3xl font-bold mb-2">VNPAY</div>
          <div className="text-sm opacity-90">Cổng thanh toán trực tuyến</div>
        </div>

        {/* Payment Info */}
        <div className="p-6">
          <div className="bg-blue-50 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-gray-900 mb-3">Thông tin thanh toán</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Mã đơn hàng:</span>
                <span className="font-medium">{bookingInfo.bookingCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Số tiền:</span>
                <span className="font-bold text-blue-600">200,000 VNĐ</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Loại thanh toán:</span>
                <span className="font-medium">Thanh toán ngay</span>
              </div>
            </div>
          </div>

          {/* Bank Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Chọn ngân hàng
            </label>
            <select className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
              <option value="">-- Chọn ngân hàng --</option>
              <option value="VCB">Vietcombank</option>
              <option value="TCB">Techcombank</option>
              <option value="MB">Military Bank</option>
              <option value="BIDV">BIDV</option>
              <option value="VIB">VIB</option>
            </select>
          </div>

          {/* Card Type */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Loại thẻ
            </label>
            <div className="flex gap-4">
              <label className="flex items-center">
                <input type="radio" name="cardType" value="ATM" className="mr-2" defaultChecked />
                <span>Thẻ ATM</span>
              </label>
              <label className="flex items-center">
                <input type="radio" name="cardType" value="CREDIT" className="mr-2" />
                <span>Thẻ tín dụng</span>
              </label>
            </div>
          </div>

          {/* Warning */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <div className="flex items-start">
              <svg className="w-5 h-5 text-yellow-600 mr-2 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <div className="text-sm text-yellow-800">
                <p className="font-semibold mb-1">Lưu ý:</p>
                <p>Đây là môi trường mô phỏng cho mục đích phát triển và demo.</p>
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-3">
            <button
              onClick={handleCancel}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium"
            >
              Hủy bỏ
            </button>
            <button
              onClick={handlePayment}
              disabled={loading}
              className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {loading ? 'Đang xử lý...' : 'Thanh toán'}
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 text-center text-xs text-gray-500">
          <p>© 2024 VNPAY - Cổng thanh toán trực tuyến</p>
          <p className="mt-1">Môi trường mô phỏng (Simulation)</p>
        </div>
      </div>
    </div>
  );
}

export default VNPaySimulation;
