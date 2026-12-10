import { useState, useEffect } from 'react';
import api from '../../config/api';
import AdminPageHeader from '../../components/admin/AdminPageHeader';

const bookingStatusLabels = {
  S1: 'Chờ xác nhận',
  S2: 'Đã xác nhận',
  S3: 'Hoàn thành',
  S4: 'Đã hủy',
  S6: 'Admin hủy',
  S7: 'Chờ hoàn tiền',
};

const paymentMethodLabels = {
  PM_COD: 'Tiền mặt',
  PM_VNPAY: 'VNPay',
};

function AdminReports() {
  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState({
    totalUsers: 0,
    totalDoctors: 0,
    totalClinics: 0,
    totalBookings: 0,
    totalPayments: 0,
    totalRevenue: 0,
    refundedAmount: 0,
    bookingsByStatus: [],
    paymentsByMethod: [],
  });

  useEffect(() => {
    fetchReportData();
  }, []);

  const fetchReportData = async () => {
    try {
      setLoading(true);
      const [usersRes, doctorsRes, clinicsRes, bookingsRes, paymentsRes, paymentStatsRes] = await Promise.all([
        api.get('/users'),
        api.get('/users/doctors'),
        api.get('/clinics'),
        api.get('/bookings/admin/all'),
        api.get('/payments/admin/all'),
        api.get('/payments/admin/statistics'),
      ]);

      const users = usersRes.data.data?.users || usersRes.data.users || usersRes.data || [];
      const doctors = doctorsRes.data.data?.doctors || doctorsRes.data.doctors || doctorsRes.data || [];
      const clinics = clinicsRes.data.data?.clinics || clinicsRes.data.clinics || clinicsRes.data || [];
      const bookings = bookingsRes.data.data?.bookings || bookingsRes.data.bookings || bookingsRes.data || [];
      const payments = paymentsRes.data.data?.payments || paymentsRes.data.payments || paymentsRes.data || [];
      const paymentStats = paymentStatsRes.data.data || paymentStatsRes.data || {};

      const bookingsByStatus = Object.keys(bookingStatusLabels).map((key) => ({
        status: key,
        label: bookingStatusLabels[key],
        count: bookings.filter((b) => b.statusId === key).length,
      }));

      const methodCounts = {};
      payments.forEach((p) => {
        const method = p.paymentMethod || 'Khác';
        methodCounts[method] = (methodCounts[method] || 0) + 1;
      });
      const paymentsByMethod = Object.keys(methodCounts).map((key) => ({
        method: key,
        label: paymentMethodLabels[key] || key,
        count: methodCounts[key],
      }));

      setReport({
        totalUsers: users.length,
        totalDoctors: doctors.length,
        totalClinics: clinics.length,
        totalBookings: bookings.length,
        totalPayments: payments.length,
        totalRevenue: paymentStats.totalRevenue || 0,
        refundedAmount: paymentStats.refundedAmount || 0,
        bookingsByStatus,
        paymentsByMethod,
      });
    } catch (error) {
      console.error('Error fetching report data:', error);
      alert('Tải dữ liệu báo cáo thất bại');
    } finally {
      setLoading(false);
    }
  };

  const exportReportCSV = () => {
    const { totalUsers, totalDoctors, totalClinics, totalBookings, totalPayments, totalRevenue, refundedAmount, bookingsByStatus, paymentsByMethod } = report;
    const sections = [
      ['THỐNG KÊ TỔNG QUAN'],
      ['Chỉ số', 'Giá trị'],
      ['Tổng người dùng', totalUsers],
      ['Tổng bác sĩ', totalDoctors],
      ['Tổng phòng khám', totalClinics],
      ['Tổng lịch hẹn', totalBookings],
      ['Tổng giao dịch thanh toán', totalPayments],
      ['Tổng doanh thu', totalRevenue],
      ['Tổng đã hoàn tiền', refundedAmount],
      [],
      ['LỊCH HẸN THEO TRẠNG THÁI'],
      ['Trạng thái', 'Số lượng'],
      ...bookingsByStatus.map((b) => [b.label, b.count]),
      [],
      ['THANH TOÁN THEO PHƯƠNG THỨC'],
      ['Phương thức', 'Số lượng'],
      ...paymentsByMethod.map((p) => [p.label, p.count]),
    ];

    const csvContent = sections
      .map((row) => row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `bao-cao-tong-quan-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64">Đang tải...</div>;
  }

  return (
    <div className="p-6">
      <AdminPageHeader
        title="Thống kê & Báo cáo"
        description="Tổng hợp dữ liệu toàn hệ thống"
      />

      <div className="flex justify-end mb-6">
        <button
          onClick={exportReportCSV}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
        >
          Xuất báo cáo CSV
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm text-gray-500">Tổng người dùng</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{report.totalUsers}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm text-gray-500">Tổng bác sĩ</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{report.totalDoctors}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm text-gray-500">Tổng phòng khám</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{report.totalClinics}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm text-gray-500">Tổng lịch hẹn</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{report.totalBookings}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm text-gray-500">Tổng giao dịch thanh toán</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{report.totalPayments}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm text-gray-500">Tổng doanh thu</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{report.totalRevenue.toLocaleString()} VND</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm text-gray-500">Đã hoàn tiền</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{report.refundedAmount.toLocaleString()} VND</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Lịch hẹn theo trạng thái</h3>
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2">Trạng thái</th>
                <th className="px-4 py-2 text-right">Số lượng</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {report.bookingsByStatus.map((item) => (
                <tr key={item.status}>
                  <td className="px-4 py-2">{item.label}</td>
                  <td className="px-4 py-2 text-right font-medium">{item.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Thanh toán theo phương thức</h3>
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2">Phương thức</th>
                <th className="px-4 py-2 text-right">Số lượng</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {report.paymentsByMethod.map((item) => (
                <tr key={item.method}>
                  <td className="px-4 py-2">{item.label}</td>
                  <td className="px-4 py-2 text-right font-medium">{item.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AdminReports;
