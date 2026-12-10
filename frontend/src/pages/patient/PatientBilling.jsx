import { useState, useEffect } from 'react';
import api from '../../config/api';
import Pagination from '../../components/shared/Pagination';

function PatientBilling() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [paymentStatusAllcodes, setPaymentStatusAllcodes] = useState([]);
  const [paymentMethodAllcodes, setPaymentMethodAllcodes] = useState([]);
  const [timeAllcodes, setTimeAllcodes] = useState([]);
  const [refundStatusAllcodes, setRefundStatusAllcodes] = useState([]);
  const [bookingStatusAllcodes, setBookingStatusAllcodes] = useState([]);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterMethod, setFilterMethod] = useState('');
  const [filterType, setFilterType] = useState('');

  useEffect(() => {
    fetchPayments();
    fetchAllcodes();
  }, []);

  const fetchPayments = async () => {
    try {
      const response = await api.get('/payments/my-payments');
      if (response.data.success) {
        const paymentData = response.data.data.payments || [];
        setPayments(paymentData.map((payment) => {
          const booking = payment.booking;
          let metadata = {};
          try {
            metadata = JSON.parse(payment.metadata || '{}');
          } catch (err) {
            metadata = {};
          }
          return {
            id: payment.id,
            bookingId: payment.bookingId,
            bookingCode: booking?.bookingCode || metadata.bookingCode || '—',
            doctor: booking?.doctor,
            clinic: booking?.clinic,
            date: booking?.date,
            timeType: booking?.timeType,
            payment,
            paidAt: payment.paidAt || payment.createdAt,
            status: booking?.statusId,
            token: booking?.token,
            isRescheduleDiff: metadata.type === 'RESCHEDULE_PRICE_DIFF_PAYMENT',
            isRefund: metadata.type === 'RESCHEDULE_PRICE_DIFF_REFUND' || payment.paymentStatus === 'P_REFUNDED',
          };
        }));
      }
    } catch (err) {
      setError('Không thể tải lịch sử thanh toán');
      console.error('Error fetching payments:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleVNPayPayment = async (paymentId) => {
    try {
      const response = await api.post('/payments/vnpay/create', { paymentId });
      if (response.data.success && response.data.data?.paymentUrl) {
        window.open(response.data.data.paymentUrl, '_blank');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể tạo thanh toán VNPay');
      console.error('Error creating VNPay payment:', err);
    }
  };

  const fetchAllcodes = async () => {
    try {
      const [statusRes, methodRes, timeRes, refundRes, bookingStatusRes] = await Promise.all([
        api.get('/allcodes?type=PAYMENT_STATUS'),
        api.get('/allcodes?type=PAYMENT_METHOD'),
        api.get('/allcodes?type=TIME'),
        api.get('/allcodes?type=REFUND_STATUS'),
        api.get('/allcodes?type=STATUS'),
      ]);
      setPaymentStatusAllcodes(statusRes.data.data?.allcodes || statusRes.data.allcodes || []);
      setPaymentMethodAllcodes(methodRes.data.data?.allcodes || methodRes.data.allcodes || []);
      setTimeAllcodes(timeRes.data.data?.allcodes || timeRes.data.allcodes || []);
      setRefundStatusAllcodes(refundRes.data.data?.allcodes || refundRes.data.allcodes || []);
      setBookingStatusAllcodes(bookingStatusRes.data.data?.allcodes || bookingStatusRes.data.allcodes || []);
    } catch (err) {
      console.error('Error fetching allcodes:', err);
    }
  };

  const getAllcodeLabel = (keyMap, allcodes, fallback = keyMap) => {
    const item = allcodes.find((a) => a.keyMap === keyMap);
    return item ? item.valueVi : fallback;
  };

  const statusColorMap = {
    'P_PENDING': 'bg-yellow-100 text-yellow-800',
    'P_PAID': 'bg-green-100 text-green-800',
    'P_FAILED': 'bg-red-100 text-red-800',
    'P_REFUNDED': 'bg-blue-100 text-blue-800',
    'P_REFUND_PENDING': 'bg-orange-100 text-orange-800',
    'P_CANCELLED': 'bg-gray-100 text-gray-800',
  };

  const getPaymentStatusLabel = (status) => {
    return {
      label: getAllcodeLabel(status, paymentStatusAllcodes, status),
      color: statusColorMap[status] || 'bg-gray-100 text-gray-800',
    };
  };

  const filteredPayments = payments.filter((payment) => {
    if (filterStatus && payment.payment?.paymentStatus !== filterStatus) return false;
    if (filterMethod && payment.payment?.paymentMethod !== filterMethod) return false;
    if (filterType) {
      if (filterType === 'appointment' && (payment.isRescheduleDiff || payment.isRefund)) return false;
      if (filterType === 'reschedule_diff' && !payment.isRescheduleDiff) return false;
      if (filterType === 'refund' && !payment.isRefund) return false;
    }
    return true;
  });

  const indexOfLastPayment = currentPage * itemsPerPage;
  const indexOfFirstPayment = indexOfLastPayment - itemsPerPage;
  const currentPayments = filteredPayments.slice(indexOfFirstPayment, indexOfLastPayment);
  const totalPages = Math.ceil(filteredPayments.length / itemsPerPage);

  const formatDateTime = (date) => {
    if (!date) return '—';
    const d = new Date(date);
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getPaymentMethodLabel = (method) => {
    return getAllcodeLabel(method, paymentMethodAllcodes, method);
  };

  const getTimeLabel = (timeType) => {
    return getAllcodeLabel(timeType, timeAllcodes, timeType);
  };

  const getRefundStatusLabel = (refundStatus) => {
    return getAllcodeLabel(refundStatus, refundStatusAllcodes, refundStatus);
  };

  const getBookingStatusLabel = (status) => {
    return getAllcodeLabel(status, bookingStatusAllcodes, status);
  };

  const formatCurrency = (amount) => {
    if (amount === null || amount === undefined) return 'N/A';
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  const InfoRow = ({ label, value }) => (
    <div className="flex justify-between">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium text-right">{value}</span>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">Đang tải...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Lịch sử thanh toán</h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {payments.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">Chưa có giao dịch</h3>
            <p className="mt-1 text-sm text-gray-500">Lịch sử thanh toán sẽ hiển thị ở đây</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-white rounded-lg shadow p-4 flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <label className="block text-xs font-medium text-gray-500 mb-1">Trạng thái thanh toán</label>
                <select
                  value={filterStatus}
                  onChange={(e) => { setFilterStatus(e.target.value); setCurrentPage(1); }}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                >
                  <option value="">Tất cả trạng thái</option>
                  {paymentStatusAllcodes.map((code) => (
                    <option key={code.keyMap} value={code.keyMap}>
                      {code.valueVi}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex-1">
                <label className="block text-xs font-medium text-gray-500 mb-1">Phương thức thanh toán</label>
                <select
                  value={filterMethod}
                  onChange={(e) => { setFilterMethod(e.target.value); setCurrentPage(1); }}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                >
                  <option value="">Tất cả phương thức</option>
                  {paymentMethodAllcodes.map((code) => (
                    <option key={code.keyMap} value={code.keyMap}>
                      {code.valueVi}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex-1">
                <label className="block text-xs font-medium text-gray-500 mb-1">Loại giao dịch</label>
                <select
                  value={filterType}
                  onChange={(e) => { setFilterType(e.target.value); setCurrentPage(1); }}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                >
                  <option value="">Tất cả loại</option>
                  <option value="appointment">Thanh toán đặt lịch</option>
                  <option value="reschedule_diff">Chênh lệch đổi bác sĩ</option>
                  <option value="refund">Hoàn tiền</option>
                </select>
              </div>
            </div>

            {filteredPayments.length === 0 ? (
              <div className="bg-white rounded-lg shadow p-8 text-center">
                <p className="text-gray-500">Không có giao dịch phù hợp</p>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mã đặt lịch</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bác sĩ</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ngày khám</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phương thức</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Số tiền</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Thời gian thanh toán</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Trạng thái</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {currentPayments.map((payment) => {
                      const paymentStatus = payment.payment
                        ? getPaymentStatusLabel(payment.payment.paymentStatus)
                        : { label: 'N/A', color: 'bg-gray-100 text-gray-800' };
                      return (
                        <tr key={payment.id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {payment.bookingCode}
                            {payment.isRescheduleDiff && (
                              <span className="block text-xs text-orange-600">Thanh toán chênh lệch đổi bác sĩ</span>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {payment.doctor ? `BS. ${payment.doctor?.firstName} ${payment.doctor?.lastName}` : '—'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {payment.date ? new Date(payment.date).toLocaleDateString('vi-VN') : '—'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {payment.payment ? getPaymentMethodLabel(payment.payment.paymentMethod) : 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {payment.payment
                              ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(payment.payment.amount)
                              : 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {formatDateTime(payment.paidAt)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${paymentStatus.color}`}>
                              {paymentStatus.label}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {payment.payment?.paymentStatus === 'P_PENDING' && payment.payment?.paymentMethod === 'PM_VNPAY' && (
                              <button
                                onClick={() => handleVNPayPayment(payment.payment.id)}
                                className="text-green-600 hover:text-green-800 font-medium mr-3"
                              >
                                Thanh toán VNPay
                              </button>
                            )}
                            <button
                              onClick={() => setSelectedPayment(payment)}
                              className="text-blue-600 hover:text-blue-800 font-medium"
                            >
                              Xem chi tiết
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                  totalItems={filteredPayments.length}
                  itemsPerPage={itemsPerPage}
                />

                {selectedPayment && (
                  <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-white bg-opacity-50 backdrop-blur-sm"
                    onClick={() => setSelectedPayment(null)}
                  >
                    <div
                      className="bg-white rounded-lg shadow-lg w-full max-w-lg mx-4 p-6 max-h-[90vh] overflow-y-auto"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg font-bold text-gray-900">Chi tiết thanh toán</h2>
                        <button
                          onClick={() => setSelectedPayment(null)}
                          className="text-2xl text-gray-400 hover:text-gray-600"
                        >
                          ×
                        </button>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-2">Thông tin thanh toán</h3>
                          <div className="bg-gray-50 rounded-lg p-4 space-y-2 text-sm">
                            <InfoRow label="Mã đặt lịch" value={selectedPayment.bookingCode} />
                            <InfoRow label="Phương thức thanh toán" value={selectedPayment.payment ? getPaymentMethodLabel(selectedPayment.payment.paymentMethod) : 'N/A'} />
                            <InfoRow label="Số tiền" value={selectedPayment.payment ? formatCurrency(selectedPayment.payment.amount) : 'N/A'} />
                            <InfoRow
                              label="Trạng thái thanh toán"
                              value={
                                selectedPayment.payment
                                  ? (() => {
                                      const ps = getPaymentStatusLabel(selectedPayment.payment.paymentStatus);
                                      return (
                                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${ps.color}`}>
                                          {ps.label}
                                        </span>
                                      );
                                    })()
                                  : 'N/A'
                              }
                            />
                            <InfoRow label="Thời gian thanh toán" value={formatDateTime(selectedPayment.paidAt)} />
                            <InfoRow
                              label="Mã giao dịch"
                              value={
                                selectedPayment.payment?.paymentMethod === 'PM_VNPAY'
                                  ? (selectedPayment.payment?.transactionCode || '—')
                                  : 'Không áp dụng'
                              }
                            />
                          </div>
                        </div>

                        <div>
                          <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-2">Thông tin lịch khám</h3>
                          <div className="bg-gray-50 rounded-lg p-4 space-y-2 text-sm">
                            <InfoRow label="Bác sĩ" value={`BS. ${selectedPayment.doctor?.firstName || ''} ${selectedPayment.doctor?.lastName || ''}`} />
                            <InfoRow
                              label="Phòng khám"
                              value={
                                selectedPayment.clinic?.name
                                  ? `${selectedPayment.clinic.name}${selectedPayment.clinic.address ? ` - ${selectedPayment.clinic.address}` : ''}`
                                  : '—'
                              }
                            />
                            <InfoRow
                              label="Chuyên khoa"
                              value={
                                selectedPayment.doctor?.specialties?.length
                                  ? selectedPayment.doctor.specialties.map((s) => s.name).join(', ')
                                  : '—'
                              }
                            />
                            <InfoRow label="Ngày khám" value={selectedPayment.date} />
                            <InfoRow label="Giờ khám" value={getTimeLabel(selectedPayment.timeType)} />
                            <InfoRow label="Trạng thái lịch khám" value={getBookingStatusLabel(selectedPayment.status)} />
                          </div>
                        </div>

                        {selectedPayment.payment?.refundStatus && selectedPayment.payment.refundStatus !== 'REF_NONE' && (
                          <div>
                            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-2">Nếu có hoàn tiền</h3>
                            <div className="bg-gray-50 rounded-lg p-4 space-y-2 text-sm">
                              <InfoRow label="Trạng thái hoàn tiền" value={getRefundStatusLabel(selectedPayment.payment.refundStatus)} />
                              <InfoRow label="Số tiền hoàn" value={selectedPayment.payment ? formatCurrency(selectedPayment.payment.amount) : 'N/A'} />
                              <InfoRow label="Thời gian hoàn tiền" value={formatDateTime(selectedPayment.payment.refundAt)} />
                              <InfoRow label="Lý do hoàn tiền" value="—" />
                              {selectedPayment.payment.paymentMethod === 'PM_COD' && selectedPayment.payment.refundStatus === 'REF_PENDING' && (
                                <div className="mt-2 p-2 bg-yellow-100 text-yellow-800 rounded text-sm">
                                  Vui lòng đến phòng khám nhận tiền hoàn
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="mt-6 text-right">
                        <button
                          onClick={() => setSelectedPayment(null)}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                          Đóng
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default PatientBilling;
