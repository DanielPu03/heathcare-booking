import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../../config/api';

function BookingConfirmation() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const [doctor, setDoctor] = useState(null);
  const [user, setUser] = useState(null);
  const [bookingInfo, setBookingInfo] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const doctorId = searchParams.get('doctorId');
    const date = searchParams.get('date');
    const timeType = searchParams.get('timeType');
    const patientId = searchParams.get('patientId');
    const bookingForSelf = searchParams.get('bookingForSelf') === 'true';
    const hasEditedPatientInfo = searchParams.has('patientName');
    const reason = searchParams.get('reason') || '';

    const familyMemberInfo = {
      patientName: searchParams.get('patientName') || '',
      patientEmail: searchParams.get('patientEmail') || '',
      patientPhone: searchParams.get('patientPhone') || '',
      patientDOB: searchParams.get('patientDOB') || '',
      patientGender: searchParams.get('patientGender') || '',
      patientRelationship: searchParams.get('patientRelationship') || '',
    };

    if (doctorId && date && timeType && patientId) {
      fetchDoctor(doctorId);
      if (bookingForSelf && !hasEditedPatientInfo) {
        fetchUser();
      }
      setBookingInfo({ 
        date, 
        timeType, 
        patientId, 
        bookingForSelf, 
        hasEditedPatientInfo,
        familyMemberInfo,
        reason
      });
    } else {
      navigate('/doctors');
    }
  }, [searchParams, navigate]);

  const fetchDoctor = async (doctorId) => {
    try {
      const response = await api.get(`/users/doctors/${doctorId}`);
      setDoctor(response.data.data.doctor);
    } catch (error) {
      console.error('Error fetching doctor:', error);
      setError('Không thể tải thông tin bác sĩ');
    }
  };

  const fetchUser = async () => {
    try {
      const response = await api.get('/auth/me');
      setUser(response.data.data.user);
    } catch (error) {
      console.error('Error fetching user:', error);
    }
  };

  const getTimeRange = (timeType) => {
    const timeRanges = {
      'T1': '08:00-09:00',
      'T2': '09:00-10:00',
      'T3': '10:00-11:00',
      'T4': '11:00-12:00',
      'T5': '13:00-14:00',
      'T6': '14:00-15:00',
      'T7': '15:00-16:00',
      'T8': '16:00-17:00',
      'T9': '14:00-14:30',
      'T10': '14:30-15:00',
      'T11': '15:00-15:30',
      'T12': '15:30-16:00',
      'T13': '16:00-16:30',
      'T14': '16:30-17:00',
      'T15': '17:00-17:30',
      'T16': '17:30-18:00',
      'T17': '18:00-18:30',
      'T18': '18:30-19:00',
    };
    return timeRanges[timeType] || timeType;
  };

  const handleConfirmBooking = async () => {
    setIsSubmitting(true);
    setError(null);

    try {
      // Convert date from DD-MM-YYYY to YYYY-MM-DD
      const dateParts = bookingInfo.date.split('-');
      const isoDate = `${dateParts[2]}-${dateParts[1]}-${dateParts[0]}`;

      // Call backend API to create booking
      const bookingData = {
        doctorId: searchParams.get('doctorId'),
        date: isoDate,
        timeType: bookingInfo.timeType,
      };

      if (bookingInfo.reason) {
        bookingData.reason = bookingInfo.reason;
      }

      // Add family member info if booking for someone else
      if (!bookingInfo.bookingForSelf) {
        bookingData.patientName = bookingInfo.familyMemberInfo.patientName;
        bookingData.patientEmail = bookingInfo.familyMemberInfo.patientEmail;
        bookingData.patientPhone = bookingInfo.familyMemberInfo.patientPhone;
        if (bookingInfo.familyMemberInfo.patientDOB) {
          bookingData.patientDOB = bookingInfo.familyMemberInfo.patientDOB;
        }
        if (bookingInfo.familyMemberInfo.patientGender) {
          bookingData.patientGender = bookingInfo.familyMemberInfo.patientGender;
        }
        bookingData.patientRelationship = bookingInfo.familyMemberInfo.patientRelationship;
      } else if (bookingInfo.hasEditedPatientInfo) {
        bookingData.patientName = bookingInfo.familyMemberInfo.patientName;
        bookingData.patientEmail = bookingInfo.familyMemberInfo.patientEmail;
        bookingData.patientPhone = bookingInfo.familyMemberInfo.patientPhone;
        if (bookingInfo.familyMemberInfo.patientDOB) {
          bookingData.patientDOB = bookingInfo.familyMemberInfo.patientDOB;
        }
        if (bookingInfo.familyMemberInfo.patientGender) {
          bookingData.patientGender = bookingInfo.familyMemberInfo.patientGender;
        }
        bookingData.patientRelationship = 'SELF';
      }

      const response = await api.post('/bookings', bookingData);

      if (response.data.success || response.status === 201) {
        // Navigate to success page with booking info
        navigate('/booking/success', {
          state: {
            booking: response.data.data.booking,
            doctor: doctor,
            date: bookingInfo.date,
            timeType: bookingInfo.timeType,
          }
        });
      } else {
        setError('Không thể đặt lịch. Vui lòng thử lại.');
      }
    } catch (error) {
      console.error('Error creating booking:', error);
      setError(error.response?.data?.message || 'Có lỗi xảy ra. Vui lòng thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  if (error && !doctor) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button onClick={() => navigate('/doctors')} className="text-blue-600 hover:underline">
            Quay lại danh sách bác sĩ
          </button>
        </div>
      </div>
    );
  }

  if (!doctor || !bookingInfo) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">Đang tải...</div>
      </div>
    );
  }

  if (bookingInfo.bookingForSelf && !bookingInfo.hasEditedPatientInfo && !user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">Đang tải thông tin...</div>
      </div>
    );
  }

  // Patient data - use family member info if provided, otherwise use user info
  const patientData = bookingInfo.hasEditedPatientInfo ? {
    name: bookingInfo.familyMemberInfo.patientName,
    email: bookingInfo.familyMemberInfo.patientEmail,
    phone: bookingInfo.familyMemberInfo.patientPhone,
    dob: bookingInfo.familyMemberInfo.patientDOB || '-',
    gender: bookingInfo.familyMemberInfo.patientGender === 'M' ? 'Nam' : bookingInfo.familyMemberInfo.patientGender === 'F' ? 'Nữ' : 'Khác',
    relationship: bookingInfo.familyMemberInfo.patientRelationship,
  } : user ? {
    id: user.id,
    name: `${user.firstName} ${user.lastName}`,
    email: user.email,
    phone: user.phoneNumber || '-',
    dob: user.dob || '-',
    gender: user.gender === 'M' ? 'Nam' : user.gender === 'F' ? 'Nữ' : 'Khác',
  } : null;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Xác nhận đặt lịch khám</h1>

          {/* Booking Summary */}
          <div className="space-y-6">
            {/* Doctor Info */}
            <div className="border-b border-gray-200 pb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Thông tin bác sĩ</h2>
              <div className="flex items-start gap-4">
                {doctor.image ? (
                  <img
                    src={doctor.image}
                    alt={doctor.firstName}
                    className="w-20 h-20 rounded-lg object-cover"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-lg bg-gray-200 flex items-center justify-center">
                    <span className="text-gray-400">No img</span>
                  </div>
                )}
                <div className="flex-1">
                  <p className="font-semibold text-lg text-gray-900">
                    BS. {doctor.firstName} {doctor.lastName}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">{doctor.address || 'Chưa có địa chỉ'}</p>
                  {doctor.doctorInfor?.priceData?.valueVi && (
                    <p className="text-sm text-gray-600 mt-1">
                      Giá khám: {doctor.doctorInfor.priceData.valueVi}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Appointment Info */}
            <div className="border-b border-gray-200 pb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Thông tin đặt lịch</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Ngày khám</p>
                  <p className="font-semibold text-gray-900">{bookingInfo.date}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Khung giờ</p>
                  <p className="font-semibold text-gray-900">{getTimeRange(bookingInfo.timeType)}</p>
                </div>
              </div>
              {bookingInfo.reason && (
                <div className="mt-4 bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Lý do khám</p>
                  <p className="font-semibold text-gray-900">{bookingInfo.reason}</p>
                </div>
              )}
            </div>

            {/* Patient Info */}
            <div className="border-b border-gray-200 pb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Thông tin bệnh nhân</h2>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Họ và tên</p>
                    <p className="font-semibold text-gray-900">{patientData.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Email</p>
                    <p className="font-semibold text-gray-900">{patientData.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Số điện thoại</p>
                    <p className="font-semibold text-gray-900">{patientData.phone}</p>
                  </div>
                  {patientData.dob && (
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Ngày sinh</p>
                      <p className="font-semibold text-gray-900">{patientData.dob}</p>
                    </div>
                  )}
                  {patientData.gender && (
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Giới tính</p>
                      <p className="font-semibold text-gray-900">{patientData.gender}</p>
                    </div>
                  )}
                  {patientData.relationship && (
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Mối quan hệ</p>
                      <p className="font-semibold text-gray-900">
                        {patientData.relationship === 'SPOUSE' ? 'Vợ/Chồng' :
                         patientData.relationship === 'CHILD' ? 'Con' :
                         patientData.relationship === 'PARENT' ? 'Cha mẹ' : 'Khác'}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Note */}
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Ghi chú</h2>
              <p className="text-gray-600 text-sm">
                Vui lòng đến trước 15 phút để hoàn tất thủ tục đăng ký. Mang theo CCCD/CMND 
                và thẻ bảo hiểm y tế (nếu có).
              </p>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-8 flex flex-col sm:flex-row gap-4">
            <button
              onClick={handleBack}
              disabled={isSubmitting}
              className="flex-1 px-6 py-3 border border-gray-300 rounded-lg text-gray-700 font-semibold hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Quay lại
            </button>
            <button
              onClick={handleConfirmBooking}
              disabled={isSubmitting}
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Đang xử lý...' : 'Xác nhận đặt lịch'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BookingConfirmation;
