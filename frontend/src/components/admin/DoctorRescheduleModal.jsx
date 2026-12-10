import { useState, useEffect } from 'react';
import api from '../../config/api';

function DoctorRescheduleModal({ booking, onClose, onSuccess }) {
  const [doctors, setDoctors] = useState([]);
  const [availableSchedules, setAvailableSchedules] = useState([]);
  const [timeAllcodes, setTimeAllcodes] = useState([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTimeType, setSelectedTimeType] = useState('');
  const [reason, setReason] = useState(booking.cancelReason || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [oldPrice, setOldPrice] = useState(0);
  const [newPrice, setNewPrice] = useState(0);
  const [priceDiff, setPriceDiff] = useState(0);

  useEffect(() => {
    if (!booking?.clinicId) return;
    fetchDoctors();
    fetchTimeAllcodes();
    if (booking.payment?.amount) {
      setOldPrice(Number(booking.payment.amount));
    }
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
      setSelectedDoctor(null);
      setNewPrice(0);
      setPriceDiff(0 - oldPrice);
    }
  }, [selectedDoctorId, selectedDate, oldPrice]);

  const fetchDoctors = async () => {
    try {
      const response = await api.get(`/users/doctors/clinic/${booking.clinicId}`);
      const doctorList = response.data?.data?.doctors || [];
      setDoctors(doctorList);
    } catch (error) {
      console.error('Error fetching doctors:', error);
      setError('Không thể tải danh sách bác sĩ');
    }
  };

  const fetchDoctorDetail = async (doctorId) => {
    try {
      const response = await api.get(`/users/doctors/${doctorId}`);
      const doctorData = response.data?.data?.doctor;
      setSelectedDoctor(doctorData);

      const rawPrice = doctorData?.doctorInfor?.priceData?.valueEn || doctorData?.doctorInfor?.priceData?.valueVi || '0';
      const numericPrice = Number(String(rawPrice).replace(/[^0-9]/g, '')) || 0;
      setNewPrice(numericPrice);
      setPriceDiff(numericPrice - oldPrice);
    } catch (error) {
      console.error('Error fetching doctor detail:', error);
      setNewPrice(0);
      setPriceDiff(0 - oldPrice);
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

  const fetchSchedules = async () => {
    try {
      const response = await api.get('/schedules', {
        params: {
          available: 'true',
          doctorId: selectedDoctorId,
          date: selectedDate,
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedDoctorId || !selectedDate || !selectedTimeType) {
      setError('Vui lòng chọn đầy đủ bác sĩ, ngày và giờ');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await api.patch(`/bookings/${booking.id}/reschedule-doctor`, {
        newDoctorId: Number(selectedDoctorId),
        newDate: selectedDate,
        newTimeType: selectedTimeType,
        reason,
      });
      onSuccess();
      onClose();
    } catch (error) {
      setError(error.response?.data?.message || 'Đổi bác sĩ thất bại');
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
    <div className="fixed inset-0 bg-white/70 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 p-6 max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-bold mb-4">Đổi bác sĩ</h2>

        <div className="bg-gray-50 p-4 rounded-lg mb-4 space-y-2 text-sm">
          <p><strong>Bệnh nhân:</strong> {booking.patientName}</p>
          <p><strong>Phòng khám:</strong> {booking.clinic?.name}</p>
          <p><strong>Bác sĩ cũ:</strong> {booking.doctor?.firstName} {booking.doctor?.lastName}</p>
          <p><strong>Ngày cũ:</strong> {formatDate(booking.date)}</p>
          <p><strong>Khung giờ cũ:</strong> {getTimeLabel(booking.timeType)}</p>
          {booking.cancelReason && (
            <p><strong>Lý do bác sĩ hủy:</strong> {booking.cancelReason}</p>
          )}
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
            <label className="block text-sm font-medium text-gray-700 mb-1">Lý do</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2"
              rows="3"
              placeholder="Lý do đổi bác sĩ"
            />
          </div>

          {selectedDoctorId && (
            <div className="bg-blue-50 p-4 rounded-lg space-y-2 text-sm">
              <p><strong>Giá khám bác sĩ cũ:</strong> {oldPrice.toLocaleString('vi-VN')} VNĐ</p>
              <p><strong>Giá khám bác sĩ mới:</strong> {newPrice.toLocaleString('vi-VN')} VNĐ</p>
              {priceDiff > 0 && (
                <p className="text-blue-700">
                  <strong>Chênh lệch:</strong> +{priceDiff.toLocaleString('vi-VN')} VNĐ
                  <br />
                  <span className="text-xs">Bệnh nhân sẽ được thông báo nhưng không phải trả thêm (do bác sĩ hủy lịch).</span>
                </p>
              )}
              {priceDiff < 0 && (
                <p className="text-green-700">
                  <strong>Chênh lệch:</strong> {priceDiff.toLocaleString('vi-VN')} VNĐ
                  <br />
                  <span className="text-xs">Bệnh nhân sẽ được hoàn {Math.abs(priceDiff).toLocaleString('vi-VN')} VNĐ khi xác nhận.</span>
                </p>
              )}
              {priceDiff === 0 && (
                <p className="text-gray-700">
                  <strong>Giá không đổi.</strong>
                </p>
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
              {loading ? 'Đang xử lý...' : 'Xác nhận đổi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default DoctorRescheduleModal;