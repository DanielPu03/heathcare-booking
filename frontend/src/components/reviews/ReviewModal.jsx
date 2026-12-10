import { useState } from 'react';
import api from '../../config/api';

function ReviewModal({ booking, existingReview, onClose, onSuccess }) {
  const [comment, setComment] = useState(existingReview?.comment || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isEditing = !!existingReview;

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError('');

    try {
      const payload = {
        doctorId: booking.doctorId || booking.doctor?.id,
        bookingId: booking.id,
        comment,
      };

      if (isEditing) {
        await api.patch(`/reviews/${existingReview.id}`, payload);
      } else {
        await api.post('/reviews', payload);
      }

      onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại');
    } finally {
      setLoading(false);
    }
  };

  const doctorName = `BS. ${booking.doctor?.firstName || ''} ${booking.doctor?.lastName || ''}`.trim();
  const clinicName = booking.clinic?.name || '';
  const date = new Date(booking.date).toLocaleDateString('vi-VN');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/70 backdrop-blur-sm p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg p-6 relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-2xl"
          disabled={loading}
        >
          ✕
        </button>

        <h3 className="text-xl font-bold text-gray-900 mb-4 text-center">
          Phản hồi sau khám
        </h3>

        <div className="bg-gray-50 rounded-lg p-4 mb-6 text-sm space-y-1">
          <p>
            <span className="text-gray-600">Bác sĩ:</span>{' '}
            <span className="font-medium text-gray-900">{doctorName}</span>
          </p>
          {clinicName && (
            <p>
              <span className="text-gray-600">Phòng khám:</span>{' '}
              <span className="font-medium text-gray-900">{clinicName}</span>
            </p>
          )}
          <p>
            <span className="text-gray-600">Ngày khám:</span>{' '}
            <span className="font-medium text-gray-900">{date}</span>
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 text-center">
              Bạn cảm thấy thế nào về buổi khám?
            </label>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nhận xét thêm:
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value.slice(0, 200))}
              rows="4"
              maxLength={200}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Chia sẻ trải nghiệm của bạn..."
            />
            <p className="text-xs text-gray-500 mt-1 text-right">{comment.length}/200</p>
          </div>

          <div className="flex justify-center pt-2">
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Đang gửi...' : 'Gửi phản hồi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ReviewModal;