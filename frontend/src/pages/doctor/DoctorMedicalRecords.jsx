import { useState, useEffect, useMemo } from 'react';
import api from '../../config/api';
import Pagination from '../../components/shared/Pagination';
import MedicalRecordViewModal from '../../components/MedicalRecordViewModal';

function DoctorMedicalRecords() {
  const [histories, setHistories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeAllcodes, setTimeAllcodes] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [dateFilter, setDateFilter] = useState('');
  const [codeFilter, setCodeFilter] = useState('');
  const itemsPerPage = 10;
  const user = JSON.parse(localStorage.getItem('userInfo')) || {};

  useEffect(() => {
    fetchHistories();
    fetchTimeAllcodes();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [dateFilter, codeFilter]);

  const fetchHistories = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/histories/doctor/${user.id}`);
      const data = response.data.data?.histories || response.data.histories || response.data || [];
      setHistories(data);
    } catch (error) {
      console.error('Error fetching histories:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTimeAllcodes = async () => {
    try {
      const response = await api.get('/allcodes?type=TIME');
      const data = response.data.data?.allcodes || response.data.allcodes || response.data || [];
      setTimeAllcodes(data);
    } catch (error) {
      console.error('Error fetching time allcodes:', error);
    }
  };

  const formatTime = (timeType) => {
    const time = timeAllcodes.find((t) => t.keyMap === timeType);
    return time ? time.valueVi : timeType;
  };

  const handleViewRecord = (record) => {
    setSelectedRecord(record);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedRecord(null);
  };

  const filteredHistories = useMemo(() => {
    let data = [...histories];

    if (dateFilter) {
      data = data.filter((record) => {
        const recordDate = record.booking?.date
          ? new Date(record.booking.date).toISOString().split('T')[0]
          : '';
        return recordDate === dateFilter;
      });
    }

    if (codeFilter.trim()) {
      const term = codeFilter.trim().toLowerCase();
      data = data.filter((record) => {
        const bookingCode = String(record.booking?.bookingCode || '').toLowerCase();
        const token = String(record.booking?.token || '').toLowerCase();
        const stt = String(record.booking?.stt || '').toLowerCase();
        return bookingCode.includes(term) || token.includes(term) || stt.includes(term);
      });
    }

    return data;
  }, [histories, dateFilter, codeFilter]);

  const totalPages = Math.ceil(filteredHistories.length / itemsPerPage);
  const safeCurrentPage = Math.max(1, Math.min(currentPage, totalPages || 1));
  const startIndex = (safeCurrentPage - 1) * itemsPerPage;
  const paginatedHistories = filteredHistories.slice(startIndex, startIndex + itemsPerPage);

  const getAppointmentForModal = (record) => {
    if (!record) return null;
    return {
      ...record.booking,
      doctor: record.historyDoctor,
    };
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64">Đang tải...</div>;
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Quản lý hồ sơ bệnh án</h2>

      {/* Filters */}
      <div className="mb-6 flex gap-4 flex-wrap">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Ngày khám</label>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Mã lịch khám</label>
          <input
            type="text"
            value={codeFilter}
            onChange={(e) => setCodeFilter(e.target.value)}
            placeholder="Nhập mã lịch khám"
            className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {filteredHistories.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
          Chưa có hồ sơ bệnh án nào
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">STT</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mã lịch khám</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bệnh nhân</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ngày khám</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Giờ</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Lý do khám</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ngày tạo HS</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Thao tác</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {paginatedHistories.map((record, index) => (
                  <tr key={record.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{startIndex + index + 1}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {record.booking?.bookingCode || record.booking?.token || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {record.patient?.firstName} {record.patient?.lastName}
                      </div>
                      <div className="text-sm text-gray-500">{record.patient?.phoneNumber}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {record.booking?.date ? new Date(record.booking.date).toLocaleDateString('vi-VN') : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatTime(record.booking?.timeType)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 max-w-xs truncate">
                      {record.booking?.reason || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(record.createdAt).toLocaleDateString('vi-VN')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => handleViewRecord(record)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                      >
                        Xem
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <Pagination
              currentPage={safeCurrentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          )}
        </div>
      )}
      {showModal && selectedRecord && (
        <MedicalRecordViewModal
          record={selectedRecord}
          appointment={getAppointmentForModal(selectedRecord)}
          formatTime={formatTime}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
}

export default DoctorMedicalRecords;
