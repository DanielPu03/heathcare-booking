import { useEffect, useState } from 'react';
import api from '../../config/api';

function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('PENDING');

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const endpoint = filter === 'PENDING' ? '/reviews/pending/all' : '/reviews/admin/all';
      const response = await api.get(endpoint);
      const data = response.data.data?.reviews || response.data.reviews || [];
      setReviews(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể tải danh sách phản hồi');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [filter]);

  const handleStatusChange = async (id, status) => {
    try {
      await api.patch(`/reviews/${id}`, { status });
      fetchReviews();
    } catch (err) {
      alert(err.response?.data?.message || 'Thao tác thất bại');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn chắc chắn muốn xóa phản hồi này?')) return;
    try {
      await api.delete(`/reviews/${id}`);
      fetchReviews();
    } catch (err) {
      alert(err.response?.data?.message || 'Xóa thất bại');
    }
  };

  const statusLabel = (status) => {
    switch (status) {
      case 'PENDING':
        return { text: 'Chờ duyệt', className: 'bg-yellow-100 text-yellow-700' };
      case 'APPROVED':
        return { text: 'Đã duyệt', className: 'bg-green-100 text-green-700' };
      case 'REJECTED':
        return { text: 'Từ chối', className: 'bg-red-100 text-red-700' };
      default:
        return { text: status, className: 'bg-gray-100 text-gray-700' };
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Quản lý phản hồi của bệnh nhân</h1>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="PENDING">Chờ duyệt</option>
          <option value="ALL">Tất cả</option>
        </select>
      </div>

      {error && <p className="mb-4 text-red-600">{error}</p>}

      {loading ? (
        <p className="text-gray-500">Đang tải...</p>
      ) : reviews.length === 0 ? (
        <p className="text-gray-500">Không có phản hồi nào</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-sm">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-700">Bệnh nhân</th>
                <th className="px-4 py-3 text-left font-medium text-gray-700">Bác sĩ</th>
                <th className="px-4 py-3 text-left font-medium text-gray-700">Nhận xét</th>
                <th className="px-4 py-3 text-left font-medium text-gray-700">Trạng thái</th>
                <th className="px-4 py-3 text-left font-medium text-gray-700">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map((review) => {
                const status = statusLabel(review.status);
                return (
                  <tr key={review.id} className="border-t border-gray-100">
                    <td className="px-4 py-3">{review.reviewPatient?.firstName} {review.reviewPatient?.lastName}</td>
                    <td className="px-4 py-3">{review.reviewDoctor?.firstName} {review.reviewDoctor?.lastName}</td>
                    <td className="px-4 py-3 max-w-xs truncate">{review.comment || '-'}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-1 text-xs font-medium ${status.className}`}>
                        {status.text}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        {review.status !== 'APPROVED' && (
                          <button
                            onClick={() => handleStatusChange(review.id, 'APPROVED')}
                            className="rounded bg-green-600 px-3 py-1 text-white hover:bg-green-700"
                          >
                            Duyệt
                          </button>
                        )}
                        {review.status !== 'REJECTED' && (
                          <button
                            onClick={() => handleStatusChange(review.id, 'REJECTED')}
                            className="rounded bg-yellow-500 px-3 py-1 text-white hover:bg-yellow-600"
                          >
                            Từ chối
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(review.id)}
                          className="rounded bg-red-600 px-3 py-1 text-white hover:bg-red-700"
                        >
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminReviews;
