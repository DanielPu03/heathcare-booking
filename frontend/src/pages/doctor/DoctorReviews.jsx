import { useEffect, useState } from 'react';
import api from '../../config/api';

function DoctorReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const user = JSON.parse(localStorage.getItem('userInfo')) || {};

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/reviews/doctor/${user.id}`);
        const data = response.data.data?.reviews || response.data.reviews || [];
        setReviews(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Không thể tải phản hồi');
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();
  }, [user.id]);

  if (loading) return <p className="text-gray-500">Đang tải...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Phản hồi từ bệnh nhân</h2>

      {reviews.length === 0 ? (
        <p className="text-gray-500">Chưa có phản hồi nào.</p>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div key={review.id} className="bg-white rounded-lg shadow p-4 border border-gray-100">
              <div className="flex items-center gap-2 mb-2">
                <span className="font-medium text-gray-900">
                  {review.reviewPatient?.firstName} {review.reviewPatient?.lastName}
                </span>
                <span className="text-sm text-gray-500">
                  - Đã khám ngày {new Date(review.reviewBooking?.date || review.createdAt).toLocaleDateString('vi-VN')}
                </span>
              </div>
              <p className="text-gray-700 text-sm">{review.comment || 'Không có nhận xét'}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default DoctorReviews;