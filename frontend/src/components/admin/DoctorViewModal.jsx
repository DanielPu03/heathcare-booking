function DoctorViewModal({ isOpen, onClose, doctor, prices = [] }) {
  if (!isOpen || !doctor) return null;

  const getPriceValue = (priceId) => {
    if (!priceId) return '-';
    const price = prices.find(p => p.keyMap === priceId);
    return price ? price.valueVi : priceId;
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'ACTIVE':
        return (
          <span className="px-3 py-1 text-sm font-medium bg-green-100 text-green-700 rounded-full">
            Đang làm việc
          </span>
        );
      case 'ON_LEAVE':
        return (
          <span className="px-3 py-1 text-sm font-medium bg-yellow-100 text-yellow-700 rounded-full">
            Tạm nghỉ
          </span>
        );
      case 'BANNED':
        return (
          <span className="px-3 py-1 text-sm font-medium bg-red-100 text-red-700 rounded-full">
            Đã khóa
          </span>
        );
      default:
        return <span className="px-3 py-1 text-sm font-medium bg-gray-100 text-gray-700 rounded-full">-</span>;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold text-gray-900">Chi tiết bác sĩ</h3>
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
            {doctor.image ? (
              <img
                src={doctor.image}
                alt={`${doctor.firstName} ${doctor.lastName}`}
                className="w-48 h-48 object-cover rounded-lg"
              />
            ) : (
              <div className="w-48 h-48 bg-gray-200 rounded-lg flex items-center justify-center">
                <span className="text-gray-400">Không có hình ảnh</span>
              </div>
            )}
          </div>

          {/* Tên bác sĩ */}
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Họ tên</label>
            <p className="text-lg font-semibold text-gray-900">
              {doctor.firstName} {doctor.lastName}
            </p>
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Email</label>
            <p className="text-gray-900">{doctor.email}</p>
          </div>

          {/* Số điện thoại */}
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Số điện thoại</label>
            <p className="text-gray-900">{doctor.phoneNumber || doctor.phonenumber || '-'}</p>
          </div>

          {/* Giới tính */}
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Giới tính</label>
            <p className="text-gray-900">{doctor.gender === 'M' ? 'Nam' : doctor.gender === 'F' ? 'Nữ' : '-'}</p>
          </div>

          {/* Địa chỉ */}
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Địa chỉ</label>
            <p className="text-gray-900">{doctor.address || '-'}</p>
          </div>

          {/* Chuyên khoa */}
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Chuyên khoa</label>
            <p className="text-gray-900">{doctor.specialties?.[0]?.name || '-'}</p>
          </div>

          {/* Phòng khám */}
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Phòng khám</label>
            <p className="text-gray-900">{doctor.clinics?.[0]?.name || '-'}</p>
          </div>

          {/* Số phòng */}
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Số phòng</label>
            <p className="text-gray-900">
              {doctor.doctorRelations?.find(
                (r) => Number(r.clinicId) === Number(doctor.clinics?.[0]?.id)
              )?.roomNumber || '-'}
            </p>
          </div>

          {/* Giá khám */}
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Giá khám</label>
            <p className="text-gray-900">{getPriceValue(doctor.doctorInfor?.priceId)}</p>
          </div>

          {/* Địa chỉ phòng khám */}
          {doctor.doctorInfor?.addressClinic && (
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Địa chỉ phòng khám</label>
              <p className="text-gray-900">{doctor.doctorInfor.addressClinic}</p>
            </div>
          )}

          {/* Ghi chú */}
          {(doctor.doctorInfor?.notes || doctor.doctorInfor?.note) && (
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Ghi chú</label>
              <p className="text-gray-900">{doctor.doctorInfor.notes || doctor.doctorInfor.note}</p>
            </div>
          )}

          {/* Giới thiệu bác sĩ */}
          {doctor.markdowns && doctor.markdowns.length > 0 && (
            <div className="border-t pt-4 mt-4">
              <h4 className="text-base font-semibold text-gray-900 mb-3">Giới thiệu bác sĩ</h4>
              {doctor.markdowns[0].description && (
                <div className="mb-3">
                  <label className="block text-sm font-medium text-gray-500 mb-1">Mô tả ngắn</label>
                  <p className="text-gray-900">{doctor.markdowns[0].description}</p>
                </div>
              )}
              {doctor.markdowns[0].contentHTML && (
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Nội dung giới thiệu</label>
                  <div
                    className="text-gray-900 max-w-none"
                    dangerouslySetInnerHTML={{ __html: doctor.markdowns[0].contentHTML }}
                  />
                </div>
              )}
            </div>
          )}

          {/* Trạng thái */}
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Trạng thái</label>
            <div>{getStatusBadge(doctor.status)}</div>
          </div>

          {/* Ngày đăng ký */}
          {doctor.createdAt && (
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Ngày đăng ký</label>
              <p className="text-gray-900">{new Date(doctor.createdAt).toLocaleDateString('vi-VN')}</p>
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

export default DoctorViewModal;
