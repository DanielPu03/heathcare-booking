import { useState, useEffect } from 'react';

function DoctorTable({ doctors, onView, onEdit, onDelete, onApprove, onReject, onToggleLock, onSetOnLeave }) {
  const [openDropdownId, setOpenDropdownId] = useState(null);
  const [dropdownPosition, setDropdownPosition] = useState({});

  const getStatusBadge = (status) => {
    switch (status) {
      case 'ACTIVE':
        return (
          <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-700 rounded-full">
            Đang làm việc
          </span>
        );
      case 'ON_LEAVE':
        return (
          <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-700 rounded-full">
            Tạm nghỉ
          </span>
        );
      case 'BANNED':
        return (
          <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-700 rounded-full">
            Đã khóa
          </span>
        );
      default:
        return <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded-full">-</span>;
    }
  };

  const toggleDropdown = (id, event) => {
    if (openDropdownId === id) {
      setOpenDropdownId(null);
      setDropdownPosition({});
    } else {
      setOpenDropdownId(id);
      const button = event.currentTarget;
      const buttonRect = button.getBoundingClientRect();
      const spaceBelow = window.innerHeight - buttonRect.bottom;
      const spaceAbove = buttonRect.top;
      const dropdownHeight = 200;
      const shouldShowAbove = spaceBelow < dropdownHeight && spaceAbove > dropdownHeight;
      
      setDropdownPosition({
        shouldShowAbove,
        top: shouldShowAbove ? buttonRect.top - dropdownHeight : buttonRect.bottom,
        left: buttonRect.right - 192,
      });
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (openDropdownId && !event.target.closest('.dropdown-menu') && !event.target.closest('.dropdown-button')) {
        setOpenDropdownId(null);
        setDropdownPosition({});
      }
    };

    if (openDropdownId) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [openDropdownId]);

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              STT
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Avatar
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Họ tên bác sĩ
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Chuyên khoa
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Phòng khám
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
          {doctors.map((doctor, index) => (
            <tr key={doctor.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap text-gray-500">{index + 1}</td>
              <td className="px-6 py-4 whitespace-nowrap">
                {doctor.image ? (
                  <img
                    src={doctor.image}
                    alt={doctor.firstName}
                    className="w-16 h-16 object-cover rounded-lg"
                  />
                ) : (
                  <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                    <span className="text-gray-400 text-xs">No img</span>
                  </div>
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="font-medium text-gray-900">
                  {doctor.firstName} {doctor.lastName}
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-gray-500">{doctor.specialties?.[0]?.name || '-'}</td>
              <td className="px-6 py-4 whitespace-nowrap text-gray-500">{doctor.clinics?.[0]?.name || '-'}</td>
              <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(doctor.status)}</td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="relative inline-block">
                  <button
                    onClick={(e) => toggleDropdown(doctor.id, e)}
                    className="dropdown-button px-3 py-1 text-sm bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors flex items-center gap-1"
                  >
                    Thao tác
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  {openDropdownId === doctor.id && (
                    <div 
                      className="dropdown-menu fixed w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50 flex flex-col"
                      style={{
                        top: `${dropdownPosition.top}px`,
                        left: `${dropdownPosition.left}px`,
                      }}
                    >
                      <button
                        onClick={() => {
                          onToggleLock && onToggleLock(doctor);
                          setOpenDropdownId(null);
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-orange-600 hover:bg-gray-100 transition-colors"
                      >
                        {doctor.status === 'BANNED' ? 'Mở khóa' : 'Khóa'}
                      </button>
                      <button
                        onClick={() => {
                          onSetOnLeave && onSetOnLeave(doctor);
                          setOpenDropdownId(null);
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-yellow-600 hover:bg-gray-100 transition-colors"
                      >
                        {doctor.status === 'ON_LEAVE' ? 'Kích hoạt' : 'Tạm nghỉ'}
                      </button>
                      <button
                        onClick={() => {
                          onView(doctor);
                          setOpenDropdownId(null);
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-blue-600 hover:bg-gray-100 transition-colors"
                      >
                        Xem
                      </button>
                                            <button
                        onClick={() => {
                          onEdit(doctor);
                          setOpenDropdownId(null);
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-yellow-600 hover:bg-gray-100 transition-colors"
                      >
                        Sửa
                      </button>
                      <button
                        onClick={() => {
                          onDelete && onDelete(doctor);
                          setOpenDropdownId(null);
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 transition-colors"
                      >
                        Xóa
                      </button>
                    </div>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {doctors.length === 0 && (
        <div className="text-center py-12 text-gray-500">Không có bác sĩ nào</div>
      )}
    </div>
  );
}

export default DoctorTable;
