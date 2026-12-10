import { useState, useEffect } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import api from '../../config/api';

function BookingSuccess() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const bookingIdParam = searchParams.get('bookingId');

  const [fetchedBooking, setFetchedBooking] = useState(null);
  const [fetchedDoctor, setFetchedDoctor] = useState(null);
  const [fetchedClinic, setFetchedClinic] = useState(null);
  const [timeAllcodes, setTimeAllcodes] = useState([]);

  useEffect(() => {
    fetchTimeAllcodes();
    // When redirected back from VNPay, only bookingId is available via query param
    if (!location.state?.booking && bookingIdParam) {
      const fetchBooking = async () => {
        try {
          const response = await api.get(`/bookings/${bookingIdParam}`);
          const booking = response.data.data.booking;
          setFetchedBooking(booking);
          if (booking?.clinicId) {
            try {
              const clinicRes = await api.get(`/clinics/${booking.clinicId}`);
              setFetchedClinic(clinicRes.data.data.clinic);
            } catch (clinicErr) {
              console.error('Error fetching clinic:', clinicErr);
            }
          }
          if (booking?.doctorId) {
            try {
              const docRes = await api.get(`/users/doctors/${booking.doctorId}`);
              setFetchedDoctor(docRes.data.data.doctor);
            } catch (docErr) {
              console.error('Error fetching doctor:', docErr);
            }
          }
        } catch (error) {
          console.error('Error fetching booking:', error);
        }
      };
      fetchBooking();
    }
  }, [bookingIdParam, location.state]);

  const bookingData = location.state?.booking || fetchedBooking;
  const doctorData = location.state?.doctor || fetchedDoctor;
  const clinicData = location.state?.clinic || bookingData?.clinicData || fetchedClinic || doctorData?.Doctor_Infor?.clinicData;
  const date = location.state?.date || fetchedBooking?.date;
  const timeType = location.state?.timeType || fetchedBooking?.timeType;

  // Email xác nhận sẽ được gửi sau khi thanh toán thành công (từ backend payment flow)
  // Không gọi /notify ở đây để tránh gửi email trước khi thanh toán

  const handleGoHome = () => {
    navigate('/');
  };

  const handleViewBookings = () => {
    navigate('/patient/appointments');
  };

  const formatTime = (timeType) => {
    const timeCode = timeAllcodes.find(t => t.keyMap === timeType);
    return timeCode?.valueVi || timeType;
  };

  const fetchTimeAllcodes = async () => {
    try {
      const response = await api.get('/allcodes?type=TIME');
      const data = response.data.data?.allcodes || response.data.allcodes || response.data || [];
      setTimeAllcodes(data);
    } catch (error) {
      console.error('Error fetching time allcodes:', error);
    }
  };

  const formatDate = (dateValue) => {
    if (!dateValue) return '-';
    if (dateValue instanceof Date && !isNaN(dateValue)) {
      return dateValue.toLocaleDateString('vi-VN');
    }
    if (typeof dateValue === 'string') {
      const ddMmYyyy = dateValue.match(/^(\d{2})-(\d{2})-(\d{4})$/);
      if (ddMmYyyy) {
        const [, day, month, year] = ddMmYyyy;
        return new Date(`${year}-${month}-${day}`).toLocaleDateString('vi-VN');
      }
      const yyyyMmDd = dateValue.match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (yyyyMmDd) {
        const [, year, month, day] = yyyyMmDd;
        return new Date(`${year}-${month}-${day}`).toLocaleDateString('vi-VN');
      }
      const d = new Date(dateValue);
      if (!isNaN(d)) return d.toLocaleDateString('vi-VN');
    }
    return '-';
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="max-w-lg w-full mx-4">
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
              <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Đặt lịch thành công!
          </h1>

          <p className="text-gray-600 mb-6">
            Lịch khám của bạn đã được ghi nhận thành công. Bạn sẽ nhận được email xác nhận khi bác sĩ chấp nhận lịch khám.
          </p>

          {bookingData && (
            <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
              <h3 className="font-semibold text-gray-900 mb-3">Thông tin đặt lịch:</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Mã phiếu khám:</span>
                  <span className="font-medium">{bookingData.bookingCode || bookingData.token}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Bác sĩ:</span>
                  <span className="font-medium">BS. {doctorData?.firstName} {doctorData?.lastName}</span>
                </div>
                {doctorData?.Doctor_Infor?.specialtyData && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Chuyên khoa:</span>
                    <span className="font-medium">{doctorData.Doctor_Infor.specialtyData.name}</span>
                  </div>
                )}
                {clinicData && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Phòng khám:</span>
                      <span className="font-medium">{clinicData.name}</span>
                    </div>
                    {clinicData.address && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Địa chỉ:</span>
                        <span className="font-medium text-right">{clinicData.address}</span>
                      </div>
                    )}
                  </>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-600">Ngày khám:</span>
                  <span className="font-medium">{formatDate(date)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Giờ khám:</span>
                  <span className="font-medium">{formatTime(timeType)}</span>
                </div>
                {doctorData?.doctorInfor?.priceData?.valueVi && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Giá khám:</span>
                    <span className="font-medium">{doctorData.doctorInfor.priceData.valueVi}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="bg-blue-50 rounded-lg p-4 mb-6 text-left">
            <h3 className="font-semibold text-blue-900 mb-2">Thông tin quan trọng:</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Vui lòng kiểm tra email để nhận thông báo</li>
              <li>• Đến trước 15 phút để hoàn tất thủ tục</li>
              <li>• Mang theo CCCD/CMND và thẻ BHYT (nếu có)</li>
            </ul>
          </div>

          <div className="space-y-3">
            <button
              onClick={handleViewBookings}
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

export default BookingSuccess;
