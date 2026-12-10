import { useState, useEffect, useMemo } from 'react';
import api from '../../config/api';
import { useAuth } from '../../hooks/useAuth';
import { getStatusStyle } from '../../config/constants';
import ReviewModal from '../../components/reviews/ReviewModal';
import MedicalRecordViewModal from '../../components/MedicalRecordViewModal';
import ReexaminationModal from '../../components/ReexaminationModal';
import PatientRescheduleRequestModal from '../../components/patient/PatientRescheduleRequestModal';

function PatientAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [medicalRecord, setMedicalRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [showMedicalModal, setShowMedicalModal] = useState(false);
  const [allMedicalRecords, setAllMedicalRecords] = useState([]);
  const [timeAllcodes, setTimeAllcodes] = useState([]);
  const [statusAllcodes, setStatusAllcodes] = useState([]);
  const [paymentAllcodes, setPaymentAllcodes] = useState([]);
  const [paymentMethodAllcodes, setPaymentMethodAllcodes] = useState([]);
  const [cancelling, setCancelling] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showReexaminationModal, setShowReexaminationModal] = useState(false);
  const [showBookingDetail, setShowBookingDetail] = useState(false);
  const [showRescheduleRequestModal, setShowRescheduleRequestModal] = useState(false);
  const [patientReviews, setPatientReviews] = useState([]);

  const { user } = useAuth();

  const bookingFiles = useMemo(() => {
    if (!selectedAppointment?.files) return [];
    try {
      const parsed =
        typeof selectedAppointment.files === 'string'
          ? JSON.parse(selectedAppointment.files)
          : selectedAppointment.files;
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [selectedAppointment?.files]);

  useEffect(() => {
    fetchAppointments();
    fetchTimeAllcodes();
    fetchStatusAllcodes();
    fetchPaymentAllcodes();
    fetchPaymentMethodAllcodes();
  }, []);

  useEffect(() => {
    if (selectedAppointment && selectedAppointment.statusId === 'S3') {
      fetchMedicalRecord(selectedAppointment.id);
    } else {
      setMedicalRecord(null);
    }
  }, [selectedAppointment]);

  useEffect(() => {
    if (user?.id) {
      fetchPatientReviews();
    }
  }, [user]);

  const fetchMedicalRecord = async (bookingId) => {
    try {
      const response = await api.get(`/histories/booking/${bookingId}`);
      const data = response.data.data?.history || response.data.history || response.data;
      setMedicalRecord(data);
      return data;
    } catch (error) {
      console.error('Error fetching medical record:', error);
      setMedicalRecord(null);
      return null;
    }
  };

  const openMedicalRecord = async () => {
    let record = medicalRecord;
    if (!record && selectedAppointment) {
      record = await fetchMedicalRecord(selectedAppointment.id);
    }
    setAllMedicalRecords(record ? [record] : []);
    setShowMedicalModal(true);
  };

  const fetchAppointments = async () => {
    try {
      const response = await api.get('/bookings/my-bookings');
      if (response.data.success) {
        const bookings = response.data.data.bookings || [];
        setAppointments(bookings);
        if (bookings.length > 0) {
          setSelectedAppointment(bookings[0]);
        }
      }
    } catch (err) {
      setError('Không thể tải lịch đặt lịch');
      console.error('Error fetching appointments:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPatientReviews = async () => {
    try {
      const response = await api.get(`/reviews/patient/${user.id}`);
      const reviews = response.data.data?.reviews || response.data.reviews || [];
      setPatientReviews(reviews);
    } catch (error) {
      console.error('Error fetching patient reviews:', error);
    }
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

  const fetchStatusAllcodes = async () => {
    try {
      const response = await api.get('/allcodes?type=STATUS');
      const data = response.data.data?.allcodes || response.data.allcodes || response.data || [];
      setStatusAllcodes(data);
    } catch (error) {
      console.error('Error fetching status allcodes:', error);
    }
  };

  const fetchPaymentAllcodes = async () => {
    try {
      const response = await api.get('/allcodes?type=PAYMENT_STATUS');
      const data = response.data.data?.allcodes || response.data.allcodes || response.data || [];
      setPaymentAllcodes(data);
    } catch (error) {
      console.error('Error fetching payment allcodes:', error);
    }
  };

  const fetchPaymentMethodAllcodes = async () => {
    try {
      const response = await api.get('/allcodes?type=PAYMENT_METHOD');
      const data = response.data.data?.allcodes || response.data.allcodes || response.data || [];
      setPaymentMethodAllcodes(data);
    } catch (error) {
      console.error('Error fetching payment method allcodes:', error);
    }
  };

  const getStatusLabel = (statusId) => {
    const statusData = statusAllcodes.find(s => s.keyMap === statusId);
    const label = statusData ? statusData.valueVi : statusId;
    const style = getStatusStyle(statusId, 'label').split(' ');
    return { label, color: style[0], bg: style[1] };
  };

  const getPaymentStatusLabel = (paymentStatus) => {
    const statusData = paymentAllcodes.find((s) => s.keyMap === paymentStatus);
    return statusData ? statusData.valueVi : paymentStatus;
  };

  const getPaymentMethodText = (paymentMethod) => {
    const method = paymentMethodAllcodes.find((m) => m.keyMap === paymentMethod);
    return method?.valueVi || paymentMethod || 'Chưa cập nhật';
  };

  const formatTime = (timeType) => {
    const timeCode = timeAllcodes.find(t => t.keyMap === timeType);
    return timeCode?.valueVi || timeType;
  };

  const hasReexaminationBooking = useMemo(() => {
    if (!selectedAppointment) return false;
    return appointments.some(
      (app) =>
        app.parentBookingId === selectedAppointment.id &&
        app.isReexamination &&
        !['S4', 'S6', 'S7'].includes(app.statusId)
    );
  }, [appointments, selectedAppointment]);

  const filteredAppointments = appointments.filter(appointment => {
    if (dateFilter) {
      const appointmentDate = typeof appointment.date === 'string'
        ? appointment.date
        : new Date(appointment.date).toISOString().split('T')[0];
      if (appointmentDate !== dateFilter) return false;
    }
    const query = searchQuery.toLowerCase();
    return (
      appointment.bookingCode?.toLowerCase().includes(query) ||
      appointment.token?.toLowerCase().includes(query) ||
      appointment.patientName?.toLowerCase().includes(query) ||
      appointment.doctor?.firstName?.toLowerCase().includes(query) ||
      appointment.doctor?.lastName?.toLowerCase().includes(query)
    );
  });

  const getSTT = (appointment) => {
    // For new bookings with stt field, use it. For old bookings, use index + 1
    if (appointment.stt) {
      return appointment.stt;
    }
    return appointments.indexOf(appointment) + 1;
  };

  const handleCancel = async () => {
    if (!selectedAppointment) return;
    if (!window.confirm('Bạn có chắc muốn hủy lịch khám này?')) return;
    setCancelling(true);
    try {
      await api.patch(`/bookings/${selectedAppointment.id}/cancel`);
      fetchAppointments();
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể hủy lịch khám');
    } finally {
      setCancelling(false);
    }
  };

  const handleConfirmReschedule = async () => {
    if (!selectedAppointment) return;
    try {
      await api.patch(`/bookings/${selectedAppointment.id}/confirm-reschedule`);
      fetchAppointments();
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể xác nhận lịch khám');
    }
  };

  const handleDeclineReschedule = async () => {
    if (!selectedAppointment) return;
    if (!window.confirm('Bạn có chắc muốn từ chối lịch khám mới này?')) return;
    try {
      await api.patch(`/bookings/${selectedAppointment.id}/decline-reschedule`);
      fetchAppointments();
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể từ chối lịch khám');
    }
  };

  const handleConfirmNextSlot = async () => {
    if (!selectedAppointment) return;
    try {
      await api.patch(`/bookings/${selectedAppointment.id}/confirm-next-slot`);
      fetchAppointments();
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể xác nhận chuyển khung giờ');
    }
  };

  const handleDeclineNextSlot = async () => {
    if (!selectedAppointment) return;
    if (!window.confirm('Bạn có chắc muốn từ chối đề xuất chuyển khung giờ?')) return;
    try {
      await api.patch(`/bookings/${selectedAppointment.id}/decline-next-slot`);
      fetchAppointments();
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể từ chối đề xuất');
    }
  };

  const handlePayRescheduleDiff = async () => {
    if (!selectedAppointment?.diffPayment) return;
    try {
      const response = await api.post('/payments/vnpay/create', {
        paymentId: selectedAppointment.diffPayment.id,
      });
      if (response.data.success && response.data.data?.paymentUrl) {
        window.open(response.data.data.paymentUrl, '_blank');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể tạo thanh toán VNPay');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-gray-500">Đang tải...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-screen-2xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Lịch khám của tôi</h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-10 md:rounded-lg md:gap-px bg-gray-200">
          {/* Left side - Appointment list */}
          <div className="bg-white flex flex-col md:col-span-4 md:rounded-tl-lg md:rounded-bl-lg overflow-hidden">
            <div className="p-4 space-y-3">
              <input
                type="text"
                placeholder="Mã đặt lịch, tên bác sĩ, tên bệnh nhân..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 rounded border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <input
                type="date"
                placeholder="Lọc theo ngày"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-full px-4 py-2 rounded border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div className="flex-1 max-h-[50vh] lg:max-h-[65vh] overflow-x-auto overflow-y-auto">
              {filteredAppointments.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  Không tìm thấy lịch khám
                </div>
              ) : (
                filteredAppointments.map((appointment, index) => {
                  const status = getStatusLabel(appointment.statusId);
                  const isSelected = selectedAppointment?.id === appointment.id;
                  const pendingReschedule = appointment.reschedules?.find(
                    (r) => r.requester === 'PATIENT' && r.status === 'PENDING'
                  );
                  const approvedReschedule = appointment.reschedules?.find(
                    (r) => r.requester === 'PATIENT' && r.status === 'ADMIN_APPROVED'
                  );
                  return (
                    <div
                      key={appointment.id}
                      onClick={() => setSelectedAppointment(appointment)}
                      className={`flex p-4 items-center gap-4 cursor-pointer border-b border-gray-100 ${
                        isSelected ? 'bg-blue-50' : 'hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex-1 flex-col">
                        <h2 className="font-medium text-gray-900">
                          {appointment.patientName || appointment.patient?.firstName + ' ' + appointment.patient?.lastName}
                        </h2>
                        <p className="text-gray-600 text-sm">
                          {formatTime(appointment.timeType)} - {new Date(appointment.date).toLocaleDateString('vi-VN')}
                        </p>
                        <p className="text-gray-600 text-sm">
                          BS. {appointment.doctor?.firstName} {appointment.doctor?.lastName}
                        </p>
                        <div className="mt-1 flex items-center gap-1 flex-wrap">
                          <p className={`px-2 py-1 inline-block rounded-full text-xs ${status.bg} ${status.color}`}>
                            {status.label}
                          </p>
                          {appointment.isReexamination && (
                            <p className="px-2 py-1 inline-block rounded-full text-xs bg-purple-100 text-purple-700">
                              Tái khám
                            </p>
                          )}
                          {appointment.cancelReason && (
                            <p className={`px-2 py-1 inline-block rounded-full text-xs ${
                              appointment.statusId === 'S9'
                                ? 'bg-red-100 text-red-700'
                                : 'bg-green-100 text-green-700'
                            }`}>
                              {appointment.statusId === 'S9' ? 'Thay đổi lịch khám' : 'Đã đổi lịch khám'}
                            </p>
                          )}
                          {pendingReschedule && (
                            <p className="px-2 py-1 inline-block rounded-full text-xs bg-yellow-100 text-yellow-700">
                              Chờ duyệt đổi bác sĩ
                            </p>
                          )}
                          {approvedReschedule && (
                            <p className="px-2 py-1 inline-block rounded-full text-xs bg-green-100 text-green-700">
                              Đã đổi bác sĩ
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col items-center p-4 border border-gray-100 rounded-md">
                        <span className="text-xs text-gray-600">STT</span>
                        <p className="font-medium text-xl">{getSTT(appointment)}</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Right side - Appointment details */}
          <div className="bg-white md:col-span-6 md:rounded-r-lg overflow-hidden">
            {selectedAppointment ? (
              <div className="flex flex-col h-full">
                {/* Header info */}
                <div className="mt-4 flex justify-between items-center px-4 pt-4 lg:px-6 font-semibold">
                  <div className={selectedAppointment.statusId === 'S4' ? 'text-gray-400 line-through' : 'text-green-500'}>
                    <p>STT: {getSTT(selectedAppointment)}</p>
                  </div>
                  <div className="flex items-center gap-2 text-gray-500">
                    <p>{getStatusLabel(selectedAppointment.statusId).label}</p>
                    {selectedAppointment.isReexamination && (
                      <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-xs">
                        Tái khám
                      </span>
                    )}
                    {selectedAppointment.reschedules?.some(
                      (r) => r.requester === 'PATIENT' && r.status === 'ADMIN_APPROVED'
                    ) && (
                      <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs">
                        Đã đổi bác sĩ
                      </span>
                    )}
                  </div>
                </div>

                {selectedAppointment.diffPayment?.paymentStatus === 'P_PENDING' && (
                  <div className="mx-4 mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-yellow-800">
                        Cần thanh toán chênh lệch: {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(selectedAppointment.diffPayment.amount)}
                      </p>
                      <p className="text-xs text-yellow-700">
                        Phương thức: {selectedAppointment.diffPayment.paymentMethod === 'PM_VNPAY' ? 'VNPay' : 'Thanh toán tại quầy (COD)'}
                      </p>
                    </div>
                    {selectedAppointment.diffPayment.paymentMethod === 'PM_VNPAY' && (
                      <button
                        onClick={handlePayRescheduleDiff}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700 font-medium"
                      >
                        Thanh toán VNPay ngay
                      </button>
                    )}
                  </div>
                )}

                {selectedAppointment.statusId === 'S9' ? (
                  (() => {
                    const doctorProposal = selectedAppointment.reschedules?.find(
                      (r) => r.requester === 'DOCTOR_CANCELLATION' && r.status === 'PENDING'
                    );
                    return (
                      <div className="px-4 pt-2 pb-2 flex flex-col gap-2">
                        {doctorProposal && (
                          <div className="text-sm text-indigo-700 bg-indigo-50 p-2 rounded">
                            Bác sĩ đề xuất chuyển sang khung {doctorProposal.newTimeType} ({formatTime(doctorProposal.newTimeType)})
                          </div>
                        )}
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={doctorProposal ? handleDeclineNextSlot : handleDeclineReschedule}
                            className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700"
                          >
                            Từ chối
                          </button>
                          <button
                            onClick={doctorProposal ? handleConfirmNextSlot : handleConfirmReschedule}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700"
                          >
                            {doctorProposal ? 'Đồng ý chuyển khung giờ' : 'Đồng ý lịch mới'}
                          </button>
                        </div>
                      </div>
                    );
                  })()
                ) : !['S3', 'S4', 'S6', 'S7'].includes(selectedAppointment.statusId) && (
                  <div className="px-4 pt-2 pb-2 flex justify-end gap-2">
                    {selectedAppointment.payment?.paymentMethod === 'PM_VNPAY' &&
                    selectedAppointment.payment?.paymentStatus !== 'P_PAID' ? (
                      <></>
                    ) : selectedAppointment.diffPayment?.paymentStatus === 'P_PENDING' ? (
                      <span className="px-4 py-2 bg-orange-100 text-orange-700 rounded-lg text-sm">
                        Có khoản chênh lệch chưa thanh toán
                      </span>
                    ) : selectedAppointment.reschedules?.some(
                      (r) => r.requester === 'PATIENT' && r.status === 'PENDING'
                    ) ? (
                      <span className="px-4 py-2 bg-yellow-100 text-yellow-700 rounded-lg text-sm">
                        Đang chờ duyệt đổi bác sĩ
                      </span>
                    ) : (
                      <button
                        onClick={() => setShowRescheduleRequestModal(true)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
                      >
                        Yêu cầu đổi bác sĩ
                      </button>
                    )}
                    <button
                      onClick={handleCancel}
                      disabled={cancelling}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700 disabled:opacity-50"
                    >
                      {cancelling ? 'Đang hủy...' : 'Hủy lịch khám'}
                    </button>
                  </div>
                )}

                {/* Patient info */}
                <div className="p-4 lg:px-6 flex flex-col md:flex-row gap-4 items-center">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {selectedAppointment.patient?.image ? (
                      <img
                        src={selectedAppointment.patient.image}
                        alt="Ảnh bệnh nhân"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-2xl text-gray-400">
                        {selectedAppointment.patientName?.[0] || selectedAppointment.patient?.firstName?.[0]}
                      </span>
                    )}
                  </div>
                  <div className="text-center md:text-left flex-1">
                    <h3 className="text-base font-medium text-gray-900">
                      {selectedAppointment.patientName || `${selectedAppointment.patient?.firstName} ${selectedAppointment.patient?.lastName}`}
                    </h3>
                    <p className="text-gray-500 text-sm">
                      {selectedAppointment.patient?.address}
                    </p>
                  </div>
                  <button
                    onClick={() => setShowBookingDetail(true)}
                    className="px-3 py-1.5 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 md:ml-auto"
                  >
                    Xem chi tiết
                  </button>
                </div>

                {/* Appointment info */}
                <div className="p-4 lg:p-6 space-y-2">
                  <h4 className="font-medium">Thông tin đặt khám</h4>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Mã phiếu khám: <span className="font-medium text-gray-900">{selectedAppointment.bookingCode || selectedAppointment.token}</span></span>
                    <span className="text-gray-600">Ngày: <span className="font-medium text-gray-900">{new Date(selectedAppointment.date).toLocaleDateString('vi-VN')}</span></span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Giờ: <span className="font-medium text-gray-900">{formatTime(selectedAppointment.timeType)}</span></span>
                    <span className="text-gray-600">BS. <span className="font-medium text-gray-900">{selectedAppointment.doctor?.firstName} {selectedAppointment.doctor?.lastName}</span></span>
                  </div>
                  {selectedAppointment.doctor?.doctorInfor?.priceData?.valueVi && (
                    <div className="text-sm">
                      <span className="text-gray-600">Giá khám: <span className="font-medium text-gray-900">{selectedAppointment.doctor.doctorInfor.priceData.valueVi}</span></span>
                    </div>
                  )}
                  {selectedAppointment.doctor?.doctorInfor?.priceId && !selectedAppointment.doctor?.doctorInfor?.priceData?.valueVi && (
                    <div className="text-sm">
                      <span className="text-gray-600">Giá khám (ID): <span className="font-medium text-gray-900">{selectedAppointment.doctor.doctorInfor.priceId}</span></span>
                    </div>
                  )}
                  {selectedAppointment.clinic?.name && (
                    <div className="text-sm">
                      <span className="text-gray-600">Phòng khám: <span className="font-medium text-gray-900">{selectedAppointment.clinic.name}{selectedAppointment.clinic.address ? ` - ${selectedAppointment.clinic.address}` : ''}</span></span>
                    </div>
                  )}
                  {selectedAppointment.cancelReason && (
                    <div className="text-sm bg-red-50 p-2 rounded-lg">
                      <p className="text-red-700 font-medium">Lịch được thay đổi do bác sĩ bận</p>
                      <p className="text-red-600">Lý do: {selectedAppointment.cancelReason}</p>
                    </div>
                  )}
                  {selectedAppointment.payment && (
                    <div className="text-sm">
                      <span className="text-gray-600">Trạng thái thanh toán: </span>
                      <span className={`font-medium ${selectedAppointment.payment.paymentStatus === 'P_PAID' ? 'text-green-600' : 'text-gray-900'}`}>
                        {getPaymentStatusLabel(selectedAppointment.payment.paymentStatus)}
                      </span>
                    </div>
                  )}
                  {bookingFiles.length > 0 && (
                    <div className="text-sm">
                      <span className="text-gray-600">Tập tin đính kèm: </span>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {bookingFiles.map((file, idx) => (
                          <a
                            key={idx}
                            href={file}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 rounded-lg bg-blue-100 px-3 py-1 text-sm text-blue-700 hover:bg-blue-200"
                          >
                            File {idx + 1}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Patient details */}
                <div className="p-4 lg:px-6 space-y-3">
                  <h4 className="font-medium">Thông tin bệnh nhân</h4>
                  <div className="flex justify-between">
                    <span className="whitespace-nowrap mr-2">Họ và tên</span>
                    <span className="font-medium text-right">
                      {selectedAppointment.patientName || `${selectedAppointment.patient?.firstName} ${selectedAppointment.patient?.lastName}`}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="whitespace-nowrap mr-2">Số điện thoại</span>
                    <span className="font-medium text-right">
                      {selectedAppointment.patient?.phoneNumber || 'Chưa cập nhật'}
                    </span>
                  </div>
                  {selectedAppointment.patientDOB && (
                    <div className="flex justify-between">
                      <span className="whitespace-nowrap mr-2">Năm sinh</span>
                      <span className="font-medium text-right">
                        {new Date(selectedAppointment.patientDOB).getFullYear()}
                      </span>
                    </div>
                  )}
                  {selectedAppointment.patientGender && (
                    <div className="flex justify-between">
                      <span className="whitespace-nowrap mr-2">Giới tính</span>
                      <span className="font-medium text-right">
                        {selectedAppointment.patientGender === 'M' ? 'Nam' : selectedAppointment.patientGender === 'F' ? 'Nữ' : selectedAppointment.patientGender}
                      </span>
                    </div>
                  )}
                  {selectedAppointment.reason && (
                    <div className="flex justify-between">
                      <span className="whitespace-nowrap mr-2">Lý do khám</span>
                      <span className="font-medium text-right text-left ml-4">
                        {selectedAppointment.reason}
                      </span>
                    </div>
                  )}
                </div>

                {/* Medical Record - Only show if status is S3 (completed) */}
                {selectedAppointment.statusId === 'S3' && (
                  <div className="p-4 lg:px-6 space-y-3 border-t border-gray-200 mt-4">
                    <div className="flex justify-between items-center">
                      <h4 className="font-medium text-blue-600">Hồ sơ bệnh án</h4>
                      <button
                        onClick={openMedicalRecord}
                        className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                      >
                        Xem hồ sơ bệnh án
                      </button>
                    </div>
                    {medicalRecord?.reexaminationDate && (
                      <div className="flex justify-between items-center">
                        <h4 className="font-medium text-green-600">Bác sĩ đề nghị tái khám</h4>
                        {hasReexaminationBooking ? (
                          <span className="text-sm text-gray-600">Bạn đã có lịch tái khám từ lần khám này</span>
                        ) : (
                          <button
                            onClick={() => setShowReexaminationModal(true)}
                            className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700"
                          >
                            Đặt lịch tái khám
                          </button>
                        )}
                      </div>
                    )}
                    {(() => {
                      const existingReview = patientReviews.find(
                        (r) => r.bookingId === selectedAppointment.id
                      );
                      return (
                        <div className="flex justify-between items-center">
                          <h4 className="font-medium text-yellow-600">
                            {existingReview ? 'Phản hồi của bạn' : 'Phản hồi lượt khám'}
                          </h4>
                          <button
                            onClick={() => setShowReviewModal(true)}
                            className="px-3 py-1 bg-yellow-500 text-white rounded text-sm hover:bg-yellow-600"
                          >
                            {existingReview ? 'Sửa phản hồi' : 'Phản hồi'}
                          </button>
                        </div>
                      );
                    })()}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-8 text-center text-gray-500">
                Chọn một lịch khám để xem chi tiết
              </div>
            )}
          </div>
        </div>

        {appointments.length === 0 && (
          <div className="bg-white rounded-lg shadow p-8 text-center mt-6">
            <p className="text-gray-500">Chưa có lịch khám</p>
          </div>
        )}
      </div>

      {/* Medical Records Modal */}
      {showReviewModal && selectedAppointment?.statusId === 'S3' && (
        <ReviewModal
          booking={selectedAppointment}
          existingReview={patientReviews.find((r) => r.bookingId === selectedAppointment.id)}
          onClose={() => setShowReviewModal(false)}
          onSuccess={() => {
            fetchPatientReviews();
            fetchAppointments();
          }}
        />
      )}

      {showMedicalModal && (
        <MedicalRecordViewModal
          record={medicalRecord}
          appointment={selectedAppointment}
          formatTime={formatTime}
          onClose={() => setShowMedicalModal(false)}
        />
      )}

      {showReexaminationModal && medicalRecord && (
        <ReexaminationModal
          history={medicalRecord}
          formatTime={formatTime}
          onClose={() => setShowReexaminationModal(false)}
          onSuccess={() => {
            fetchAppointments();
            setShowMedicalModal(false);
          }}
        />
      )}

      {/* Booking Detail Modal */}
      {showBookingDetail && selectedAppointment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/70 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-900">Chi tiết lịch khám</h3>
              <button
                onClick={() => setShowBookingDetail(false)}
                className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Status & Payment */}
              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-3">Trạng thái & Thanh toán</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="flex gap-2">
                    <span className="text-gray-600">Trạng thái lịch:</span>
                    <span className="text-gray-900">{getStatusLabel(selectedAppointment.statusId).label}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-gray-600">Phương thức TT:</span>
                    <span className="text-gray-900">{getPaymentMethodText(selectedAppointment.payment?.paymentMethod)}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-gray-600">Trạng thái TT:</span>
                    <span className="text-gray-900">{getPaymentStatusLabel(selectedAppointment.payment?.paymentStatus)}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-gray-600">Số tiền:</span>
                    <span className="text-gray-900">
                      {selectedAppointment.payment?.amount
                        ? `${Number(selectedAppointment.payment.amount).toLocaleString('vi-VN')} VNĐ`
                        : 'Chưa cập nhật'}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-gray-600">Ngày thanh toán:</span>
                    <span className="text-gray-900">
                      {selectedAppointment.payment?.paidAt
                        ? new Date(selectedAppointment.payment.paidAt).toLocaleString('vi-VN')
                        : 'Chưa cập nhật'}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-gray-600">Mã giao dịch:</span>
                    <span className="text-gray-900">{selectedAppointment.payment?.transactionCode || 'Chưa cập nhật'}</span>
                  </div>
                  {selectedAppointment.diffPayment && (
                    <>
                      <div className="flex gap-2">
                        <span className="text-gray-600">Thanh toán chênh lệch:</span>
                        <span className="text-gray-900">
                          {Number(selectedAppointment.diffPayment.amount).toLocaleString('vi-VN')} VNĐ
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-gray-600">Trạng thái chênh lệch:</span>
                        <span className="text-gray-900">{getPaymentStatusLabel(selectedAppointment.diffPayment.paymentStatus)}</span>
                      </div>
                    </>
                  )}
                  {selectedAppointment.refundPayment && (
                    <>
                      <div className="flex gap-2">
                        <span className="text-gray-600">Hoàn tiền chênh lệch:</span>
                        <span className="text-gray-900">
                          {Number(selectedAppointment.refundPayment.amount).toLocaleString('vi-VN')} VNĐ
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-gray-600">Trạng thái hoàn tiền:</span>
                        <span className="text-gray-900">{getPaymentStatusLabel(selectedAppointment.refundPayment.paymentStatus)}</span>
                      </div>
                    </>
                  )}
                </div>
                <div className="mt-3 pt-3 border-t border-gray-100 text-sm text-gray-600">
                  <span className="font-medium">Mã lịch hẹn:</span> {selectedAppointment.bookingCode || selectedAppointment.token}
                </div>
              </div>

              {/* Booking Info */}
              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-3">Thông tin đặt lịch</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="flex gap-2">
                    <span className="text-gray-600">Ngày khám:</span>
                    <span className="text-gray-900">{new Date(selectedAppointment.date).toLocaleDateString('vi-VN')}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-gray-600">Giờ khám:</span>
                    <span className="text-gray-900">{formatTime(selectedAppointment.timeType)}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-gray-600">Số thứ tự:</span>
                    <span className="text-gray-900">{getSTT(selectedAppointment) || '-'}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-gray-600">Loại khám:</span>
                    <span className="text-gray-900">
                      {selectedAppointment.isReexamination ? 'Tái khám' : 'Khám mới'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Clinic & Doctor */}
              {(() => {
                const clinic = selectedAppointment.clinic || selectedAppointment.doctor?.clinics?.[0] || {};
                const specialties = selectedAppointment.doctor?.specialties || [];
                return (
                  <div className="border border-gray-200 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-3">Phòng khám & Bác sĩ</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div className="flex gap-2">
                        <span className="text-gray-600">Phòng khám:</span>
                        <span className="text-gray-900">{clinic.name || 'Chưa cập nhật'}</span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-gray-600">Địa chỉ:</span>
                        <span className="text-gray-900">{clinic.address || 'Chưa cập nhật'}</span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-gray-600">Bác sĩ:</span>
                        <span className="text-gray-900">
                          {selectedAppointment.doctor?.firstName} {selectedAppointment.doctor?.lastName}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-gray-600">Chuyên khoa:</span>
                        <span className="text-gray-900">
                          {specialties.length
                            ? specialties.map(s => s.name).join(', ')
                            : 'Chưa cập nhật'}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Reschedule History */}
              {selectedAppointment.reschedules?.length > 0 && (
                <div className="border border-gray-200 rounded-lg p-4 space-y-4">
                  <h4 className="font-semibold text-gray-900 mb-3">Lịch sử thay đổi</h4>
                  {selectedAppointment.reschedules.map((rs, idx) => (
                    <div key={rs.id} className="bg-gray-50 rounded-lg p-4 text-sm space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-gray-900">Lần thay đổi {idx + 1}</p>
                        <span className={`px-2 py-1 text-xs font-medium rounded ${
                          rs.status === 'ADMIN_APPROVED' || rs.status === 'PATIENT_CONFIRMED' ? 'bg-green-100 text-green-800' :
                          rs.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                          rs.status === 'REJECTED' ? 'bg-red-100 text-red-800' :
                          rs.status === 'CANCELLED' ? 'bg-gray-100 text-gray-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {rs.status === 'ADMIN_APPROVED' ? 'Đã duyệt' :
                           rs.status === 'PATIENT_CONFIRMED' ? 'Bệnh nhân đã xác nhận' :
                           rs.status === 'PENDING' ? 'Chờ duyệt' :
                           rs.status === 'REJECTED' ? 'Từ chối' :
                           rs.status === 'CANCELLED' ? 'Đã hủy' :
                           rs.status}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-gray-600 mb-1">Đặt khám cũ:</p>
                          <p>Bác sĩ: {rs.oldDoctor?.firstName} {rs.oldDoctor?.lastName}</p>
                          <p>Giá khám: {Number(rs.oldPrice || 0).toLocaleString('vi-VN')} VNĐ</p>
                          <p>Ngày: {new Date(rs.oldDate).toLocaleDateString('vi-VN')}</p>
                          <p>Giờ: {formatTime(rs.oldTimeType)}</p>
                        </div>
                        <div>
                          <p className="text-gray-600 mb-1">Đặt khám mới:</p>
                          <p>Bác sĩ: {rs.newDoctor?.firstName} {rs.newDoctor?.lastName}</p>
                          <p>Giá khám: {Number(rs.newPrice || 0).toLocaleString('vi-VN')} VNĐ</p>
                          <p>Ngày: {new Date(rs.newDate).toLocaleDateString('vi-VN')}</p>
                          <p>Giờ: {formatTime(rs.newTimeType)}</p>
                        </div>
                      </div>
                      {rs.reason && (
                        <p className="text-red-700">Lý do: {rs.reason}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Patient Info */}
              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-3">Thông tin bệnh nhân</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="flex gap-2">
                    <span className="text-gray-600">Họ tên:</span>
                    <span className="text-gray-900">{selectedAppointment.patientName || `${selectedAppointment.patient?.firstName} ${selectedAppointment.patient?.lastName}`}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-gray-600">Số điện thoại:</span>
                    <span className="text-gray-900">{selectedAppointment.patient?.phoneNumber || 'Chưa cập nhật'}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-gray-600">Giới tính:</span>
                    <span className="text-gray-900">
                      {(() => {
                        const g = String(selectedAppointment.patientGender || selectedAppointment.patient?.gender || '').toLowerCase().trim();
                        if (['m', 'male', 'nam'].includes(g)) return 'Nam';
                        if (['f', 'female', 'nữ', 'nu'].includes(g)) return 'Nữ';
                        if (['o', 'other', 'khác', 'khac'].includes(g)) return 'Khác';
                        return selectedAppointment.patientGender || selectedAppointment.patient?.gender || 'Chưa cập nhật';
                      })()}
                    </span>
                  </div>
                  {selectedAppointment.patientDOB && (
                    <div className="flex gap-2">
                      <span className="text-gray-600">Năm sinh:</span>
                      <span className="text-gray-900">{new Date(selectedAppointment.patientDOB).getFullYear()}</span>
                    </div>
                  )}
                  {selectedAppointment.reason && (
                    <div className="flex gap-2 md:col-span-2">
                      <span className="text-gray-600">Lý do khám:</span>
                      <span className="text-gray-900">{selectedAppointment.reason}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end">
              <button
                onClick={() => setShowBookingDetail(false)}
                className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 bg-gray-100"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {showRescheduleRequestModal && selectedAppointment && (
        <PatientRescheduleRequestModal
          booking={selectedAppointment}
          onClose={() => setShowRescheduleRequestModal(false)}
          onSuccess={() => {
            fetchAppointments();
            setShowRescheduleRequestModal(false);
          }}
        />
      )}

    </div>
  );
}

export default PatientAppointments;
