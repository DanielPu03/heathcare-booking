function SpecialtyTable({ specialties, onView, onEdit, onDelete, onRestore, showDeleted }) {
  const getStatusBadge = (status, deletedAt) => {
    if (deletedAt) {
      return (
        <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded-full">
          Đã xóa
        </span>
      );
    }
    // Specialty không có status field, khi deletedAt = null thì là Đang hoạt động
    return (
      <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-700 rounded-full">
        Đang hoạt động
      </span>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              STT
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Hình ảnh
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Tên chuyên khoa
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Trạng thái
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Thao tác
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {specialties.map((specialty, index) => (
            <tr key={specialty.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap text-gray-500">{index + 1}</td>
              <td className="px-6 py-4 whitespace-nowrap">
                {specialty.image ? (
                  <img
                    src={specialty.image}
                    alt={specialty.name}
                    className="w-16 h-16 object-cover rounded-lg"
                  />
                ) : (
                  <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                    <span className="text-gray-400 text-xs">No img</span>
                  </div>
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="font-medium text-gray-900">{specialty.name}</div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(specialty.status, specialty.deletedAt)}</td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex gap-2">
                  <button
                    onClick={() => onView(specialty)}
                    className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                  >
                    Xem
                  </button>
                  {specialty.deletedAt ? (
                    <button
                      onClick={() => onRestore && onRestore(specialty)}
                      className="px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
                    >
                      Khôi phục
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={() => onEdit(specialty)}
                        className="px-3 py-1 text-sm bg-yellow-600 text-white rounded hover:bg-yellow-700 transition-colors"
                      >
                        Sửa
                      </button>
                      <button
                        onClick={() => onDelete(specialty)}
                        className="px-3 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
                      >
                        Xóa
                      </button>
                    </>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {specialties.length === 0 && (
        <div className="text-center py-12 text-gray-500">Không có chuyên khoa nào</div>
      )}
    </div>
  );
}

export default SpecialtyTable;
