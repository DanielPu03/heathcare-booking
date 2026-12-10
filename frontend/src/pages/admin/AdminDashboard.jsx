import { useState, useEffect } from 'react';
import api from '../../config/api';
import AdminPageHeader from '../../components/admin/AdminPageHeader';

function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalDoctors: 0,
    totalClinics: 0,
    totalBookings: 0,
    pendingBookings: 0,
    completedBookings: 0,
    totalRevenue: 0,
  });

  const [schedules, setSchedules] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingSchedules, setLoadingSchedules] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [usersResponse, doctorsResponse, clinicsResponse, bookingsResponse, paymentStatsResponse, schedulesResponse] = await Promise.all([
        api.get('/users'),
        api.get('/users/doctors'),
        api.get('/clinics'),
        api.get('/bookings/admin/all'),
        api.get('/payments/admin/statistics'),
        api.get('/schedules'),
      ]);
      
      const usersData = usersResponse.data.data?.users || usersResponse.data.users || usersResponse.data || [];
      const doctorsData = doctorsResponse.data.data?.doctors || doctorsResponse.data.doctors || doctorsResponse.data || [];
      const clinicsData = clinicsResponse.data.data?.clinics || clinicsResponse.data.clinics || clinicsResponse.data || [];
      const bookingsData = bookingsResponse.data.data?.bookings || bookingsResponse.data.bookings || bookingsResponse.data || [];
      const paymentStats = paymentStatsResponse.data.data || paymentStatsResponse.data || {};
      const schedulesData = schedulesResponse.data.data?.schedules || schedulesResponse.data.schedules || schedulesResponse.data || [];
      
      // Count bookings by status
      const pendingBookings = bookingsData.filter(b => b.statusId === 'S1').length;
      const completedBookings = bookingsData.filter(b => b.statusId === 'S3').length;
      
      setStats({
        totalUsers: usersData.length,
        totalDoctors: doctorsData.length,
        totalClinics: clinicsData.length,
        totalBookings: bookingsData.length,
        pendingBookings,
        completedBookings,
        totalRevenue: paymentStats.totalRevenue || 0,
      });
      
      setSchedules(schedulesData);
      setDoctors(doctorsData);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
      setLoadingSchedules(false);
    }
  };

  const getDoctorName = (doctorId) => {
    const doctor = doctors.find((d) => String(d.id) === String(doctorId));
    return doctor ? `BS. ${doctor.firstName} ${doctor.lastName}` : 'Không xác định';
  };

  const getDoctorScheduleStats = () => {
    const stats = {};
    schedules.forEach((schedule) => {
      const doctorId = schedule.doctorId;
      if (!stats[doctorId]) {
        stats[doctorId] = {
          doctorId,
          doctorName: schedule.scheduleDoctor
            ? `BS. ${schedule.scheduleDoctor.firstName} ${schedule.scheduleDoctor.lastName}`
            : getDoctorName(doctorId),
          totalSchedules: 0,
          totalBookings: 0,
          totalMax: 0,
          lockedSchedules: 0,
        };
      }
      stats[doctorId].totalSchedules += 1;
      stats[doctorId].totalBookings += schedule.currentNumber || 0;
      stats[doctorId].totalMax += schedule.maxNumber || 10;
      if (schedule.isLocked) {
        stats[doctorId].lockedSchedules += 1;
      }
    });
    return Object.values(stats).sort((a, b) => b.totalBookings - a.totalBookings);
  };

  return (
    <div className="p-6">
      <AdminPageHeader
        title="Dashboard"
        description="Chào mừng quay trở lại hệ thống quản trị"
      />

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Tổng người dùng</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{loading ? '...' : stats.totalUsers}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Tổng bác sĩ</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{loading ? '...' : stats.totalDoctors}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Tổng phòng khám</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{loading ? '...' : stats.totalClinics}</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Tổng lịch hẹn</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{loading ? '...' : stats.totalBookings}</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Tổng doanh thu</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{loading ? '...' : `${(stats.totalRevenue / 1000000).toFixed(1)}M`}</p>
            </div>
            <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Status */}
      <div className="grid grid-cols-1 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Trạng thái lịch hẹn</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-yellow-400 rounded-full mr-3"></div>
                <span className="text-gray-700">Chờ duyệt</span>
              </div>
              <span className="font-semibold text-gray-900">{loading ? '...' : stats.pendingBookings}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-400 rounded-full mr-3"></div>
                <span className="text-gray-700">Hoàn thành</span>
              </div>
              <span className="font-semibold text-gray-900">{loading ? '...' : stats.completedBookings}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Doctor Schedule Statistics */}
      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Thống kê lịch khám theo bác sĩ</h2>
        {loadingSchedules ? (
          <div className="text-center py-8 text-gray-500">Đang tải...</div>
        ) : getDoctorScheduleStats().length === 0 ? (
          <div className="text-center py-8 text-gray-500">Chưa có lịch khám nào</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bác sĩ</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Số lịch khám</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Đã đặt / Tối đa</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Lịch đã khóa</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tỷ lệ đặt</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {getDoctorScheduleStats().map((stat) => (
                  <tr key={stat.doctorId} className="hover:bg-gray-50">
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{stat.doctorName}</td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{stat.totalSchedules}</td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                      {stat.totalBookings} / {stat.totalMax}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{stat.lockedSchedules}</td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                      {stat.totalMax > 0 ? `${((stat.totalBookings / stat.totalMax) * 100).toFixed(1)}%` : '0%'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
