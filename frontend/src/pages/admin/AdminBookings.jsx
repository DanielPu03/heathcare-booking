import { useState, useEffect } from 'react';
import api from '../../config/api';
import { getStatusStyle } from '../../config/constants';
import Pagination from '../../components/shared/Pagination';
import DoctorRescheduleModal from '../../components/admin/DoctorRescheduleModal';

function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [timeOptions, setTimeOptions] = useState([]);
  const [statusOptions, setStatusOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewBooking, setViewBooking] = useState(null);
  const [isRescheduleModalOpen, setIsRescheduleModalOpen] = useState(false);
  const [rescheduleBooking, setRescheduleBooking] = useState(null);
  const [selectedDoctorFilter, setSelectedDoctorFilter] = useState('');
  const [selectedDateFilter, setSelectedDateFilter] = useState('');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('');
  const [selectedTimeFilter, setSelectedTimeFilter] = useState('');
  const [searchBookingCode, setSearchBookingCode] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  useEffect(() => {
    fetchDoctors();
    fetchTimeOptions();
    fetchStatusOptions();
    fetchBookings();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
    fetchBookings(false);
  }, [selectedDoctorFilter, selectedDateFilter, selectedStatusFilter, selectedTimeFilter, searchBookingCode]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setSearchBookingCode(searchInput);
    }, 500);
    return () => clearTimeout(timeout);
  }, [searchInput]);

  useEffect(() => {
    const interval = setInterval(() => {
      fetchBookings(false);
    }, 30000);
    return () => clearInterval(interval);
  }, [selectedDoctorFilter, selectedDateFilter, selectedStatusFilter, selectedTimeFilter, searchBookingCode]);

  const fetchBookings = async (isInitial = true) => {
    try {
      if (isInitial) setLoading(true);
      const params = new URLSearchParams();
      if (selectedDoctorFilter) params.append('doctorId', selectedDoctorFilter);
      if (selectedDateFilter) params.append('date', selectedDateFilter);
      if (selectedStatusFilter) params.append('statusId', selectedStatusFilter);
      if (selectedTimeFilter) params.append('timeType', selectedTimeFilter);
      const trimmedBookingCode = searchBookingCode.trim();
      if (trimmedBookingCode) params.append('bookingCode', trimmedBookingCode);

      const response = await api.get(`/bookings/admin/all?${params.toString()}`);
      let data = response.data.data?.bookings || response.data.bookings || response.data || [];
      data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setBookings(data);
      setCurrentPage(1);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDoctors = async () => {
    try {
      const response = await api.get('/users/doctors');
      const data = response.data.data?.doctors || response.data.doctors || response.data || [];
      setDoctors(data);
    } catch (error) {
      console.error('Error fetching doctors:', error);
    }
  };

  const fetchTimeOptions = async () => {
    try {
      const response = await api.get('/allcodes?type=TIME');
      const data = response.data.data?.allcodes || response.data.allcodes || response.data || [];
      setTimeOptions(data);
    } catch (error) {
      console.error('Error fetching time options:', error);
    }
  };

  const fetchStatusOptions = async () => {
    try {
      const response = await api.get('/allcodes?type=STATUS');
      const data = response.data.data?.allcodes || response.data.allcodes || response.data || [];
      setStatusOptions(data);
    } catch (error) {
      console.error('Error fetching status options:', error);
    }
  };

  const getStatusBadge = (statusId) => {
    const status = statusOptions.find(opt => opt.keyMap === statusId);
    if (status) {
      return { text: status.valueVi, color: getStatusStyle(statusId, 'badge') };
    }
    return { text: 'Không xác định', color: getStatusStyle(null, 'badge') };
  };

  const handleViewBooking = (booking) => {
    setViewBooking(booking);
    setIsViewModalOpen(true);
  };

  const handleReschedule = (booking) => {
    setRescheduleBooking(booking);
    setIsRescheduleModalOpen(true);
  };

  const handleUpdateStatus = async (bookingId, newStatusId) => {
    try {
      await api.patch(`/bookings/${bookingId}/status`, { statusId: newStatusId });
      fetchBookings();
      alert('Cập nhật trạng thái thành công');
    } catch (error) {
      console.error('Error updating booking status:', error);
      alert('Cập nhật trạng thái thất bại');
    }
  };

  const handleConfirmPayment = async (paymentId) => {
    if (!window.confirm('Xác nhận đã thu tiền tại phòng khám?')) return;
    try {
      await api.patch(`/payments/${paymentId}/status`, { paymentStatus: 'P_PAID' });
      fetchBookings();
      alert('Xác nhận thanh toán thành công');
    } catch (error) {
      console.error('Error confirming payment:', error);
      alert(error.response?.data?.message || 'Xác nhận thanh toán thất bại');
    }
  };

  const handlePaymentFailed = async (bookingId) => {
    if (!window.confirm('Xác nhận thanh toán thất bại và hủy lịch hẹn?')) return;
    try {
      await api.patch(`/bookings/${bookingId}/payment-failed`);
      fetchBookings();
      alert('Đã hủy lịch hẹn do thanh toán thất bại');
    } catch (error) {
      console.error('Error marking payment failed:', error);
      alert(error.response?.data?.message || 'Xử lý thất bại');
    }
  };

  const handleAdminCancel = async (bookingId) => {
    if (window.confirm('Bạn có chắc chắn muốn hủy lịch hẹn này không?')) {
      try {
        await api.patch(`/bookings/${bookingId}/admin-cancel`);
        fetchBookings();
        alert('Hủy lịch hẹn thành công');
      } catch (error) {
        console.error('Error cancelling booking:', error);
        alert(error.response?.data?.message || 'Hủy lịch hẹn thất bại');
      }
    }
  };

  const handleRefund = async (bookingId) => {
    if (window.confirm('Bạn có chắc chắn muốn hoàn tiền cho lịch hẹn này không?')) {
      try {
        // Get payment for this booking
        const bookingsResponse = await api.get(`/bookings/admin/all`);
        const bookings = bookingsResponse.data.data?.bookings || bookingsResponse.data.bookings || [];
        const booking = bookings.find(b => b.id === bookingId);
        
        if (booking?.payment?.id) {
          await api.patch(`/payments/${booking.payment.id}/refund`);
          fetchBookings();
          alert('Hoàn tiền thành công');
        } else {
          alert('Không tìm thấy thông tin thanh toán');
        }
      } catch (error) {
        console.error('Error processing refund:', error);
        alert(error.response?.data?.message || 'Hoàn tiền thất bại');
      }
    }
  };

  const getAvailableActions = (booking) => {
    const actions = [];
    switch (booking.statusId) {
      case 'S1': // Chờ xác nhận
        actions.push({ action: 'Xác nhận', statusId: 'S2', color: 'text-green-600 hover:text-green-900' });
        actions.push({ action: 'Hủy', type: 'cancel', color: 'text-red-600 hover:text-red-900' });
        break;
      case 'S2': // Đã xác nhận
        if (booking.payment?.paymentMethod === 'PM_COD' && booking.payment?.paymentStatus === 'P_PENDING') {
          actions.push({ action: 'Xác nhận thanh toán', type: 'confirm-payment', paymentId: booking.payment.id, color: 'text-green-600 hover:text-green-900' });
          actions.push({ action: 'Thanh toán thất bại', type: 'payment-failed', color: 'text-red-600 hover:text-red-900' });
        }
        actions.push({ action: 'Hủy', type: 'cancel', color: 'text-red-600 hover:text-red-900' });
        break;
      case 'S7': // Chờ hoàn tiền
        actions.push({ action: 'Hoàn tiền', type: 'refund', color: 'text-orange-600 hover:text-orange-900' });
        break;
      case 'S8': // Chờ admin đổi bác sĩ
        actions.push({ action: 'Đổi bác sĩ', type: 'reschedule', color: 'text-purple-600 hover:text-purple-900' });
        break;
      case 'S3': // Hoàn thành
      case 'S4': // Đã hủy
      case 'S6': // Admin hủy
      case 'S9': // Chờ bệnh nhân xác nhận
        break;
      default:
        break;
    }
    return actions;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = String(date.getFullYear());
    return `${day}/${month}/${year}`;
  };

  const getDayOfWeek = (dateString) => {
    const days = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
    const date = new Date(dateString);
    return days[date.getDay()];
  };

  const uniqueBookings = Array.from(new Map(bookings.map((b) => [b.id, b])).values());
  const totalPages = Math.ceil(uniqueBookings.length / itemsPerPage);
  const paginatedBookings = uniqueBookings.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64">Đang tải...</div>;
  }

  return (
    <div className="pt-6">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6 gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Quản lý lịch hẹn</h2>
      </div>

      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Lọc theo bác sĩ</label>
            <select
              value={selectedDoctorFilter}
              onChange={(e) => setSelectedDoctorFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Tất cả bác sĩ</option>
              {doctors.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>
                  BS. {doctor.firstName} {doctor.lastName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Lọc theo ngày</label>
            <input
              type="date"
              value={selectedDateFilter}
              onChange={(e) => setSelectedDateFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Lọc theo trạng thái</label>
            <select
              value={selectedStatusFilter}
              onChange={(e) => setSelectedStatusFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Tất cả trạng thái</option>
              {statusOptions.map((status) => (
                <option key={status.keyMap} value={status.keyMap}>
                  {status.valueVi}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Lọc theo khung giờ</label>
            <select
              value={selectedTimeFilter}
              onChange={(e) => setSelectedTimeFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Tất cả khung giờ</option>
              {timeOptions.map((time) => (
                <option key={time.keyMap} value={time.keyMap}>
                  {time.valueVi}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tìm mã lịch hẹn</label>
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Nhập mã lịch hẹn..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {bookings.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <p className="text-gray-500">Chưa có lịch hẹn nào</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mã</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bệnh nhân</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bác sĩ</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ngày khám</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Giờ</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Trạng thái</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Thao tác</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedBookings.map((booking) => (
                <tr key={booking.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                    {booking.bookingCode}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                    {booking.patientName || `${booking.patient?.firstName} ${booking.patient?.lastName}`.trim()}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                    BS. {booking.doctor?.firstName} {booking.doctor?.lastName}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatDate(booking.date)} ({getDayOfWeek(booking.date)})
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                    {timeOptions.find((t) => t.keyMap === booking.timeType)?.valueVi || booking.timeType}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded ${getStatusBadge(booking.statusId).color}`}>
                      {getStatusBadge(booking.statusId).text}
                    </span>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    <button onClick={() => handleViewBooking(booking)} className="text-blue-600 hover:text-blue-900">
                      Xem
                    </button>
                    {getAvailableActions(booking).map((action, idx) => (
                      <button
                        key={idx}
                        onClick={() =>
                          action.type === 'cancel'
                            ? handleAdminCancel(booking.id)
                            : action.type === 'refund'
                            ? handleRefund(booking.id)
                            : action.type === 'payment-failed'
                            ? handlePaymentFailed(booking.id)
                            : action.type === 'confirm-payment'
                            ? handleConfirmPayment(action.paymentId)
                            : action.type === 'reschedule'
                            ? handleReschedule(booking)
                            : handleUpdateStatus(booking.id, action.statusId)
                        }
                        className={action.color}
                      >
                        {action.action}
                      </button>
                    ))}
                  </td>
                </tr>
              ))}
              {paginatedBookings.length < itemsPerPage &&
                Array.from({ length: itemsPerPage - paginatedBookings.length }).map((_, index) => (
                  <tr key={`empty-${index}`} className="h-16">
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">&nbsp;</td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">&nbsp;</td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">&nbsp;</td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">&nbsp;</td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">&nbsp;</td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">&nbsp;</td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">&nbsp;</td>
                  </tr>
                ))}
            </tbody>
          </table>
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            totalItems={bookings.length}
            itemsPerPage={itemsPerPage}
          />
        </div>
      )}

      {/* View Modal */}
      {isViewModalOpen && viewBooking && (
        <div className="fixed inset-0 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Chi tiết lịch hẹn</h3>
            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium text-gray-700">Mã lịch hẹn:</p>
                <p className="text-sm text-gray-900 font-medium">{viewBooking.bookingCode}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Bệnh nhân:</p>
                <p className="text-sm text-gray-900">
                  {viewBooking.patientName || `${viewBooking.patient?.firstName} ${viewBooking.patient?.lastName}`.trim()}
                </p>
                <p className="text-sm text-gray-600">{viewBooking.patientPhone || viewBooking.patient?.phonenumber}</p>
                <p className="text-sm text-gray-600">{viewBooking.patientEmail || viewBooking.patient?.email}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Bác sĩ:</p>
                <p className="text-sm text-gray-900">
                  BS. {viewBooking.doctor?.firstName} {viewBooking.doctor?.lastName}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Ngày khám:</p>
                <p className="text-sm text-gray-900">
                  {formatDate(viewBooking.date)} ({getDayOfWeek(viewBooking.date)})
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Giờ khám:</p>
                <p className="text-sm text-gray-900">
                  {timeOptions.find((t) => t.keyMap === viewBooking.timeType)?.valueVi || viewBooking.timeType}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Trạng thái:</p>
                <span className={`px-2 py-1 text-xs font-medium rounded ${getStatusBadge(viewBooking.statusId).color}`}>
                  {getStatusBadge(viewBooking.statusId).text}
                </span>
              </div>
              {viewBooking.reason && (
                <div>
                  <p className="text-sm font-medium text-gray-700">Lý do khám:</p>
                  <p className="text-sm text-gray-900">{viewBooking.reason}</p>
                </div>
              )}
              <div>
                <p className="text-sm font-medium text-gray-700">STT:</p>
                <p className="text-sm text-gray-900">{viewBooking.stt}</p>
              </div>
              {viewBooking.payment && (
                <div className="border-t border-gray-200 pt-3 mt-3">
                  <p className="text-sm font-medium text-gray-700 mb-2">Thông tin thanh toán</p>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <p className="text-sm text-gray-600">Số tiền:</p>
                      <p className="text-sm text-gray-900 font-medium">
                        {viewBooking.payment.amount ? `${viewBooking.payment.amount.toLocaleString()} VND` : '0 VND'}
                      </p>
                    </div>
                    <div className="flex justify-between">
                      <p className="text-sm text-gray-600">Phương thức:</p>
                      <p className="text-sm text-gray-900">
                        {viewBooking.payment.paymentMethod === 'PM_COD' ? 'Thanh toán tại quầy' : 
                         viewBooking.payment.paymentMethod === 'PM_VNPAY' ? 'VNPay' : 
                         viewBooking.payment.paymentMethod || 'Chưa cập nhật'}
                      </p>
                    </div>
                    <div className="flex justify-between">
                      <p className="text-sm text-gray-600">Trạng thái:</p>
                      <span className={`px-2 py-1 text-xs font-medium rounded ${
                        viewBooking.payment.paymentStatus === 'P_PAID' ? 'bg-green-100 text-green-800' :
                        viewBooking.payment.paymentStatus === 'P_PENDING' ? 'bg-yellow-100 text-yellow-800' :
                        viewBooking.payment.paymentStatus === 'P_FAILED' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {viewBooking.payment.paymentStatus === 'P_PAID' ? 'Đã thanh toán' :
                         viewBooking.payment.paymentStatus === 'P_PENDING' ? 'Chờ thanh toán' :
                         viewBooking.payment.paymentStatus === 'P_FAILED' ? 'Thất bại' :
                         viewBooking.payment.paymentStatus || 'Chưa cập nhật'}
                      </span>
                    </div>
                    {viewBooking.payment.refundStatus && viewBooking.payment.refundStatus !== 'REF_NONE' && (
                      <div className="flex justify-between">
                        <p className="text-sm text-gray-600">Hoàn tiền:</p>
                        <span className={`px-2 py-1 text-xs font-medium rounded ${
                          viewBooking.payment.refundStatus === 'REF_SUCCESS' ? 'bg-green-100 text-green-800' :
                          viewBooking.payment.refundStatus === 'REF_PENDING' ? 'bg-yellow-100 text-yellow-800' :
                          viewBooking.payment.refundStatus === 'REF_FAILED' ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {viewBooking.payment.refundStatus === 'REF_SUCCESS' ? 'Đã hoàn tiền' :
                           viewBooking.payment.refundStatus === 'REF_PENDING' ? 'Chờ hoàn tiền' :
                           viewBooking.payment.refundStatus === 'REF_FAILED' ? 'Hoàn tiền thất bại' :
                           viewBooking.payment.refundStatus}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => setIsViewModalOpen(false)}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {isRescheduleModalOpen && rescheduleBooking && (
        <DoctorRescheduleModal
          booking={rescheduleBooking}
          onClose={() => setIsRescheduleModalOpen(false)}
          onSuccess={() => fetchBookings()}
        />
      )}
    </div>
  );
}

export default AdminBookings;
