import { useState, useEffect } from 'react';
import api from '../../config/api';

function PatientRescheduleRequestModal({ booking, onClose, onSuccess }) {
  const [doctors, setDoctors] = useState([]);
  const [availableSchedules, setAvailableSchedules] = useState([]);
  const [timeAllcodes, setTimeAllcodes] = useState([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTimeType, setSelectedTimeType] = useState('');
  const [reason, setReason] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('PM_COD');
  const [oldPrice, setOldPrice] = useState(0);
  const [newPrice, setNewPrice] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!booking?.clinicId) return;
    fetchDoctors();
    fetchTimeAllcodes();
    const rawOldPrice =
      booking.doctor?.doctorInfor?.priceData?.valueEn ||
      booking.doctor?.doctorInfor?.priceData?.valueVi ||
      '0';
    setOldPrice(Number(String(rawOldPrice).replace(/[^0-9]/g, '')) || 0);
  }, [booking]);

  useEffect(() => {
    if (selectedDoctorId && selectedDate) {
      fetchSchedules();
    } else {
      setAvailableSchedules([]);
      setSelectedTimeType('');
    }
    if (selectedDoctorId) {
      fetchDoctorDetail(selectedDoctorId);
    } else {
      setNewPrice(0);
    }
  }, [selectedDoctorId, selectedDate]);

  const fetchDoctors = async () => {
    try {
      const response = await api.get(`/users/doctors/clinic/${booking.clinicId}`);
      const doctorList = response.data?.data?.doctors || [];
      setDoctors(doctorList.filter((d) => d.id !== booking.doctorId));
    } catch (error) {
      console.error('Error fetching doctors:', error);
      setError('Không thể tải danh sách bác sĩ');
    }
  };

  const fetchTimeAllcodes = async () => {
    try {
      const response = await api.get('/allcodes?type=TIME');
      const data = response.data?.data?.allcodes || [];
      setTimeAllcodes(data);
    } catch (error) {
      console.error('Error fetching time allcodes:', error);
    }
  };

  const fetchDoctorDetail = async (doctorId) => {
    try {
      const response = await api.get(`/users/doctors/${doctorId}`);
      const doctorData = response.data?.data?.doctor;
      const rawPrice = doctorData?.doctorInfor?.priceData?.valueEn || doctorData?.doctorInfor?.priceData?.valueVi || '0';
      const numericPrice = Number(String(rawPrice).replace(/[^0-9]/g, '')) || 0;
      setNewPrice(numericPrice);
    } catch (error) {
      console.error('Error fetching doctor detail:', error);
      setNewPrice(0);
    }
  };

  const fetchSchedules = async () => {
    try {
      const response = await api.get('/schedules', {
        params: {
          available: 'true',
          doctorId: selectedDoctorId,
          date: selectedDate,
          clinicId: booking.clinicId,
        },
      });
      const schedules = response.data?.data?.schedules || [];
      setAvailableSchedules(schedules.filter((s) => s.status === 'AVAILABLE'));
      setSelectedTimeType('');
    } catch (error) {
      console.error('Error fetching schedules:', error);
      setError('Không thể tải lịch khám');
    }
  };

  const getTimeLabel = (timeType) => {
    const timeCode = timeAllcodes.find((t) => t.keyMap === timeType);
    return timeCode?.valueVi || timeType;
  };

  const getShift = (timeType) => {
    const num = parseInt(timeType.replace('T', ''), 10);
    if (num <= 4) return 'Ca sáng';
    if (num <= 8) return 'Ca chiều';
    return 'Ca tối';
  };

  const sortedSchedules = [...availableSchedules].sort((a, b) => {
    const numA = parseInt(a.timeType.replace('T', ''), 10);
    const numB = parseInt(b.timeType.replace('T', ''), 10);
    return numA - numB;
  });

  const groupedSchedules = sortedSchedules.reduce((groups, schedule) => {
    const shift = getShift(schedule.timeType);
    if (!groups[shift]) groups[shift] = [];
    groups[shift].push(schedule);
    return groups;
  }, {});

  const priceDiff = newPrice - oldPrice;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedDoctorId || !selectedDate || !selectedTimeType) {
      setError('Vui lòng chọn đầy đủ bác sĩ, ngày và giờ');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await api.post(`/bookings/${booking.id}/request-reschedule`, {
        newDoctorId: Number(selectedDoctorId),
        newDate: selectedDate,
        newTimeType: selectedTimeType,
        reason,
        paymentMethod,
      });
      onSuccess();
      onClose();
    } catch (error) {
      setError(error.response?.data?.message || 'Gửi yêu cầu thất bại');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-bold mb-4">Yêu cầu đổi bác sĩ</h2>

        <div className="bg-gray-50 p-4 rounded-lg mb-4 space-y-2 text-sm">
          <p><strong>Bệnh nhân:</strong> {booking.patientName}</p>
          <p><strong>Phòng khám:</strong> {booking.clinic?.name}</p>
          <p><strong>Bác sĩ hiện tại:</strong> {booking.doctor?.firstName} {booking.doctor?.lastName}</p>
          <p><strong>Ngày hiện tại:</strong> {formatDate(booking.date)}</p>
          <p><strong>Khung giờ hiện tại:</strong> {getTimeLabel(booking.timeType)}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Bác sĩ mới</label>
            <select
              value={selectedDoctorId}
              onChange={(e) => setSelectedDoctorId(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2"
              required
            >
              <option value="">Chọn bác sĩ</option>
              {doctors.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>
                  BS. {doctor.firstName} {doctor.lastName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Ngày khám mới</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Khung giờ mới</label>
            <select
              value={selectedTimeType}
              onChange={(e) => setSelectedTimeType(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2"
              required
              disabled={!selectedDoctorId || !selectedDate}
            >
              <option value="">Chọn khung giờ</option>
              {Object.entries(groupedSchedules).map(([shift, schedules]) => (
                <optgroup key={shift} label={shift}>
                  {schedules.map((schedule) => (
                    <option key={schedule.id} value={schedule.timeType}>
                      {getTimeLabel(schedule.timeType)} ({schedule.currentNumber}/{schedule.maxNumber})
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Lý do đổi bác sĩ</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2"
              rows="3"
              placeholder="Nhập lý do"
            />
          </div>

          {selectedDoctorId && (
            <div className="bg-blue-50 p-4 rounded-lg space-y-2 text-sm">
              <p><strong>Giá khám hiện tại:</strong> {oldPrice.toLocaleString('vi-VN')} VNĐ</p>
              <p><strong>Giá khám bác sĩ mới:</strong> {newPrice.toLocaleString('vi-VN')} VNĐ</p>
              {priceDiff > 0 && (
                <>
                  <p className="text-red-700">
                    <strong>Chênh lệch:</strong> +{priceDiff.toLocaleString('vi-VN')} VNĐ
                    <br />
                    <span className="text-xs">Bạn cần thanh toán thêm {priceDiff.toLocaleString('vi-VN')} VNĐ khi được duyệt đổi bác sĩ khác.</span>
                  </p>
                  <div className="mt-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phương thức thanh toán chênh lệch</label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2"
                    >
                      <option value="PM_COD">Thanh toán tại quầy (COD)</option>
                      <option value="PM_VNPAY">Thanh toán VNPay</option>
                    </select>
                  </div>
                </>
              )}
              {priceDiff < 0 && (
                <p className="text-green-700">
                  <strong>Chênh lệch:</strong> {priceDiff.toLocaleString('vi-VN')} VNĐ
                  <br />
                  <span className="text-xs">Bạn sẽ được hoàn {Math.abs(priceDiff).toLocaleString('vi-VN')} VNĐ khi được duyệt đổi bác sĩ khác.</span>
                </p>
              )}
              {priceDiff === 0 && (
                <p className="text-gray-700"><strong>Giá không đổi.</strong></p>
              )}
            </div>
          )}

          {error && (
            <div className="text-red-600 text-sm bg-red-50 p-2 rounded">{error}</div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
              disabled={loading}
            >
              Hủy
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
              disabled={loading}
            >
              {loading ? 'Đang gửi...' : 'Gửi yêu cầu'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default PatientRescheduleRequestModal;
