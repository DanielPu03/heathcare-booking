import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import api from '../../config/api';
import Pagination from '../../components/shared/Pagination';
import { getStatusStyle, getPaymentStatusStyle, TIME_SLOTS } from '../../config/constants';

function ReceptionistBookings() {
  const { selectedClinicId } = useOutletContext();
  const [bookings, setBookings] = useState([]);
  const [statusLabels, setStatusLabels] = useState({});
  const [paymentLabels, setPaymentLabels] = useState({});
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);
  const [actionLoading, setActionLoading] = useState({});

  const fetchAllcodes = async (type, setter) => {
    try {
      const response = await api.get(`/allcodes?type=${type}`);
      const data = response.data.data?.allcodes || response.data.allcodes || [];
      const map = {};
      data.forEach((item) => {
        map[item.keyMap] = item.valueVi;
      });
      setter(map);
    } catch (error) {
      console.error(`Error fetching ${type} allcodes:`, error);
    }
  };

  useEffect(() => {
    fetchAllcodes('STATUS', setStatusLabels);
    fetchAllcodes('PAYMENT_STATUS', setPaymentLabels);
  }, []);

  useEffect(() => {
    if (!selectedClinicId) return;
    const fetchBookings = async () => {
      try {
        setLoading(true);
        const offset = (page - 1) * limit;
        const response = await api.get(
          `/reception/bookings?clinicId=${selectedClinicId}&date=${date}&q=${encodeURIComponent(q)}&limit=${limit}&offset=${offset}`
        );
        setBookings(response.data.data?.bookings || []);
        setTotal(response.data.data?.count || 0);
      } catch (error) {
        console.error('Error fetching bookings:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [selectedClinicId, date, q, page, limit]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
  };

  const totalPages = Math.ceil(total / limit);

  const setLoadingFor = (id, loading) => {
    setActionLoading((prev) => ({ ...prev, [id]: loading }));
  };

  const handleConfirmCashPayment = async (booking) => {
    setLoadingFor(booking.id, 'confirm');
    try {
      await api.post(`/reception/bookings/${booking.id}/confirm-cash-payment`);
      fetchBookings();
    } catch (error) {
      alert(error.response?.data?.message || 'Không thể xác nhận thu tiền');
    } finally {
      setLoadingFor(booking.id, null);
    }
  };

  const handleRequestRefund = async (booking) => {
    const reason = window.prompt('Nhập lý do đề xuất hoàn tiền:');
    if (!reason) return;
    setLoadingFor(booking.id, 'requestRefund');
    try {
      await api.post(`/reception/bookings/${booking.id}/request-refund`, { reason });
      fetchBookings();
    } catch (error) {
      alert(error.response?.data?.message || 'Không thể gửi yêu cầu hoàn tiền');
    } finally {
      setLoadingFor(booking.id, null);
    }
  };

  const handleConfirmCashRefund = async (booking) => {
    setLoadingFor(booking.id, 'confirmRefund');
    try {
      await api.post(`/reception/bookings/${booking.id}/confirm-cash-refund`);
      fetchBookings();
    } catch (error) {
      alert(error.response?.data?.message || 'Không thể xác nhận hoàn tiền');
    } finally {
      setLoadingFor(booking.id, null);
    }
  };

  const getActionButtons = (booking) => {
    const payment = booking.payment;
    const status = booking.statusId;
    const buttons = [];

    if (payment?.paymentMethod === 'PM_COD' && payment?.paymentStatus === 'P_PENDING' && status !== 'S4' && status !== 'S6') {
      buttons.push(
        <button
          key="confirm"
          onClick={() => handleConfirmCashPayment(booking)}
          disabled={actionLoading[booking.id] === 'confirm'}
          className="px-2 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
        >
          {actionLoading[booking.id] === 'confirm' ? '...' : 'Xác nhận thu tiền'}
        </button>
      );
    }

    if (payment?.paymentStatus === 'P_PAID' && ['S4', 'S6', 'S8', 'S9'].includes(status)) {
      buttons.push(
        <button
          key="requestRefund"
          onClick={() => handleRequestRefund(booking)}
          disabled={actionLoading[booking.id] === 'requestRefund'}
          className="px-2 py-1 text-xs bg-orange-600 text-white rounded hover:bg-orange-700 disabled:opacity-50"
        >
          {actionLoading[booking.id] === 'requestRefund' ? '...' : 'Đề xuất hoàn tiền'}
        </button>
      );
    }

    if (payment?.paymentMethod === 'PM_COD' && payment?.paymentStatus === 'P_REFUND_PENDING' && payment?.refundStatus === 'REF_APPROVED') {
      buttons.push(
        <button
          key="confirmRefund"
          onClick={() => handleConfirmCashRefund(booking)}
          disabled={actionLoading[booking.id] === 'confirmRefund'}
          className="px-2 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {actionLoading[booking.id] === 'confirmRefund' ? '...' : 'Xác nhận đã hoàn tiền'}
        </button>
      );
    }

    return buttons;
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-4">Lịch khám</h2>

      <form onSubmit={handleSearch} className="flex flex-wrap gap-3 mb-6">
        <input
          type="date"
          value={date}
          onChange={(e) => {
            setDate(e.target.value);
            setPage(1);
          }}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
        />
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Mã booking, tên hoặc SĐT"
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm flex-1 min-w-[240px]"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
        >
          Tìm kiếm
        </button>
      </form>

      {loading ? (
        <p className="text-gray-500">Đang tải...</p>
      ) : bookings.length === 0 ? (
        <p className="text-gray-500">Không có lịch khám.</p>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-700">Mã</th>
                <th className="px-4 py-3 text-left font-medium text-gray-700">Bệnh nhân</th>
                <th className="px-4 py-3 text-left font-medium text-gray-700">Bác sĩ</th>
                <th className="px-4 py-3 text-left font-medium text-gray-700">Ngày</th>
                <th className="px-4 py-3 text-left font-medium text-gray-700">Giờ</th>
                <th className="px-4 py-3 text-left font-medium text-gray-700">Trạng thái</th>
                <th className="px-4 py-3 text-left font-medium text-gray-700">Thanh toán</th>
                <th className="px-4 py-3 text-left font-medium text-gray-700">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id} className="border-t border-gray-100">
                  <td className="px-4 py-3 font-medium">{booking.bookingCode || booking.token}</td>
                  <td className="px-4 py-3">
                    {booking.patientName || `${booking.patient?.firstName} ${booking.patient?.lastName}`}
                    <p className="text-xs text-gray-500">{booking.patientPhone}</p>
                  </td>
                  <td className="px-4 py-3">
                    {booking.doctor?.firstName} {booking.doctor?.lastName}
                  </td>
                  <td className="px-4 py-3">{new Date(booking.date).toLocaleDateString('vi-VN')}</td>
                  <td className="px-4 py-3">{TIME_SLOTS[booking.timeType] || booking.timeType}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-1 text-xs font-medium ${getStatusStyle(booking.statusId)}`}>
                      {statusLabels[booking.statusId] || booking.statusId}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-1 text-xs font-medium ${getPaymentStatusStyle(booking.payment?.paymentStatus)}`}>
                      {paymentLabels[booking.payment?.paymentStatus] || booking.payment?.paymentStatus || '-'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-1">
                      {getActionButtons(booking)}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            totalItems={total}
            itemsPerPage={limit}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}

export default ReceptionistBookings;