import { useState, useEffect } from 'react';
import api from '../../config/api';

function AdminRescheduleRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [processing, setProcessing] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [filter, setFilter] = useState('PENDING');
  const [showApprovedModal, setShowApprovedModal] = useState(false);

  useEffect(() => {
    fetchRequests();
  }, [filter]);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const response = await api.get('/bookings/admin/reschedules', {
        params: { status: filter, requester: 'PATIENT' },
      });
      const data = response.data?.data?.reschedules || [];
      setRequests(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể tải danh sách yêu cầu');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (requestId) => {
    setProcessing(requestId);
    try {
      await api.patch(`/bookings/reschedules/${requestId}/approve`);
      fetchRequests();
      setShowApprovedModal(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Duyệt yêu cầu thất bại');
    } finally {
      setProcessing(null);
    }
  };

  const handleRefund = async (paymentId) => {
    setProcessing(paymentId);
    try {
      await api.patch(`/payments/${paymentId}/refund`);
      fetchRequests();
      alert('Hoàn tiền thành công');
    } catch (err) {
      setError(err.response?.data?.message || 'Hoàn tiền thất bại');
    } finally {
      setProcessing(null);
    }
  };

  const openRejectModal = (request) => {
    setSelectedRequest(request);
    setRejectReason('');
    setShowRejectModal(true);
  };

  const handleReject = async () => {
    if (!selectedRequest) return;
    setProcessing(selectedRequest.id);
    try {
      await api.patch(`/bookings/reschedules/${selectedRequest.id}/reject`, {
        reason: rejectReason,
      });
      setShowRejectModal(false);
      fetchRequests();
    } catch (err) {
      setError(err.response?.data?.message || 'Từ chối yêu cầu thất bại');
    } finally {
      setProcessing(null);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PENDING':
        return <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs">Chờ duyệt</span>;
      case 'ADMIN_APPROVED':
        return <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs">Đã duyệt</span>;
      case 'REJECTED':
        return <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs">Từ chối</span>;
      case 'CANCELLED':
        return <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs">Đã hủy</span>;
      default:
        return <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs">{status}</span>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Quản lý yêu cầu đổi bác sĩ</h1>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2"
          >
            <option value="PENDING">Chờ duyệt</option>
            <option value="ADMIN_APPROVED">Đã duyệt</option>
            <option value="REJECTED">Từ chối</option>
            <option value="">Tất cả</option>
          </select>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <p className="text-gray-500">Đang tải...</p>
          </div>
        ) : requests.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <p className="text-gray-500">Không có yêu cầu nào</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-700">
                  <tr>
                    <th className="px-4 py-3">Mã lịch hẹn</th>
                    <th className="px-4 py-3">Bệnh nhân</th>
                    <th className="px-4 py-3">Bác sĩ cũ</th>
                    <th className="px-4 py-3">Bác sĩ mới</th>
                    <th className="px-4 py-3">Ngày cũ</th>
                    <th className="px-4 py-3">Ngày mới</th>
                    <th className="px-4 py-3">Chênh lệch giá</th>
                    <th className="px-4 py-3">Phương thức</th>
                    <th className="px-4 py-3">Trạng thái</th>
                    <th className="px-4 py-3">Lý do</th>
                    <th className="px-4 py-3">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {requests.map((request) => (
                    <tr key={request.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium">{request.booking?.bookingCode}</td>
                      <td className="px-4 py-3">{request.booking?.patientName}</td>
                      <td className="px-4 py-3">
                        {request.oldDoctor?.firstName} {request.oldDoctor?.lastName}
                      </td>
                      <td className="px-4 py-3">
                        {request.newDoctor?.firstName} {request.newDoctor?.lastName}
                      </td>
                      <td className="px-4 py-3">{formatDate(request.oldDate)}</td>
                      <td className="px-4 py-3">{formatDate(request.newDate)}</td>
                      <td className="px-4 py-3">
                        {Number(request.priceDiff).toLocaleString('vi-VN')} VNĐ
                        {request.priceDiff > 0 && <span className="text-red-600 text-xs block">Thu thêm</span>}
                        {request.priceDiff < 0 && <span className="text-green-600 text-xs block">Hoàn lại</span>}
                      </td>
                      <td className="px-4 py-3">
                        {request.paymentMethod === 'PM_VNPAY' ? 'VNPay' : request.paymentMethod === 'PM_COD' ? 'COD' : request.paymentMethod || '-'}
                      </td>
                      <td className="px-4 py-3">{getStatusBadge(request.status)}</td>
                      <td className="px-4 py-3 max-w-xs truncate" title={request.reason}>
                        {request.reason || '-'}
                      </td>
                      <td className="px-4 py-3">
                        {request.status === 'PENDING' ? (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleApprove(request.id)}
                              disabled={processing === request.id}
                              className="px-3 py-1.5 bg-green-600 text-white rounded text-xs hover:bg-green-700 disabled:opacity-50"
                            >
                              {processing === request.id ? '...' : 'Duyệt'}
                            </button>
                            <button
                              onClick={() => openRejectModal(request)}
                              disabled={processing === request.id}
                              className="px-3 py-1.5 bg-red-600 text-white rounded text-xs hover:bg-red-700 disabled:opacity-50"
                            >
                              Từ chối
                            </button>
                          </div>
                        ) : request.status === 'ADMIN_APPROVED' &&
                          request.payment?.paymentStatus === 'P_REFUND_PENDING' ? (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleRefund(request.payment.id)}
                              disabled={processing === request.payment.id}
                              className="px-3 py-1.5 bg-blue-600 text-white rounded text-xs hover:bg-blue-700 disabled:opacity-50"
                            >
                              {processing === request.payment.id ? '...' : 'Hoàn tiền'}
                            </button>
                          </div>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {showRejectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-6">
            <h3 className="text-lg font-bold mb-4">Từ chối yêu cầu đổi bác sĩ</h3>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 mb-4"
              rows="3"
              placeholder="Lý do từ chối"
            />
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowRejectModal(false)}
                className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Hủy
              </button>
              <button
                onClick={handleReject}
                disabled={processing === selectedRequest?.id}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
              >
                {processing === selectedRequest?.id ? 'Đang xử lý...' : 'Từ chối'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showApprovedModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-6">
            <h3 className="text-lg font-bold mb-4 text-green-700">Thông báo</h3>
            <p className="mb-6 text-sm text-gray-700">
              Bạn đã duyệt yêu cầu đổi bác sĩ.
            </p>
            <div className="flex justify-end">
              <button
                onClick={() => setShowApprovedModal(false)}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminRescheduleRequests;
