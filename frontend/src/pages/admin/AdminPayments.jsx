import { useState, useEffect } from 'react';
import api from '../../config/api';
import { getPaymentStatusStyle } from '../../config/constants';
import Pagination from '../../components/shared/Pagination';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewPayment, setViewPayment] = useState(null);
  const [paymentHistory, setPaymentHistory] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [isRefundModalOpen, setIsRefundModalOpen] = useState(false);
  const [refundPayment, setRefundPayment] = useState(null);
  const [refundTotal, setRefundTotal] = useState(0);
  const [refundInitial, setRefundInitial] = useState(0);
  const [refundDiff, setRefundDiff] = useState(0);
  const [refundLoading, setRefundLoading] = useState(false);
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('');
  const [selectedMethodFilter, setSelectedMethodFilter] = useState('');
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [searchBookingCode, setSearchBookingCode] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [refundStatusOptions, setRefundStatusOptions] = useState([]);
  const [paymentMethodOptions, setPaymentMethodOptions] = useState([]);
  const [paymentStatusOptions, setPaymentStatusOptions] = useState([]);
  const [statistics, setStatistics] = useState({
    totalRevenue: 0,
    pendingRevenue: 0,
    refundedAmount: 0,
    totalTransactions: 0,
    paidTransactions: 0,
    pendingTransactions: 0,
    failedTransactions: 0,
    refundedTransactions: 0,
  });

  useEffect(() => {
    fetchPayments();
    fetchStatistics();
    fetchRefundStatusOptions();
    fetchPaymentMethodOptions();
    fetchPaymentStatusOptions();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
    fetchPayments(false);
  }, [selectedStatusFilter, selectedMethodFilter, startDate, endDate, searchBookingCode]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setSearchBookingCode(searchInput);
    }, 500);
    return () => clearTimeout(timeout);
  }, [searchInput]);

  const fetchPayments = async (showLoading = true) => {
    try {
      if (showLoading) setLoading(true);
      const params = new URLSearchParams();
      if (selectedStatusFilter) params.append('paymentStatus', selectedStatusFilter);
      if (selectedMethodFilter) params.append('paymentMethod', selectedMethodFilter);
      
      // Convert Date objects to YYYY-MM-DD format
      if (startDate) {
        const year = startDate.getFullYear();
        const month = String(startDate.getMonth() + 1).padStart(2, '0');
        const day = String(startDate.getDate()).padStart(2, '0');
        params.append('startDate', `${year}-${month}-${day}`);
      }
      if (endDate) {
        const year = endDate.getFullYear();
        const month = String(endDate.getMonth() + 1).padStart(2, '0');
        const day = String(endDate.getDate()).padStart(2, '0');
        params.append('endDate', `${year}-${month}-${day}`);
      }
      
      if (searchBookingCode) params.append('bookingCode', searchBookingCode);

      const response = await api.get(`/payments/admin/all?${params.toString()}`);
      const data = response.data.data?.payments || response.data.payments || response.data || [];
      setPayments(data);
      setCurrentPage(1);
    } catch (error) {
      console.error('Error fetching payments:', error);
      alert('Lấy danh sách thanh toán thất bại');
    } finally {
      setLoading(false);
    }
  };

  const fetchStatistics = async () => {
    try {
      const response = await api.get('/payments/admin/statistics');
      const stats = response.data.data || response.data || statistics;
      setStatistics(stats);
    } catch (error) {
      console.error('Error fetching statistics:', error);
    }
  };

  const fetchRefundStatusOptions = async () => {
    try {
      const response = await api.get('/allcodes?type=REFUND_STATUS');
      const data = response.data.data?.allcodes || response.data.allcodes || response.data || [];
      setRefundStatusOptions(data);
    } catch (error) {
      console.error('Error fetching refund status options:', error);
    }
  };

  const fetchPaymentMethodOptions = async () => {
    try {
      const response = await api.get('/allcodes?type=PAYMENT_METHOD');
      const data = response.data.data?.allcodes || response.data.allcodes || response.data || [];
      setPaymentMethodOptions(data);
    } catch (error) {
      console.error('Error fetching payment method options:', error);
    }
  };

  const fetchPaymentStatusOptions = async () => {
    try {
      const response = await api.get('/allcodes?type=PAYMENT_STATUS');
      const data = response.data.data?.allcodes || response.data.allcodes || response.data || [];
      setPaymentStatusOptions(data);
    } catch (error) {
      console.error('Error fetching payment status options:', error);
    }
  };

  const getPaymentStatusBadge = (paymentStatus) => {
    const statusData = paymentStatusOptions.find((opt) => opt.keyMap === paymentStatus);
    const text = statusData?.valueVi || paymentStatus || 'Không xác định';
    const color = getPaymentStatusStyle(paymentStatus, 'badge');
    
    return { text, color };
  };

  const getRefundStatusBadge = (refundStatus) => {
    const status = refundStatusOptions.find(opt => opt.keyMap === refundStatus);
    if (status) {
      return { text: status.valueVi, color: 'bg-gray-100 text-gray-800' };
    }
    return { text: 'Không xác định', color: 'bg-gray-100 text-gray-800' };
  };

  const getPaymentMethodText = (paymentMethod) => {
    const method = paymentMethodOptions.find(opt => opt.keyMap === paymentMethod);
    if (method) {
      return method.valueVi;
    }
    return paymentMethod || 'Chưa cập nhật';
  };

  const getTransactionType = (payment) => {
    try {
      const metadata = payment.metadata ? JSON.parse(payment.metadata) : {};
      if (metadata.type === 'RESCHEDULE_PRICE_DIFF_PAYMENT') return 'Chênh lệch';
      if (metadata.type === 'RESCHEDULE_PRICE_DIFF_REFUND') return 'Hoàn tiền';
    } catch (err) {
      return 'Ban đầu';
    }
    return 'Ban đầu';
  };

  const getTransactionTypeColor = (type) => {
    switch (type) {
      case 'Ban đầu': return 'bg-blue-100 text-blue-700';
      case 'Chênh lệch': return 'bg-yellow-100 text-yellow-700';
      case 'Hoàn tiền': return 'bg-orange-100 text-orange-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getBookingCode = (payment) => {
    if (payment.booking?.bookingCode) return payment.booking.bookingCode;
    try {
      const metadata = payment.metadata ? JSON.parse(payment.metadata) : {};
      return metadata.bookingCode || null;
    } catch (err) {
      return null;
    }
  };

  const handleViewPayment = async (payment) => {
    setViewPayment(payment);
    setIsViewModalOpen(true);
    setPaymentHistory(null);
    const bookingCode = getBookingCode(payment);
    if (bookingCode) {
      setHistoryLoading(true);
      try {
        const response = await api.get(`/payments/admin/booking/${bookingCode}/history`);
        setPaymentHistory(response.data.data);
      } catch (error) {
        console.error('Error fetching payment history:', error);
      } finally {
        setHistoryLoading(false);
      }
    }
  };

  const handleUpdateStatus = async (paymentId, newStatus) => {
    try {
      await api.patch(`/payments/${paymentId}/status`, { paymentStatus: newStatus });
      // Update local state instead of refetching
      setPayments(prevPayments =>
        prevPayments.map(payment =>
          payment.id === paymentId ? { ...payment, paymentStatus: newStatus } : payment
        )
      );
      await fetchStatistics();
      alert('Cập nhật trạng thái thanh toán thành công');
    } catch (error) {
      console.error('Error updating payment status:', error);
      alert('Cập nhật trạng thái thanh toán thất bại');
    }
  };

  const openRefundModal = async (payment) => {
    setRefundPayment(payment);
    setIsRefundModalOpen(true);
    setRefundTotal(Number(payment.amount) || 0);
    setRefundInitial(0);
    setRefundDiff(Number(payment.amount) || 0);

    const isRescheduleRefund = getTransactionMetaType(payment.metadata) === 'RESCHEDULE_PRICE_DIFF_REFUND';
    if (isRescheduleRefund) {
      setRefundInitial(0);
      setRefundDiff(Number(payment.amount) || 0);
      setRefundTotal(Number(payment.amount) || 0);
      return;
    }

    const bookingCode = getBookingCode(payment);
    if (bookingCode) {
      try {
        const response = await api.get(`/payments/admin/booking/${bookingCode}/history`);
        const historyItems = response.data.data?.historyItems || [];
        const initial = historyItems.find((i) => i.type === 'INITIAL');
        const initialAmount = initial?.payment?.paymentStatus === 'P_PAID' || initial?.payment?.paymentStatus === 'P_REFUND_PENDING'
          ? Number(initial?.payment?.amount) || 0
          : 0;
        const diffAmount = historyItems
          .filter((i) => i.type === 'RESHEDULE' && (i.payment?.paymentStatus === 'P_PAID' || i.payment?.paymentStatus === 'P_REFUND_PENDING'))
          .reduce((sum, i) => sum + (Number(i.payment?.amount) || 0), 0);
        setRefundInitial(initialAmount);
        setRefundDiff(diffAmount);
        setRefundTotal(initialAmount + diffAmount);
      } catch (error) {
        console.error('Error fetching refund total:', error);
      }
    }
  };

  const closeRefundModal = () => {
    setIsRefundModalOpen(false);
    setRefundPayment(null);
    setRefundTotal(0);
    setRefundInitial(0);
    setRefundDiff(0);
  };

  const confirmRefund = async () => {
    if (!refundPayment) return;
    try {
      setRefundLoading(true);
      await api.patch(`/payments/${refundPayment.id}/refund`);
      setPayments(prevPayments =>
        prevPayments.map(payment =>
          payment.id === refundPayment.id
            ? { ...payment, paymentStatus: 'P_REFUNDED', refundStatus: 'REF_DONE' }
            : payment
        )
      );
      await fetchStatistics();
      alert('Hoàn tiền thành công');
    } catch (error) {
      console.error('Error processing refund:', error);
      alert(error.response?.data?.message || 'Hoàn tiền thất bại');
    } finally {
      setRefundLoading(false);
      closeRefundModal();
    }
  };

  const getTransactionMetaType = (metadataStr) => {
    try {
      const metadata = metadataStr ? JSON.parse(metadataStr) : {};
      if (metadata.type === 'RESCHEDULE_PRICE_DIFF_PAYMENT') return 'RESCHEDULE_PRICE_DIFF_PAYMENT';
      if (metadata.type === 'RESCHEDULE_PRICE_DIFF_REFUND') return 'RESCHEDULE_PRICE_DIFF_REFUND';
    } catch (err) {
      return null;
    }
    return null;
  };

  const getAvailableActions = (payment) => {
    const actions = [];
    const transactionType = getTransactionMetaType(payment.metadata);

    // Only allow manual confirmation for COD payments
    if (payment.paymentStatus === 'P_PENDING' && payment.paymentMethod === 'PM_COD') {
      actions.push({ action: 'Xác nhận', status: 'P_PAID', color: 'text-green-600 hover:text-green-900' });
      actions.push({ action: 'Thất bại', status: 'P_FAILED', color: 'text-red-600 hover:text-red-900' });
    }

    // Allow refund for: (1) admin-confirm reschedule refund, or (2) any payment of cancelled/rejected booking
    const isRescheduleRefund = transactionType === 'RESCHEDULE_PRICE_DIFF_REFUND';
    const isDiffPayment = transactionType === 'RESCHEDULE_PRICE_DIFF_PAYMENT';
    const isCancelledBooking = ['S4', 'S6', 'S7'].includes(payment.booking?.statusId);
    const canRefundOriginal = payment.booking && !transactionType && isCancelledBooking;
    const canRefundDiff = payment.booking && isDiffPayment && isCancelledBooking;

    if (
      (payment.paymentStatus === 'P_PAID' || payment.paymentStatus === 'P_REFUND_PENDING') &&
      (payment.refundStatus === 'REF_NONE' || payment.refundStatus === 'REF_PENDING' || payment.refundStatus === 'REF_FAILED') &&
      payment.booking?.statusId !== 'S3' &&
      (isRescheduleRefund || canRefundOriginal || canRefundDiff)
    ) {
      const isRetry = payment.refundStatus === 'REF_FAILED';
      actions.push({ action: isRetry ? 'Thử lại hoàn tiền' : 'Hoàn tiền', type: 'refund', color: 'text-orange-600 hover:text-orange-900' });
    }

    return actions;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Chưa cập nhật';
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = String(date.getFullYear());
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  };

  const totalPages = Math.ceil(payments.length / itemsPerPage);
  const paginatedPayments = payments.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64">Đang tải...</div>;
  }

  return (
    <div className="pt-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Quản lý thanh toán</h2>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-4">
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm font-medium text-gray-600">Tổng giao dịch</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">{statistics.totalTransactions}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm font-medium text-gray-600">Đã thanh toán</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">{statistics.paidTransactions}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm font-medium text-gray-600">Chờ thanh toán</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">{statistics.pendingTransactions}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm font-medium text-gray-600">Chờ hoàn tiền</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">{statistics.pendingRefundTransactions}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm font-medium text-gray-600">Đã hoàn tiền</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">{statistics.refundedTransactions}</p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm font-medium text-gray-600">Doanh thu chờ thanh toán</p>
          <p className="text-2xl font-bold text-yellow-700 mt-2">{Math.round(statistics.pendingRevenue || 0).toLocaleString('vi-VN')} VNĐ</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm font-medium text-gray-600">Tổng doanh thu</p>
          <p className="text-2xl font-bold text-blue-700 mt-2">{Math.round(statistics.netRevenue || 0).toLocaleString('vi-VN')} VNĐ</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Lọc theo trạng thái</label>
            <select
              value={selectedStatusFilter}
              onChange={(e) => setSelectedStatusFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Tất cả trạng thái</option>
              {paymentStatusOptions.map((status) => (
                <option key={status.keyMap} value={status.keyMap}>
                  {status.valueVi}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Lọc theo phương thức</label>
            <select
              value={selectedMethodFilter}
              onChange={(e) => setSelectedMethodFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Tất cả phương thức</option>
              {paymentMethodOptions.map((method) => (
                <option key={method.keyMap} value={method.keyMap}>
                  {method.valueVi}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Từ ngày</label>
            <DatePicker
              selected={startDate}
              onChange={(date) => setStartDate(date)}
              dateFormat="dd/MM/yyyy"
              placeholderText="dd/mm/yyyy"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              isClearable
              showYearDropdown
              scrollableYearDropdown
              yearDropdownItemNumber={15}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Đến ngày</label>
            <DatePicker
              selected={endDate}
              onChange={(date) => setEndDate(date)}
              dateFormat="dd/MM/yyyy"
              placeholderText="dd/mm/yyyy"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              isClearable
              showYearDropdown
              scrollableYearDropdown
              yearDropdownItemNumber={15}
            />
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

      {payments.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <p className="text-gray-500">Chưa có giao dịch thanh toán nào</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-max">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mã lịch hẹn</th>
                <th className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mã giao dịch</th>
                <th className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bệnh nhân</th>
                <th className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bác sĩ</th>
                <th className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Số tiền</th>
                <th className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phương thức</th>
                <th className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Loại GD</th>
                <th className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Trạng thái</th>
                <th className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ngày tạo</th>
                <th className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Thao tác</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedPayments.map((payment) => (
                <tr key={payment.id} className="hover:bg-gray-50">
                  <td className="px-2 py-2 whitespace-nowrap text-sm text-gray-900 font-medium">
                    {payment.booking?.bookingCode || (() => {
                      try {
                        const metadata = payment.metadata ? JSON.parse(payment.metadata) : {};
                        return metadata.bookingCode || 'N/A';
                      } catch (err) {
                        return 'N/A';
                      }
                    })()}
                  </td>
                  <td className="px-2 py-2 whitespace-nowrap text-sm text-gray-900">
                    {payment.transactionCode || 'N/A'}
                  </td>
                  <td className="px-2 py-2 whitespace-nowrap text-sm text-gray-900">
                    {payment.booking?.patientName || `${payment.booking?.patient?.firstName} ${payment.booking?.patient?.lastName}`.trim()}
                  </td>
                  <td className="px-2 py-2 whitespace-nowrap text-sm text-gray-900">
                    BS. {payment.booking?.doctor?.firstName} {payment.booking?.doctor?.lastName}
                  </td>
                  <td className="px-2 py-2 whitespace-nowrap text-sm text-gray-900">
                    {payment.amount ? `${Math.round(payment.amount).toLocaleString('vi-VN')} VNĐ` : '0 VNĐ'}
                  </td>
                  <td className="px-2 py-2 whitespace-nowrap text-sm text-gray-900">
                    {getPaymentMethodText(payment.paymentMethod)}
                  </td>
                  <td className="px-2 py-2 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded ${getTransactionTypeColor(getTransactionType(payment))}`}>
                      {getTransactionType(payment)}
                    </span>
                  </td>
                  <td className="px-2 py-2 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded ${getPaymentStatusBadge(payment.paymentStatus).color}`}>
                      {getPaymentStatusBadge(payment.paymentStatus).text}
                    </span>
                  </td>
                  <td className="px-2 py-2 whitespace-nowrap text-sm text-gray-900">
                    {formatDate(payment.createdAt)}
                  </td>
                  <td className="px-2 py-2 whitespace-nowrap text-sm font-medium space-x-2">
                    <button onClick={() => handleViewPayment(payment)} className="text-blue-600 hover:text-blue-900">
                      Xem
                    </button>
                    {getAvailableActions(payment).map((action, idx) => (
                      <button
                        key={idx}
                        onClick={() =>
                          action.type === 'refund'
                            ? openRefundModal(payment)
                            : handleUpdateStatus(payment.id, action.status)
                        }
                        className={action.color}
                      >
                        {action.action}
                      </button>
                    ))}
                  </td>
                </tr>
              ))}
              {paginatedPayments.length < itemsPerPage &&
                Array.from({ length: itemsPerPage - paginatedPayments.length }).map((_, index) => (
                  <tr key={`empty-${index}`} className="h-12">
                    <td className="px-2 py-2 whitespace-nowrap text-sm text-gray-900">&nbsp;</td>
                    <td className="px-2 py-2 whitespace-nowrap text-sm text-gray-900">&nbsp;</td>
                    <td className="px-2 py-2 whitespace-nowrap text-sm text-gray-900">&nbsp;</td>
                    <td className="px-2 py-2 whitespace-nowrap text-sm text-gray-900">&nbsp;</td>
                    <td className="px-2 py-2 whitespace-nowrap text-sm text-gray-900">&nbsp;</td>
                    <td className="px-2 py-2 whitespace-nowrap text-sm text-gray-900">&nbsp;</td>
                    <td className="px-2 py-2 whitespace-nowrap text-sm text-gray-900">&nbsp;</td>
                    <td className="px-2 py-2 whitespace-nowrap text-sm text-gray-900">&nbsp;</td>
                    <td className="px-2 py-2 whitespace-nowrap text-sm text-gray-900">&nbsp;</td>
                  </tr>
                ))}
            </tbody>
          </table>
          </div>
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            totalItems={payments.length}
            itemsPerPage={itemsPerPage}
          />
        </div>
      )}

      {/* Refund Confirmation Modal */}
      {isRefundModalOpen && refundPayment && (
        <div className="fixed inset-0 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-xl font-bold text-gray-800 mb-4">
              {refundPayment.refundStatus === 'REF_FAILED' ? 'Xác nhận thử lại hoàn tiền' : 'Xác nhận hoàn tiền'}
            </h3>
            <p className="text-gray-600 mb-4">
              Bạn có chắc chắn muốn {refundPayment.refundStatus === 'REF_FAILED' ? 'thử lại hoàn tiền' : 'hoàn tiền'}?
            </p>
            <div className="bg-gray-50 rounded-lg p-4 mb-4 space-y-2">
              <p><span className="font-medium">Mã lịch hẹn:</span> {getBookingCode(refundPayment) || 'N/A'}</p>
              <p><span className="font-medium">Bệnh nhân:</span> {refundPayment.booking?.patientName || `${refundPayment.booking?.patient?.firstName} ${refundPayment.booking?.patient?.lastName}`.trim()}</p>
              <p><span className="font-medium">Giao dịch gốc:</span> {refundInitial.toLocaleString('vi-VN')} VNĐ</p>
              <p><span className="font-medium">Giao dịch chênh lệch:</span> {refundDiff.toLocaleString('vi-VN')} VNĐ</p>
              <p className="border-t pt-2 mt-2"><span className="font-medium">Tổng hoàn:</span> <strong className="text-orange-700">{refundTotal.toLocaleString('vi-VN')} VNĐ</strong></p>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={closeRefundModal}
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={confirmRefund}
                disabled={refundLoading}
                className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors disabled:opacity-50"
              >
                {refundLoading ? 'Đang xử lý...' : 'Xác nhận hoàn tiền'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Modal */}
      {isViewModalOpen && viewPayment && (
        <div className="fixed inset-0 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-800">Chi tiết thanh toán</h3>
              <button
                onClick={() => setIsViewModalOpen(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>

            {historyLoading ? (
              <p>Đang tải lịch sử...</p>
            ) : paymentHistory ? (
              <div className="space-y-6">
                <div className="border-b pb-4">
                  <p className="text-sm text-gray-600">Booking: <strong>{paymentHistory.booking?.bookingCode}</strong></p>
                  <p className="text-sm text-gray-600">Bệnh nhân: <strong>{paymentHistory.booking?.patient?.firstName} {paymentHistory.booking?.patient?.lastName}</strong></p>
                </div>

                {paymentHistory.historyItems?.map((item, idx) => (
                  <div key={idx} className="border border-gray-200 rounded-lg p-4">
                    {item.type === 'INITIAL' ? (
                      <>
                        <h4 className="font-semibold text-gray-900 mb-2">Thanh toán ban đầu</h4>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <p className="text-gray-600">Số tiền:</p>
                          <p className="text-gray-900 font-medium">{Number(item.amount).toLocaleString('vi-VN')} VNĐ</p>
                          <p className="text-gray-600">Phương thức:</p>
                          <p className="text-gray-900">{getPaymentMethodText(item.payment?.paymentMethod)}</p>
                          <p className="text-gray-600">Trạng thái:</p>
                          <span className={`px-2 py-0.5 rounded text-xs w-fit ${getPaymentStatusBadge(item.status).color}`}>
                            {getPaymentStatusBadge(item.status).text}
                          </span>
                        </div>
                      </>
                    ) : (
                      <>
                        <h4 className="font-semibold text-gray-900 mb-2">Lần đổi bác sĩ #{item.index}</h4>
                        <p className="text-sm text-gray-700 mb-2">
                          BS {item.oldDoctor} → BS {item.newDoctor}
                        </p>
                        <p className="text-sm text-gray-700 mb-2">
                          Giá: {Number(item.oldPrice).toLocaleString('vi-VN')}đ → {Number(item.newPrice).toLocaleString('vi-VN')}đ
                        </p>
                        <p className="text-sm font-medium text-gray-800 mb-2">
                          {item.priceDiff > 0
                            ? `Chênh lệch: +${Number(item.priceDiff).toLocaleString('vi-VN')}đ`
                            : item.priceDiff < 0
                            ? `Hoàn tiền: ${Number(Math.abs(item.priceDiff)).toLocaleString('vi-VN')}đ`
                            : 'Không chênh lệch'}
                        </p>
                        {item.payment && (
                          <div className="grid grid-cols-2 gap-2 text-sm border-t pt-2 mt-2">
                            <p className="text-gray-600">Số tiền:</p>
                            <p className="text-gray-900 font-medium">{Number(item.amount).toLocaleString('vi-VN')} VNĐ</p>
                            <p className="text-gray-600">Phương thức:</p>
                            <p className="text-gray-900">{getPaymentMethodText(item.payment?.paymentMethod)}</p>
                            <p className="text-gray-600">Trạng thái:</p>
                            <span className={`px-2 py-0.5 rounded text-xs w-fit ${getPaymentStatusBadge(item.status).color}`}>
                              {getPaymentStatusBadge(item.status).text}
                            </span>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                ))}

                <div className="bg-gray-50 rounded-lg p-4 text-sm space-y-1">
                  {(() => {
                    const initial = paymentHistory.historyItems?.find(i => i.type === 'INITIAL')?.payment;
                    const initialPaid = initial?.paymentStatus === 'P_PAID' ? Number(initial.amount) : 0;
                    const diffPaid = paymentHistory.historyItems
                      ?.filter(i => i.type === 'RESHEDULE' && i.payment?.paymentStatus === 'P_PAID' && i.payment?.amount)
                      .reduce((sum, i) => sum + Number(i.payment.amount), 0) || 0;
                    const totalPaid = initialPaid + diffPaid;
                    const totalRefunded = paymentHistory.historyItems
                      ?.filter(i => i.payment?.paymentStatus === 'P_REFUNDED' && i.payment?.amount)
                      .reduce((sum, i) => sum + Number(i.payment.amount), 0) || 0;
                    const net = totalPaid - totalRefunded;
                    return (
                      <>
                        <p className="flex justify-between"><span className="text-gray-600">Thanh toán ban đầu:</span> <strong className="text-green-700">{initialPaid.toLocaleString('vi-VN')} VNĐ</strong></p>
                        <p className="flex justify-between"><span className="text-gray-600">Các khoản chênh lệch đã thanh toán:</span> <strong className="text-green-700">{diffPaid.toLocaleString('vi-VN')} VNĐ</strong></p>
                        <p className="flex justify-between border-t pt-1 mt-1"><span className="text-gray-600">Tổng đã thanh toán:</span> <strong className="text-green-700">{totalPaid.toLocaleString('vi-VN')} VNĐ</strong></p>
                        <p className="flex justify-between"><span className="text-gray-600">Tổng đã hoàn tiền:</span> <strong className="text-orange-700">{totalRefunded.toLocaleString('vi-VN')} VNĐ</strong></p>
                        <p className="flex justify-between border-t pt-1 mt-1"><span className="text-gray-600">Thực thu:</span> <strong className="text-blue-700">{net.toLocaleString('vi-VN')} VNĐ</strong></p>
                      </>
                    );
                  })()}
                </div>
              </div>
            ) : (
              <p>Không thể tải lịch sử</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminPayments;
