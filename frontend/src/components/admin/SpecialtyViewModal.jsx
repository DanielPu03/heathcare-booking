function SpecialtyViewModal({ isOpen, onClose, specialty }) {
  if (!isOpen || !specialty) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold text-gray-900">Chi tiết chuyên khoa</h3>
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
            {specialty.image ? (
              <img
                src={specialty.image}
                alt={specialty.name}
                className="w-48 h-48 object-cover rounded-lg"
              />
            ) : (
              <div className="w-48 h-48 bg-gray-200 rounded-lg flex items-center justify-center">
                <span className="text-gray-400">Không có hình ảnh</span>
              </div>
            )}
          </div>

          {/* Tên chuyên khoa */}
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Tên chuyên khoa</label>
            <p className="text-lg font-semibold text-gray-900">{specialty.name}</p>
          </div>

          {/* Mô tả */}
          {specialty.description && (
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Mô tả</label>
              <p className="text-gray-900">{specialty.description}</p>
            </div>
          )}

          {/* Giới thiệu chuyên khoa */}
          {specialty.markdowns && specialty.markdowns.length > 0 && (
            <div className="border-t pt-4 mt-4">
              <h4 className="text-base font-semibold text-gray-900 mb-3">Giới thiệu chuyên khoa</h4>
              {specialty.markdowns[0].description && (
                <div className="mb-3">
                  <label className="block text-sm font-medium text-gray-500 mb-1">Mô tả ngắn</label>
                  <p className="text-gray-900">{specialty.markdowns[0].description}</p>
                </div>
              )}
              {specialty.markdowns[0].contentHTML && (
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Nội dung giới thiệu</label>
                  <div
                    className="text-gray-900 prose prose-sm max-w-none"
                    dangerouslySetInnerHTML={{ __html: specialty.markdowns[0].contentHTML }}
                  />
                </div>
              )}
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

export default SpecialtyViewModal;
