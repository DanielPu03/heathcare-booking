import { useState, useEffect } from 'react';
import api from '../../config/api';

function DoctorOverview() {
  const [stats, setStats] = useState({
    totalPatients: 0,
    todayAppointments: 0,
    pendingAppointments: 0,
    confirmedAppointments: 0,
    completedAppointments: 0,
    cancelledAppointments: 0,
  });
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [todayAppointments, setTodayAppointments] = useState([]);
  const [statusAllcodes, setStatusAllcodes] = useState([]);
  const [timeAllcodes, setTimeAllcodes] = useState([]);
  const [loading, setLoading] = useState(true);

  const user = JSON.parse(localStorage.getItem('userInfo')) || {};

  useEffect(() => {
    fetchOverviewData();
    fetchStatusAllcodes();
    fetchTimeAllcodes();
  }, []);

  const fetchOverviewData = async () => {
    try {
      setLoading(true);
      const response = await api.get('/bookings/doctor-bookings');
      const bookings = response.data.data?.bookings || response.data.bookings || response.data || [];

      const todayString = new Date().toISOString().split('T')[0];
      const today = bookings.filter(b => b.date === todayString);

      const sorted = [...bookings].sort((a, b) => {
        if (b.date !== a.date) return b.date.localeCompare(a.date);
        return b.timeType.localeCompare(a.timeType);
      });

      setStats({
        totalPatients: new Set(bookings.map(b => b.patientId)).size,
        todayAppointments: today.length,
        pendingAppointments: bookings.filter(b => b.statusId === 'S1').length,
        confirmedAppointments: bookings.filter(b => b.statusId === 'S2').length,
        completedAppointments: bookings.filter(b => b.statusId === 'S3').length,
        cancelledAppointments: bookings.filter(b => ['S4', 'S6', 'S7'].includes(b.statusId)).length,
      });

      setTodayAppointments(today.slice(0, 5));
      setRecentAppointments(sorted.slice(0, 5));
    } catch (error) {
      console.error('Error fetching overview data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStatusAllcodes = async () => {
    try {
      const response = await api.get('/allcodes?type=STATUS');
      const data = response.data.data?.allcodes || response.data.allcodes || response.data || [];
      setStatusAllcodes(data.filter(s => s.keyMap && s.keyMap.startsWith('S')));
    } catch (error) {
      console.error('Error fetching status allcodes:', error);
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

  const getStatusBadge = (statusId) => {
    const statusData = statusAllcodes.find(s => s.keyMap === statusId);
    const label = statusData ? statusData.valueVi : statusId;

    const colorMap = {
      S1: 'bg-yellow-100 text-yellow-700',
      S2: 'bg-blue-100 text-blue-700',
      S3: 'bg-green-100 text-green-700',
      S4: 'bg-red-100 text-red-700',
      S6: 'bg-red-200 text-red-800',
      S7: 'bg-orange-100 text-orange-700',
    };

    return <span className={`px-2 py-1 text-xs font-medium ${colorMap[statusId] || 'bg-gray-100 text-gray-700'} rounded-full`}>{label}</span>;
  };

  const formatTime = (timeType) => {
    const timeCode = timeAllcodes.find(t => t.keyMap === timeType);
    return timeCode?.valueVi || timeType;
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64">Đang tải...</div>;
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Tổng quan</h2>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Tổng bệnh nhân</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">{stats.totalPatients}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Lịch khám hôm nay</p>
              <p className="text-3xl font-bold text-blue-600 mt-2">{stats.todayAppointments}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Chờ xác nhận</p>
              <p className="text-3xl font-bold text-yellow-600 mt-2">{stats.pendingAppointments}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Đã xác nhận</p>
              <p className="text-3xl font-bold text-blue-600 mt-2">{stats.confirmedAppointments}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Hoàn thành</p>
              <p className="text-3xl font-bold text-green-600 mt-2">{stats.completedAppointments}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Đã hủy</p>
              <p className="text-3xl font-bold text-red-600 mt-2">{stats.cancelledAppointments}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Appointments */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">Lịch hẹn gần đây</h3>
        </div>
        <div className="p-6">
          {recentAppointments.length === 0 ? (
            <p className="text-gray-500 text-center py-8">Không có lịch hẹn nào</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bệnh nhân</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ngày khám</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Giờ</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {recentAppointments.map((appointment) => (
                    <tr key={appointment.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {appointment.patient?.firstName} {appointment.patient?.lastName}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(appointment.date).toLocaleDateString('vi-VN')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatTime(appointment.timeType)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(appointment.statusId)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default DoctorOverview;
