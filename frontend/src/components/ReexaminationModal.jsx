import { useState, useEffect } from 'react';
import api from '../config/api';

function ReexaminationModal({ history, onClose, onSuccess, formatTime }) {
  const today = new Date().toISOString().split('T')[0];
  const defaultDate =
    history?.reexaminationDate && history.reexaminationDate >= today
      ? history.reexaminationDate
      : today;

  const [selectedDate, setSelectedDate] = useState(defaultDate);
  const [schedules, setSchedules] = useState([]);
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const [loading, setLoading] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('PM_COD');

  const doctorId = history?.doctorId || history?.historyDoctor?.id;
  const clinicId = history?.booking?.clinicId || history?.booking?.clinic?.id;

  const fetchSchedules = async (date) => {
    if (!doctorId || !clinicId || !date) return;
    setLoading(true);
    setError('');
    try {
      const response = await api.get(`/schedules?available=true&doctorId=${doctorId}&clinicId=${clinicId}&date=${date}`);
      const data = response.data.data?.schedules || response.data.schedules || [];
      setSchedules(data);
      setSelectedSchedule(null);
    } catch (err) {
      console.error('Error fetching schedules:', err);
      setError('Không thể tải lịch khám. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedDate) {
      fetchSchedules(selectedDate);
    }
  }, []);

  const handleDateChange = (e) => {
    const date = e.target.value;
    setSelectedDate(date);
    fetchSchedules(date);
  };

  const handleBook = async () => {
    if (!selectedSchedule) {
      setError('Vui lòng chọn khung giờ tái khám');
      return;
    }
    setBookingLoading(true);
    setError('');
    try {
      const bookingResponse = await api.post('/bookings/re-examination', {
        historyId: history.id,
        scheduleId: selectedSchedule.id,
        reason: 'Tái khám',
        paymentMethod,
      });
      const bookingData = bookingResponse.data.data;

      if (paymentMethod === 'PM_VNPAY') {
        const payment = bookingData?.payment;
        const paymentId = payment?.id;

        if (!paymentId) {
          throw new Error('Không thể tạo phiên thanh toán VNPay');
        }

        const vnpayResponse = await api.post('/payments/vnpay/create', {
          paymentId,
        });
        const paymentUrl = vnpayResponse.data.data?.paymentUrl;

        if (paymentUrl) {
          window.location.href = paymentUrl;
        } else {
          throw new Error('Không thể tạo link thanh toán VNPay');
        }
      }

      onSuccess();
      onClose();
    } catch (err) {
      console.error('Error booking re-examination:', err);
      setError(err.response?.data?.message || err.message || 'Đặt lịch tái khám thất bại');
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/70 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white p-6">
          <h3 className="text-xl font-bold text-gray-900">Đặt lịch tái khám</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-sm text-yellow-800 space-y-1">
            <p>
              Bác sĩ đề nghị tái khám vào ngày{' '}
              <span className="font-semibold">
                {history?.reexaminationDate
                  ? new Date(history.reexaminationDate).toLocaleDateString('vi-VN')
                  : 'Chưa xác định'}
              </span>
            </p>
            <p>
              <span className="font-medium">Bác sĩ:</span>{' '}
              {history?.historyDoctor
                ? `BS. ${history.historyDoctor.firstName} ${history.historyDoctor.lastName}`
                : 'Chưa xác định'}
            </p>
            {history?.booking?.clinic && (
              <div>
                <p>
                  <span className="font-medium">Phòng khám:</span>{' '}
                  {history.booking.clinic.name}
                </p>
                {history.booking.clinic.address && (
                  <p className="text-xs">
                    <span className="font-medium">Địa chỉ:</span>{' '}
                    {history.booking.clinic.address}
                  </p>
                )}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Chọn ngày tái khám</label>
            <input
              type="date"
              value={selectedDate}
              min={today}
              onChange={handleDateChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {loading ? (
            <div className="text-center text-gray-500 py-4">Đang tải lịch khám...</div>
          ) : schedules.length === 0 ? (
            <div className="text-center text-gray-500 py-4">
              Không có lịch khám trống cho ngày đã chọn
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Chọn khung giờ</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {schedules.map((schedule) => {
                  const isSelected = selectedSchedule?.id === schedule.id;
                  const timeLabel = formatTime
                    ? formatTime(schedule.timeType)
                    : schedule.timeType;
                  const remaining = (schedule.maxNumber || 0) - (schedule.currentNumber || 0);
                  return (
                    <button
                      key={schedule.id}
                      type="button"
                      onClick={() => setSelectedSchedule(schedule)}
                      className={`px-3 py-2 text-sm rounded-lg border text-center transition-colors ${
                        isSelected
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-gray-700 border-gray-300 hover:border-blue-500'
                      }`}
                    >
                      <div>{timeLabel}</div>
                      <div className="text-xs opacity-80">Còn {remaining} chỗ</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {selectedSchedule && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Phương thức thanh toán</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('PM_COD')}
                  className={`px-3 py-2 text-sm rounded-lg border text-center transition-colors ${
                    paymentMethod === 'PM_COD'
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-blue-500'
                  }`}
                >
                  Thanh toán tại phòng khám
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('PM_VNPAY')}
                  className={`px-3 py-2 text-sm rounded-lg border text-center transition-colors ${
                    paymentMethod === 'PM_VNPAY'
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-blue-500'
                  }`}
                >
                  Thanh toán VNPay
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm">
              {error}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-gray-200 p-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-gray-200 px-5 py-2 text-gray-700 hover:bg-gray-300"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={handleBook}
            disabled={bookingLoading || !selectedSchedule}
            className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {bookingLoading ? 'Đang đặt...' : 'Đặt lịch tái khám'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ReexaminationModal;
