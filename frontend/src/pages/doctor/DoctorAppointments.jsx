import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../config/api';
import { getStatusStyle, getPaymentStatusStyle } from '../../config/constants';
import Pagination from '../../components/shared/Pagination';
import MedicalRecordViewModal from '../../components/MedicalRecordViewModal';


function DoctorAppointments() {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [codeFilter, setCodeFilter] = useState('');
  const [openDropdown, setOpenDropdown] = useState(null);
  const [dropdownPosition, setDropdownPosition] = useState(null);
  const buttonRefs = useRef({});
  const dropdownRefs = useRef({});
  const [showMedicalModal, setShowMedicalModal] = useState(false);
  const [selectedMedicalRecord, setSelectedMedicalRecord] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelAppointmentId, setCancelAppointmentId] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [showSlotProposalModal, setShowSlotProposalModal] = useState(false);
  const [slotProposalAppointment, setSlotProposalAppointment] = useState(null);
  const [slotOptions, setSlotOptions] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [proposing, setProposing] = useState(false);
  const [requestingAdmin, setRequestingAdmin] = useState(false);
  const [timeAllcodes, setTimeAllcodes] = useState([]);
  const [statusAllcodes, setStatusAllcodes] = useState([]);
  const [paymentStatusAllcodes, setPaymentStatusAllcodes] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const user = JSON.parse(localStorage.getItem('userInfo')) || {};

  useEffect(() => {
    fetchAppointments();
    fetchTimeAllcodes();
    fetchStatusAllcodes();
    fetchPaymentStatusAllcodes();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      fetchAppointments(false);
    }, 30000);
    return () => clearInterval(interval);
  }, [statusFilter, dateFilter, codeFilter]);

  useEffect(() => {
    setCurrentPage(1);
    fetchAppointments(false);
  }, [statusFilter, dateFilter, codeFilter]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (openDropdown) {
        const activeButton = buttonRefs.current[openDropdown];
        const activeDropdown = dropdownRefs.current[openDropdown];
        const isInsideButton = activeButton && activeButton.contains(event.target);
        const isInsideDropdown = activeDropdown && activeDropdown.contains(event.target);
        if (!isInsideButton && !isInsideDropdown) {
          setOpenDropdown(null);
          setDropdownPosition(null);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [openDropdown]);

  const fetchAppointments = async (showLoading = true) => {
    try {
      if (showLoading) setLoading(true);
      const response = await api.get('/bookings/doctor-bookings');
      let data = response.data.data?.bookings || response.data.bookings || response.data || [];

      if (statusFilter) {
        data = data.filter(app => app.statusId === statusFilter);
      }

      if (dateFilter) {
        data = data.filter(app => {
          const appointmentDate = new Date(app.date).toISOString().split('T')[0];
          return appointmentDate === dateFilter;
        });
      }

      if (codeFilter.trim()) {
        const term = codeFilter.trim().toLowerCase();
        data = data.filter(app => {
          const bookingCode = String(app.bookingCode || '').toLowerCase();
          const token = String(app.token || '').toLowerCase();
          const stt = String(app.stt || '').toLowerCase();
          return bookingCode.includes(term) || token.includes(term) || stt.includes(term);
        });
      }

      data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setAppointments(data);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      if (showLoading) setLoading(false);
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
      const bookingStatuses = data.filter(s => s.keyMap && s.keyMap.startsWith('S'));
      setStatusAllcodes(bookingStatuses);
    } catch (error) {
      console.error('Error fetching status allcodes:', error);
    }
  };

  const fetchPaymentStatusAllcodes = async () => {
    try {
      const response = await api.get('/allcodes?type=PAYMENT_STATUS');
      const data = response.data.data?.allcodes || response.data.allcodes || response.data || [];
      setPaymentStatusAllcodes(data);
    } catch (error) {
      console.error('Error fetching payment status allcodes:', error);
    }
  };

  const handleUpdateStatus = async (appointmentId, newStatus) => {
    try {
      // Optimistic update - update local state immediately
      setAppointments(prev => 
        prev.map(app => 
          app.id === appointmentId ? { ...app, statusId: newStatus } : app
        )
      );
      
      // Then call API and fetch fresh data in background without loading
      const response = await api.patch(`/bookings/${appointmentId}/status`, { statusId: newStatus });
      fetchAppointments(false);
    } catch (error) {
      console.error('Error updating appointment status:', error);
      alert('Cập nhật trạng thái thất bại');
      fetchAppointments(false);
    }
  };

  const handleDoctorCancel = (appointmentId) => {
    setCancelAppointmentId(appointmentId);
    setCancelReason('');
    setShowCancelModal(true);
    setOpenDropdown(null);
  };

  const submitDoctorCancel = async () => {
    if (!cancelReason.trim()) {
      alert('Lý do hủy không được để trống');
      return;
    }
    try {
      await api.patch(`/bookings/${cancelAppointmentId}/doctor-cancel`, { reason: cancelReason });
      setShowCancelModal(false);
      setCancelAppointmentId(null);
      setCancelReason('');
      alert('Hủy lịch hẹn thành công');
      fetchAppointments(false);
    } catch (error) {
      console.error('Error cancelling appointment:', error);
      alert(error.response?.data?.message || 'Hủy lịch hẹn thất bại');
    }
  };

  const getStatusBadge = (status) => {
    const statusData = statusAllcodes.find(s => s.keyMap === status);
    const label = statusData ? statusData.valueVi : status;
    const colorClass = getStatusStyle(status, 'badge');
    
    return <span className={`px-2 py-1 text-xs font-medium ${colorClass} rounded-full`}>{label}</span>;
  };

  const getPaymentStatusBadge = (paymentStatus) => {
    if (!paymentStatus) return <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded-full">Chưa thanh toán</span>;
    
    const statusData = paymentStatusAllcodes.find(s => s.keyMap === paymentStatus);
    const label = statusData ? statusData.valueVi : paymentStatus;
    
    const colorClass = getPaymentStatusStyle(paymentStatus, 'badge');
    
    return <span className={`px-2 py-1 text-xs font-medium ${colorClass} rounded-full`}>{label}</span>;
  };

  const getPaymentMethodText = (paymentMethod) => {
    const methodMap = {
      'PM_COD': 'Tại phòng khám',
      'PM_VNPAY': 'VNPay',
    };
    return methodMap[paymentMethod] || paymentMethod || 'Chưa cập nhật';
  };

  const formatTime = (timeType) => {
    const timeCode = timeAllcodes.find(t => t.keyMap === timeType);
    return timeCode?.valueVi || timeType;
  };

  const handleOpenExamPage = (appointment) => {
    if (appointment.payment?.paymentStatus !== 'P_PAID') {
      alert('Bệnh nhân chưa thanh toán. Không thể bắt đầu khám.');
      return;
    }
    if (appointment.diffPayment?.paymentStatus === 'P_PENDING') {
      alert('Bệnh nhân chưa thanh toán chênh lệch. Không thể bắt đầu khám.');
      return;
    }
    navigate(`/doctor/dashboard/appointments/${appointment.id}`);
    setOpenDropdown(null);
  };

  const handleOpenSlotProposal = async (appointment) => {
    setSlotProposalAppointment(appointment);
    setSelectedSlot('');
    setSlotOptions([]);
    setShowSlotProposalModal(true);
    setOpenDropdown(null);
    try {
      const response = await api.get(`/bookings/${appointment.id}/available-next-slots`);
      setSlotOptions(response.data.data?.slots || []);
    } catch (error) {
      console.error('Error fetching available slots:', error);
      alert(error.response?.data?.message || 'Không thể tải danh sách khung giờ');
    }
  };

  const handleCloseSlotProposal = () => {
    setShowSlotProposalModal(false);
    setSlotProposalAppointment(null);
    setSelectedSlot('');
    setSlotOptions([]);
  };

  const handleProposeSlot = async () => {
    if (!selectedSlot || !slotProposalAppointment) return;
    setProposing(true);
    try {
      const response = await api.post(`/bookings/${slotProposalAppointment.id}/propose-next-slot`, {
        proposedTimeType: selectedSlot,
      });
      const time = response.data.data?.timeLabel || '';
      alert(`Đã gửi đề xuất chuyển sang khung ${time}`);
      handleCloseSlotProposal();
      fetchAppointments(false);
    } catch (error) {
      console.error('Error proposing slot:', error);
      alert(error.response?.data?.message || 'Không thể gửi đề xuất');
    } finally {
      setProposing(false);
    }
  };

  const handleRequestAdmin = async (appointment) => {
    setRequestingAdmin(true);
    try {
      await api.post(`/bookings/${appointment.id}/request-admin-for-slot`, {
        reason: 'Bác sĩ yêu cầu admin hỗ trợ đổi lịch',
      });
      alert('Đã gửi yêu cầu hỗ trợ đến admin');
      handleCloseSlotProposal();
      fetchAppointments(false);
    } catch (error) {
      console.error('Error requesting admin:', error);
      alert(error.response?.data?.message || 'Không thể gửi yêu cầu admin');
    } finally {
      setRequestingAdmin(false);
      setOpenDropdown(null);
    }
  };

  const handleViewMedicalRecord = async (appointment) => {
    try {
      const response = await api.get(`/histories/booking/${appointment.id}`);
      const data = response.data.data?.history || response.data.history || response.data;
      
      // Parse files if it's a string
      if (data.files && typeof data.files === 'string') {
        // Check if it's a fake path (old data format)
        if (data.files.startsWith('C:\\') || data.files.includes('fakepath')) {
          data.files = [];
        } else {
          try {
            data.files = JSON.parse(data.files);
          } catch (e) {
            console.error('Error parsing files:', e);
            data.files = [];
          }
        }
      }
      
      setSelectedMedicalRecord(data);
      setShowMedicalModal(true);
      setOpenDropdown(null);
    } catch (error) {
      console.error('Error fetching medical record:', error);
      alert('Không tìm thấy hồ sơ bệnh án');
    }
  };

  const handleViewBookingDetail = (appointment) => {
    setSelectedBooking(appointment);
    setShowBookingModal(true);
    setOpenDropdown(null);
  };

  const totalPages = Math.ceil(appointments.length / itemsPerPage);
  const safeCurrentPage = Math.max(1, Math.min(currentPage, totalPages || 1));
  const startIndex = (safeCurrentPage - 1) * itemsPerPage;
  const paginatedAppointments = appointments.slice(startIndex, startIndex + itemsPerPage);

  if (loading) {
    return <div className="flex items-center justify-center h-64">Đang tải...</div>;
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Lịch hẹn khám</h2>

      {/* Filter */}
      <div className="mb-6 flex gap-4 flex-wrap">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Ngày khám</label>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Tất cả trạng thái</option>
            {statusAllcodes.map((status) => (
              <option key={status.keyMap} value={status.keyMap}>
                {status.valueVi}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Mã lịch khám</label>
          <input
            type="text"
            value={codeFilter}
            onChange={(e) => setCodeFilter(e.target.value)}
            placeholder="Nhập mã lịch khám"
            className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Appointments Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {appointments.length === 0 ? (
          <div className="p-8 text-center text-gray-500">Không có lịch hẹn nào</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">STT</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mã lịch khám</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bệnh nhân</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ngày</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Giờ</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Trạng thái</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Thanh toán</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Thao tác</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {paginatedAppointments.map((appointment, index) => (
                  <tr key={appointment.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {appointment.statusId === 'S4' ? (
                        <span className="line-through">{appointment.stt || startIndex + index + 1}</span>
                      ) : (
                        appointment.stt || startIndex + index + 1
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                      {appointment.bookingCode || appointment.token || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-900">
                          {appointment.patientName || `${appointment.patient?.firstName} ${appointment.patient?.lastName}`}
                        </span>
                        {appointment.isReexamination && (
                          <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-xs">
                            Tái khám
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-gray-500">{appointment.patient?.phoneNumber}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(appointment.date).toLocaleDateString('vi-VN')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatTime(appointment.timeType)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(appointment.statusId)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-700">{getPaymentMethodText(appointment.payment?.paymentMethod)}</div>
                      {getPaymentStatusBadge(appointment.payment?.paymentStatus)}
                      {appointment.diffPayment?.paymentStatus === 'P_PENDING' && (
                        <div className="mt-1 text-xs text-orange-600 font-medium">Chênh lệch: chưa thanh toán</div>
                      )}
                      {appointment.diffPayment?.paymentStatus === 'P_PAID' && (
                        <div className="mt-1 text-xs text-green-600 font-medium">Chênh lệch: đã thanh toán</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="relative dropdown-container">
                        <button
                          ref={(el) => { buttonRefs.current[appointment.id] = el; }}
                          onClick={() => {
                            if (openDropdown === appointment.id) {
                              setOpenDropdown(null);
                              setDropdownPosition(null);
                            } else {
                              const rect = buttonRefs.current[appointment.id]?.getBoundingClientRect();
                              if (rect) {
                                setDropdownPosition({
                                  top: rect.bottom + 8,
                                  right: window.innerWidth - rect.right,
                                });
                              }
                              setOpenDropdown(appointment.id);
                            }
                          }}
                          className="px-3 py-1 text-sm bg-gray-600 text-white rounded hover:bg-gray-700 flex items-center gap-1"
                        >
                          Thao tác
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </button>
                        {openDropdown === appointment.id && dropdownPosition && (
                          <div
                            ref={(el) => { dropdownRefs.current[appointment.id] = el; }}
                            className="fixed w-48 bg-white rounded-md shadow-lg z-50"
                            style={{ top: dropdownPosition.top, right: dropdownPosition.right }}
                          >
                            <div className="py-1">
                              {appointment.statusId === 'S1' && (
                                <>
                                  <button
                                    onClick={() => {
                                      handleUpdateStatus(appointment.id, 'S2');
                                      setOpenDropdown(null);
                                    }}
                                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                  >
                                    Xác nhận
                                  </button>
                                  {appointment.payment?.paymentStatus !== 'P_PAID' && (
                                    <button
                                      onClick={() => {
                                        handleDoctorCancel(appointment.id);
                                        setOpenDropdown(null);
                                      }}
                                      className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                                    >
                                      Hủy
                                    </button>
                                  )}
                                </>
                              )}
                              {appointment.statusId === 'S2' && (
                                <>
                                  {appointment.payment?.paymentStatus === 'P_PAID' &&
                                    (!appointment.diffPayment || appointment.diffPayment.paymentStatus === 'P_PAID') && (
                                    <button
                                      onClick={() => handleOpenExamPage(appointment)}
                                      className="block w-full text-left px-4 py-2 text-sm text-blue-600 hover:bg-gray-100"
                                    >
                                      Khám bệnh
                                    </button>
                                  )}
                                  {appointment.payment?.paymentStatus !== 'P_PAID' && (
                                    <button
                                      onClick={() => {
                                        handleDoctorCancel(appointment.id);
                                        setOpenDropdown(null);
                                      }}
                                      className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                                    >
                                      Hủy
                                    </button>
                                  )}
                                </>
                              )}
                              {appointment.statusId === 'S7' && (
                                <>
                                  {appointment.payment?.paymentStatus === 'P_PAID' &&
                                    (!appointment.diffPayment || appointment.diffPayment.paymentStatus === 'P_PAID') && (
                                    <button
                                      onClick={() => handleOpenExamPage(appointment)}
                                      className="block w-full text-left px-4 py-2 text-sm text-orange-600 hover:bg-gray-100"
                                    >
                                      Bệnh nhân đến muộn - Khám ngay
                                    </button>
                                  )}
                                  {appointment.payment?.paymentStatus !== 'P_PAID' && (
                                    <div className="block w-full text-left px-4 py-2 text-sm text-red-600 bg-red-50">
                                      Chưa thanh toán - Không thể khám
                                    </div>
                                  )}
                                </>
                              )}
                              {['S2', 'S7', 'S8'].includes(appointment.statusId) && (
                                <button
                                  onClick={() => handleOpenSlotProposal(appointment)}
                                  className="block w-full text-left px-4 py-2 text-sm text-indigo-600 hover:bg-gray-100"
                                >
                                  Đề xuất chuyển khung giờ
                                </button>
                              )}
                              {['S2', 'S7', 'S8'].includes(appointment.statusId) && (
                                <button
                                  onClick={() => handleRequestAdmin(appointment)}
                                  className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                                >
                                  Gửi Admin xử lý
                                </button>
                              )}
                              <button
                                onClick={() => handleViewBookingDetail(appointment)}
                                className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                              >
                                Xem chi tiết lịch hẹn
                              </button>
                              {appointment.statusId === 'S3' && (
                                <button
                                  onClick={() => handleViewMedicalRecord(appointment)}
                                  className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                >
                                  Xem hồ sơ bệnh án
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Pagination
        currentPage={safeCurrentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        totalItems={appointments.length}
        itemsPerPage={itemsPerPage}
      />

      {/* Booking Detail Modal */}
      {showBookingModal && (
        <div className="fixed inset-0 bg-white/70 backdrop-blur-sm flex items-center justify-center z-50 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-lg max-w-4xl w-full my-8 mx-4">
            {/* Header */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setShowBookingModal(false)}
                    className="text-gray-600 hover:text-gray-900 flex items-center gap-1"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    Quay lại danh sách
                  </button>
                  <h3 className="text-xl font-bold text-gray-900">Chi tiết lịch hẹn</h3>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto">
              {selectedBooking && (
                <>
                  {/* Appointment Info */}
                  <div className="border border-gray-200 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-3">Thông tin lịch khám</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div className="flex gap-2">
                        <span className="text-gray-600">Mã lịch hẹn:</span>
                        <span className="font-medium text-gray-900">{selectedBooking.bookingCode || selectedBooking.token}</span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-gray-600">Ngày khám:</span>
                        <span className="text-gray-900">{new Date(selectedBooking.date).toLocaleDateString('vi-VN')}</span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-gray-600">Giờ khám:</span>
                        <span className="text-gray-900">{formatTime(selectedBooking.timeType)}</span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-gray-600">Số thứ tự:</span>
                        <span className="text-gray-900">{selectedBooking.stt || '-'}</span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-gray-600">Phòng khám:</span>
                        <span className="text-gray-900">{selectedBooking.clinic?.name || 'Chưa cập nhật'}</span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-gray-600">Địa chỉ:</span>
                        <span className="text-gray-900">{selectedBooking.clinic?.address || 'Chưa cập nhật'}</span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-gray-600">Bác sĩ:</span>
                        <span className="text-gray-900">
                          {selectedBooking.doctor?.firstName} {selectedBooking.doctor?.lastName}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-gray-600">Chuyên khoa:</span>
                        <span className="text-gray-900">
                          {selectedBooking.doctor?.specialties?.length
                            ? selectedBooking.doctor.specialties.map(s => s.name).join(', ')
                            : 'Chưa cập nhật'}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-gray-600">Loại khám:</span>
                        <span className="text-gray-900">
                          {selectedBooking.isReexamination ? 'Tái khám' : 'Khám mới'}
                          {selectedBooking.parentBookingId ? ` (lịch cha: #${selectedBooking.parentBookingId})` : ''}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-gray-600">Lý do khám:</span>
                        <span className="text-gray-900">{selectedBooking.reason || '-'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Status & Payment */}
                  <div className="border border-gray-200 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-3">Trạng thái & Thanh toán</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div className="flex gap-2">
                        <span className="text-gray-600">Trạng thái lịch:</span>
                        <span className="text-gray-900">{getStatusBadge(selectedBooking.statusId)}</span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-gray-600">Phương thức TT:</span>
                        <span className="text-gray-900">{getPaymentMethodText(selectedBooking.payment?.paymentMethod)}</span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-gray-600">Trạng thái TT:</span>
                        <span className="text-gray-900">{getPaymentStatusBadge(selectedBooking.payment?.paymentStatus)}</span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-gray-600">Số tiền:</span>
                        <span className="text-gray-900">
                          {selectedBooking.payment?.amount
                            ? `${Number(selectedBooking.payment.amount).toLocaleString('vi-VN')} VNĐ`
                            : 'Chưa cập nhật'}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-gray-600">Ngày thanh toán:</span>
                        <span className="text-gray-900">
                          {selectedBooking.payment?.paidAt
                            ? new Date(selectedBooking.payment.paidAt).toLocaleString('vi-VN')
                            : 'Chưa cập nhật'}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-gray-600">Mã giao dịch:</span>
                        <span className="text-gray-900">{selectedBooking.payment?.transactionCode || 'Chưa cập nhật'}</span>
                      </div>
                      {selectedBooking.diffPayment && (
                        <>
                          <div className="flex gap-2">
                            <span className="text-gray-600">Thanh toán chênh lệch:</span>
                            <span className="text-gray-900">
                              {Number(selectedBooking.diffPayment.amount).toLocaleString('vi-VN')} VNĐ
                            </span>
                          </div>
                          <div className="flex gap-2">
                            <span className="text-gray-600">Trạng thái chênh lệch:</span>
                            {getPaymentStatusBadge(selectedBooking.diffPayment.paymentStatus)}
                          </div>
                          {(() => {
                            const metadata = selectedBooking.diffPayment.metadata ? JSON.parse(selectedBooking.diffPayment.metadata) : {};
                            const reschedule = selectedBooking.reschedules?.find((r) => r.id === metadata.rescheduleId);
                            if (reschedule) {
                              return (
                                <div className="flex gap-2 col-span-2">
                                  <span className="text-gray-600">Đổi từ:</span>
                                  <span className="text-gray-900">
                                    BS. {reschedule.oldDoctor?.firstName} {reschedule.oldDoctor?.lastName} → BS. {reschedule.newDoctor?.firstName} {reschedule.newDoctor?.lastName}
                                  </span>
                                </div>
                              );
                            }
                            return null;
                          })()}
                        </>
                      )}
                      {selectedBooking.refundPayment && (
                        <>
                          <div className="flex gap-2">
                            <span className="text-gray-600">Hoàn tiền chênh lệch:</span>
                            <span className="text-gray-900">
                              {Number(selectedBooking.refundPayment.amount).toLocaleString('vi-VN')} VNĐ
                            </span>
                          </div>
                          <div className="flex gap-2">
                            <span className="text-gray-600">Trạng thái hoàn tiền:</span>
                            {getPaymentStatusBadge(selectedBooking.refundPayment.paymentStatus)}
                          </div>
                        </>
                      )}
                    </div>
                    <div className="mt-3 pt-3 border-t border-gray-100 text-sm text-gray-600">
                      <span className="font-medium">Mã lịch hẹn:</span> {selectedBooking.bookingCode || selectedBooking.token}
                    </div>
                  </div>

                  {/* Booking Info */}
                  <div className="border border-gray-200 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-3">Thông tin đặt lịch</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div className="flex gap-2">
                        <span className="text-gray-600">Ngày khám:</span>
                        <span className="text-gray-900">{new Date(selectedBooking.date).toLocaleDateString('vi-VN')}</span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-gray-600">Giờ khám:</span>
                        <span className="text-gray-900">{formatTime(selectedBooking.timeType)}</span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-gray-600">Số thứ tự:</span>
                        <span className="text-gray-900">{selectedBooking.stt || '-'}</span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-gray-600">Loại khám:</span>
                        <span className="text-gray-900">
                          {selectedBooking.isReexamination ? 'Tái khám' : 'Khám mới'}
                          {selectedBooking.parentBookingId ? ` (lịch cha: #${selectedBooking.parentBookingId})` : ''}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-gray-600">Ngày tạo:</span>
                        <span className="text-gray-900">{new Date(selectedBooking.createdAt).toLocaleString('vi-VN')}</span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-gray-600">Ngày cập nhật:</span>
                        <span className="text-gray-900">{new Date(selectedBooking.updatedAt).toLocaleString('vi-VN')}</span>
                      </div>
                    </div>
                  </div>

                  {/* Clinic & Doctor */}
                  {(() => {
                    const clinic = selectedBooking.clinic || selectedBooking.doctor?.clinics?.[0] || {};
                    const specialties = selectedBooking.doctor?.specialties || [];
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
                              {selectedBooking.doctor?.firstName} {selectedBooking.doctor?.lastName}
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
                          <div className="flex gap-2">
                            <span className="text-gray-600">SĐT bác sĩ:</span>
                            <span className="text-gray-900">{selectedBooking.doctor?.phonenumber || 'Chưa cập nhật'}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Reason */}
                  {selectedBooking.reason && (
                    <div className="border border-gray-200 rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-3">Lý do khám</h4>
                      <div className="p-4 rounded-lg bg-gray-50">
                        <p className="text-sm text-gray-900">{selectedBooking.reason}</p>
                      </div>
                    </div>
                  )}

                  {/* Patient Info */}
                  <div className="border border-gray-200 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-3">Thông tin bệnh nhân</h4>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                        <span className="text-gray-400 text-lg">BN</span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          {selectedBooking.patientName || `${selectedBooking.patient?.firstName} ${selectedBooking.patient?.lastName}`}
                        </p>
                        <p className="text-sm text-gray-500">{selectedBooking.patientPhone || selectedBooking.patient?.phoneNumber}</p>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex gap-2">
                        <span className="text-gray-600">Số điện thoại:</span>
                        <span className="font-medium text-gray-900">
                          {selectedBooking.patientPhone || selectedBooking.patient?.phoneNumber || 'Chưa cập nhật'}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-gray-600">Email:</span>
                        <span className="text-gray-900">
                          {selectedBooking.patientEmail || selectedBooking.patient?.email || 'Chưa cập nhật'}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-gray-600">Giới tính:</span>
                        <span className="text-gray-900">
                          {(() => {
                            const gender = String(selectedBooking.patientGender || selectedBooking.patient?.gender || '').toLowerCase().trim();
                            if (['m', 'male', 'nam'].includes(gender)) return 'Nam';
                            if (['f', 'female', 'nữ', 'nu'].includes(gender)) return 'Nữ';
                            if (['o', 'other', 'khác', 'khac'].includes(gender)) return 'Khác';
                            return selectedBooking.patientGender || selectedBooking.patient?.gender || 'Chưa cập nhật';
                          })()}
                        </span>
                      </div>

                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Footer Actions */}
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={() => setShowBookingModal(false)}
                className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 bg-gray-100"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Reason Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-white/70 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Hủy lịch khám</h3>
            <p className="text-sm text-gray-600 mb-4">
              Vui lòng nhập lý do hủy lịch khám. Admin sẽ dựa vào đây để sắp xếp bác sĩ mới cho bệnh nhân.
            </p>
            <textarea
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-4"
              rows="4"
              placeholder="Nhập lý do hủy..."
            />
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowCancelModal(false);
                  setCancelAppointmentId(null);
                  setCancelReason('');
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Đóng
              </button>
              <button
                onClick={submitDoctorCancel}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Xác nhận hủy
              </button>
            </div>
          </div>
        </div>
      )}

      {showMedicalModal && selectedMedicalRecord && (
        <MedicalRecordViewModal
          record={selectedMedicalRecord}
          appointment={{ ...selectedMedicalRecord.booking, doctor: selectedMedicalRecord.historyDoctor }}
          formatTime={formatTime}
          onClose={() => setShowMedicalModal(false)}
        />
      )}

      {/* Slot Proposal Modal */}
      {showSlotProposalModal && slotProposalAppointment && (
        <div className="fixed inset-0 bg-white/70 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Đề xuất chuyển khung giờ</h3>
            <p className="text-sm text-gray-600 mb-4">
              Ưu tiên chuyển trong cùng ca. Nếu hết slot, có thể đề xuất slot ở ca khác trong cùng ngày.
            </p>
            {slotOptions.length === 0 ? (
              <div className="space-y-3 mb-4">
                <p className="text-sm text-red-600">Không còn khung giờ trống trong ngày. Vui lòng gửi yêu cầu đến admin để xử lý.</p>
              </div>
            ) : (
              <div className="space-y-4 mb-4 max-h-60 overflow-y-auto">
                {slotOptions.some((s) => s.isSameShift) && (
                  <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Cùng ca</p>
                    <div className="space-y-2">
                      {slotOptions.filter((s) => s.isSameShift).map((slot) => (
                        <label
                          key={slot.timeType}
                          className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer ${
                            selectedSlot === slot.timeType ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <input
                              type="radio"
                              name="nextSlot"
                              value={slot.timeType}
                              checked={selectedSlot === slot.timeType}
                              onChange={(e) => setSelectedSlot(e.target.value)}
                              className="w-4 h-4 text-indigo-600"
                            />
                            <span className="text-sm font-medium text-gray-900">{slot.timeLabel}</span>
                          </div>
                          <span className="text-xs text-gray-500">Còn {slot.available}/{slot.maxNumber} slot</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
                {slotOptions.some((s) => !s.isSameShift) && (
                  <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Ca khác trong ngày</p>
                    <div className="space-y-2">
                      {slotOptions.filter((s) => !s.isSameShift).map((slot) => (
                        <label
                          key={slot.timeType}
                          className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer ${
                            selectedSlot === slot.timeType ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <input
                              type="radio"
                              name="nextSlot"
                              value={slot.timeType}
                              checked={selectedSlot === slot.timeType}
                              onChange={(e) => setSelectedSlot(e.target.value)}
                              className="w-4 h-4 text-indigo-600"
                            />
                            <span className="text-sm font-medium text-gray-900">{slot.timeLabel}</span>
                          </div>
                          <span className="text-xs text-gray-500">Còn {slot.available}/{slot.maxNumber} slot</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
            <div className="flex justify-end gap-3">
              <button
                onClick={handleCloseSlotProposal}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Đóng
              </button>
              {slotOptions.length === 0 ? (
                <button
                  onClick={() => handleRequestAdmin(slotProposalAppointment)}
                  disabled={requestingAdmin}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                >
                  {requestingAdmin ? 'Đang gửi...' : 'Gửi Admin xử lý'}
                </button>
              ) : (
                <button
                  onClick={handleProposeSlot}
                  disabled={!selectedSlot || proposing || slotOptions.length === 0}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                >
                  {proposing ? 'Đang gửi...' : 'Gửi đề xuất'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Medical Record Modal */}
      {false && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/70 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-lg max-w-4xl w-full my-8 mx-4">
            {/* Header */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setShowMedicalModal(false)}
                    className="text-gray-600 hover:text-gray-900 flex items-center gap-1"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    Quay lại danh sách
                  </button>
                  <h3 className="text-xl font-bold text-gray-900">Chi tiết khám bệnh</h3>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto">
              {selectedMedicalRecord ? (
                <>
                  {/* Status Card */}
                  <div className="border border-gray-200 rounded-lg p-4 space-y-2">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-700">Trạng thái khám:</span>
                        <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">Đã hoàn thành</span>
                      </div>
                      <div className="text-sm text-gray-600">
                        <span className="font-medium">Ngày tạo:</span> {new Date(selectedMedicalRecord.createdAt).toLocaleDateString('vi-VN')}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-gray-700">Trạng thái thanh toán:</span>
                      {getPaymentStatusBadge(selectedMedicalRecord.booking?.payment?.paymentStatus)}
                    </div>
                  </div>

                  {/* Reason for visit */}
                  {selectedMedicalRecord.booking?.reason && (
                    <div className="border border-gray-200 rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-3">Lý do khám</h4>
                      <div className="p-4 rounded-lg bg-gray-50">
                        <p className="text-sm text-gray-900">{selectedMedicalRecord.booking.reason}</p>
                      </div>
                    </div>
                  )}

                  {/* Patient & Doctor Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="border border-gray-200 rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-3">Thông tin bệnh nhân</h4>
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                          <span className="text-gray-400 text-lg">BN</span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">
                            {selectedMedicalRecord.patient?.firstName} {selectedMedicalRecord.patient?.lastName}
                          </p>
                          <p className="text-sm text-gray-500">{selectedMedicalRecord.patient?.phonenumber}</p>
                        </div>
                      </div>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Số điện thoại:</span>
                          <span className="font-medium text-gray-900">{selectedMedicalRecord.patient?.phonenumber || 'Chưa cập nhật'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Email:</span>
                          <span className="text-gray-900">{selectedMedicalRecord.patient?.email || 'Chưa cập nhật'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Giới tính:</span>
                          <span className="text-gray-900">
                            {(() => {
                            const g = String(selectedMedicalRecord.patient?.gender || '').toLowerCase().trim();
                            if (['m', 'male', 'nam'].includes(g)) return 'Nam';
                            if (['f', 'female', 'nữ', 'nu'].includes(g)) return 'Nữ';
                            if (['o', 'other', 'khác', 'khac'].includes(g)) return 'Khác';
                            return selectedMedicalRecord.patient?.gender || 'Chưa cập nhật';
                          })()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="border border-gray-200 rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-3">Thông tin bác sĩ</h4>
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                          <span className="text-gray-400 text-lg">BS</span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">
                            BS. {selectedMedicalRecord.historyDoctor?.firstName} {selectedMedicalRecord.historyDoctor?.lastName}
                          </p>
                          <p className="text-sm text-gray-500">{selectedMedicalRecord.historyDoctor?.email}</p>
                        </div>
                      </div>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Phòng khám:</span>
                          <span className="font-medium text-gray-900 text-right">{selectedMedicalRecord.booking?.clinic?.name || 'Chưa cập nhật'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Chuyên khoa:</span>
                          <span className="font-medium text-gray-900 text-right">
                            {selectedMedicalRecord.historyDoctor?.specialties?.length > 0
                              ? selectedMedicalRecord.historyDoctor.specialties.map(s => s.name).join(', ')
                              : 'Chưa cập nhật'}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Giá khám:</span>
                          <span className="font-medium text-gray-900 text-right">{selectedMedicalRecord.historyDoctor?.doctorInfor?.priceData?.valueVi || 'Chưa cập nhật'}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Exam Results */}
                  {selectedMedicalRecord.description && (
                    <div className="border border-gray-200 rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-3">Kết quả khám</h4>
                      <div className="p-4 rounded-lg bg-gray-50">
                        <p className="text-sm text-gray-900 whitespace-pre-line">{selectedMedicalRecord.description}</p>
                      </div>
                    </div>
                  )}

                  {/* Prescription */}
                  {selectedMedicalRecord.prescription && (
                    <div className="border border-gray-200 rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-3">Đơn thuốc</h4>
                      <div className="p-4 rounded-lg bg-gray-50">
                        {selectedMedicalRecord.prescription.medications && (() => {
                          let medications = selectedMedicalRecord.prescription.medications;
                          // Parse if string
                          if (typeof medications === 'string') {
                            try {
                              medications = JSON.parse(medications);
                            } catch (e) {
                              medications = [];
                            }
                          }
                          // Ensure array
                          if (!Array.isArray(medications)) {
                            medications = [];
                          }
                          return medications.length > 0 ? (
                            <div className="overflow-x-auto">
                              <table className="min-w-full text-sm">
                                <thead>
                                  <tr className="border-b border-green-200">
                                    <th className="text-left py-2 font-medium text-gray-700">STT</th>
                                    <th className="text-left py-2 font-medium text-gray-700">Thuốc</th>
                                    <th className="text-left py-2 font-medium text-gray-700">Liều dùng</th>
                                    <th className="text-left py-2 font-medium text-gray-700">Số lượng</th>
                                    <th className="text-left py-2 font-medium text-gray-700">Thời điểm</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {medications.map((med, index) => (
                                    <tr key={index} className="border-b border-green-100">
                                      <td className="py-2">{index + 1}</td>
                                      <td className="py-2">{med.name}</td>
                                      <td className="py-2">{med.dosage}</td>
                                      <td className="py-2">{med.quantity}</td>
                                      <td className="py-2">{Array.isArray(med.timeOfDay) ? med.timeOfDay.join(', ') : med.timeOfDay}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          ) : (
                            <p className="text-sm text-gray-500">Không có thuốc</p>
                          );
                        })()}
                        {selectedMedicalRecord.prescription.notes && (
                          <div className="mt-4 pt-4 border-t border-green-200">
                            <h5 className="font-medium text-gray-700 mb-2">Ghi chú đơn thuốc:</h5>
                            <p className="text-sm text-gray-900 whitespace-pre-line">{selectedMedicalRecord.prescription.notes}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Attached Files */}
                  {selectedMedicalRecord.files && Array.isArray(selectedMedicalRecord.files) && selectedMedicalRecord.files.length > 0 && (
                    <div className="border border-gray-200 rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-3">File đính kèm</h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedMedicalRecord.files.map((file, index) => (
                          <a
                            key={index}
                            href={getFileUrl(file)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm hover:bg-blue-200"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            File {index + 1}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <p className="text-gray-500 text-center py-8">Không có hồ sơ bệnh án</p>
              )}
            </div>

            {/* Footer Actions */}
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={() => setShowMedicalModal(false)}
                className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Đóng
              </button>
              <button
                onClick={() => window.print()}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                In phiếu khám
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DoctorAppointments;
