import { useState, useEffect } from 'react';
import api from '../../config/api';

function ClinicViewModal({ isOpen, onClose, clinic }) {
  const [schedules, setSchedules] = useState([]);

  useEffect(() => {
    if (isOpen && clinic?.id) {
      fetchSchedules(clinic.id);
    }
  }, [isOpen, clinic]);

  const fetchSchedules = async (clinicId) => {
    try {
      const response = await api.get(`/clinic-schedules/clinic/${clinicId}`);
      const schedulesData = response.data.data?.schedules || response.data.schedules || [];
      setSchedules(schedulesData);
    } catch (error) {
      console.error('Error fetching schedules:', error);
    }
  };

  if (!isOpen || !clinic) return null;

  console.log('ClinicViewModal clinic:', clinic);
  console.log('Clinic markdowns:', clinic.markdowns);

  const getStatusBadge = (deletedAt) => {
    if (deletedAt) {
      return (
        <span className="px-3 py-1 text-sm font-medium bg-red-100 text-red-700 rounded-full">
          Tạm đóng
        </span>
      );
    }
    return (
      <span className="px-3 py-1 text-sm font-medium bg-green-100 text-green-700 rounded-full">
        Đang hoạt động
      </span>
    );
  };

  const hasMarkdowns = clinic.markdowns && Array.isArray(clinic.markdowns) && clinic.markdowns.length > 0;
  const markdown = hasMarkdowns ? clinic.markdowns[0] : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold text-gray-900">Chi tiết phòng khám</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-4">
          {/* Hình ảnh */}
          <div className="flex justify-center">
            {clinic.image ? (
              <img
                src={clinic.image}
                alt={clinic.name}
                className="w-48 h-48 object-cover rounded-lg"
              />
            ) : (
              <div className="w-48 h-48 bg-gray-200 rounded-lg flex items-center justify-center">
                <span className="text-gray-400">Không có hình ảnh</span>
              </div>
            )}
          </div>

          {/* Tên phòng khám */}
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Tên phòng khám</label>
            <p className="text-lg font-semibold text-gray-900">{clinic.name}</p>
          </div>

          {/* Trạng thái */}
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Trạng thái</label>
            <div>{getStatusBadge(clinic.deletedAt)}</div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Địa chỉ */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-500 mb-1">Địa chỉ</label>
              <p className="text-gray-900">{clinic.address}</p>
            </div>

            {/* Ngày tạo */}
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Ngày tạo</label>
              <p className="text-gray-900">{clinic.createdAt}</p>
            </div>
          </div>

          {/* Mô tả */}
          {clinic.description && (
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Mô tả</label>
              <p className="text-gray-900">{clinic.description}</p>
            </div>
          )}

          {/* Giới thiệu phòng khám */}
          {markdown ? (
            <div className="border-t pt-4 mt-4">
              <h4 className="text-base font-semibold text-gray-900 mb-3">Giới thiệu phòng khám</h4>
              {markdown.description && (
                <div className="mb-3">
                  <label className="block text-sm font-medium text-gray-500 mb-1">Mô tả ngắn</label>
                  <p className="text-gray-900">{markdown.description}</p>
                </div>
              )}
              {markdown.contentHTML && (
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Nội dung giới thiệu</label>
                  <div
                    className="text-gray-900 prose prose-sm max-w-none"
                    dangerouslySetInnerHTML={{ __html: markdown.contentHTML }}
                  />
                </div>
              )}
            </div>
          ) : (
            <div className="border-t pt-4 mt-4">
              <h4 className="text-base font-semibold text-gray-900 mb-3">Giới thiệu phòng khám</h4>
              <p className="text-gray-500 text-sm">Chưa có thông tin giới thiệu</p>
            </div>
          )}

          {/* Giờ hoạt động */}
          {schedules.length > 0 && (
            <div className="border-t pt-4 mt-4">
              <h4 className="text-base font-semibold text-gray-900 mb-3">Giờ hoạt động</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {schedules
                  .sort((a, b) => {
                    // Sort: Monday(1) -> Saturday(6) -> Sunday(0)
                    const getSortValue = (day) => day === 0 ? 7 : day;
                    return getSortValue(a.dayOfWeek) - getSortValue(b.dayOfWeek);
                  })
                  .map((schedule) => {
                    const dayNames = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'];
                    const dayName = dayNames[schedule.dayOfWeek === 0 ? 6 : schedule.dayOfWeek - 1] || `Ngày ${schedule.dayOfWeek}`;
                    
                    const formatTime = (time) => {
                      if (!time) return '--:--';
                      return time.substring(0, 5);
                    };
                    
                    return (
                      <div key={schedule.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <span className="font-medium text-gray-700">{dayName}</span>
                        {schedule.isClosed ? (
                          <span className="text-red-500 font-medium">Đóng cửa</span>
                        ) : (
                          <span className="text-gray-600">
                            {formatTime(schedule.openTime)} - {formatTime(schedule.closeTime)}
                          </span>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end mt-6 pt-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}

export default ClinicViewModal;
