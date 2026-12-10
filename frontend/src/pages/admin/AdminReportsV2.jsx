import { useState, useEffect } from 'react';
import api from '../../config/api';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';


const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#84CC16'];

function AdminReportsV2() {
  const [loading, setLoading] = useState(true);
  const [doctors, setDoctors] = useState([]);
  const [clinics, setClinics] = useState([]);
  const [allBookings, setAllBookings] = useState([]);
  const [allPayments, setAllPayments] = useState([]);
  const [relations, setRelations] = useState([]);
  const [availableDoctors, setAvailableDoctors] = useState([]);
  const [availableClinics, setAvailableClinics] = useState([]);
  const [statusLabels, setStatusLabels] = useState({});
  const [methodLabels, setMethodLabels] = useState({});
  const [filters, setFilters] = useState({ startDate: '', endDate: '', doctorId: '', clinicId: '', status: '' });
  const [report, setReport] = useState({
    totalVisits: 0,
    totalCancellations: 0,
    totalRevenue: 0,
    totalRefunds: 0,
    revenueByMonth: [],
    visitsByMonth: [],
    statusCounts: [],
    topDoctors: [],
    paymentsByMethod: [],
  });

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [doctorsRes, clinicsRes, bookingsRes, paymentsRes, relationsRes, statusRes, methodRes] = await Promise.all([
        api.get('/users/doctors'),
        api.get('/clinics'),
        api.get('/bookings/admin/all'),
        api.get('/payments/admin/all'),
        api.get('/doctor-clinic-specialties'),
        api.get('/allcodes?type=STATUS'),
        api.get('/allcodes?type=PAYMENT_METHOD'),
      ]);
      const doctorsData = doctorsRes.data.data?.doctors || doctorsRes.data.doctors || doctorsRes.data || [];
      const clinicsData = clinicsRes.data.data?.clinics || clinicsRes.data.clinics || clinicsRes.data || [];
      const statusCodes = statusRes.data.data?.allcodes || statusRes.data.allcodes || statusRes.data || [];
      const methodCodes = methodRes.data.data?.allcodes || methodRes.data.allcodes || methodRes.data || [];
      setDoctors(doctorsData);
      setClinics(clinicsData);
      setAllBookings(bookingsRes.data.data?.bookings || bookingsRes.data.bookings || bookingsRes.data || []);
      setAllPayments(paymentsRes.data.data?.payments || paymentsRes.data.payments || paymentsRes.data || []);
      setRelations(relationsRes.data.data?.relations || relationsRes.data.relations || relationsRes.data || []);
      setStatusLabels(Object.fromEntries(statusCodes.map((a) => [a.keyMap, a.valueVi])));
      setMethodLabels(Object.fromEntries(methodCodes.map((a) => [a.keyMap, a.valueVi])));
      setAvailableDoctors(doctorsData);
      setAvailableClinics(clinicsData);
    } catch (error) {
      console.error('Error fetching report data:', error);
      alert('Tải dữ liệu báo cáo thất bại');
    } finally {
      setLoading(false);
    }
  };

  const getBookingMonth = (b) => {
    const s = String(b.date || '');
    return s.length >= 7 ? s.slice(0, 7) : '';
  };

  const getPaymentMonth = (p) => {
    const d = new Date(p.paidAt || p.createdAt);
    return isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 7);
  };

  const applyFilters = () => {
    const { startDate, endDate, doctorId, clinicId, status } = filters;

    const getClinicDoctors = (cId) =>
      new Set(
        relations
          .filter((r) => String(r.clinicId || r.clinic?.id || r.clinic_id) === String(cId))
          .map((r) => String(r.doctorId || r.doctor?.id || r.doctor_id))
      );
    const getDoctorClinics = (dId) =>
      new Set(
        relations
          .filter((r) => String(r.doctorId || r.doctor?.id || r.doctor_id) === String(dId))
          .map((r) => String(r.clinicId || r.clinic?.id || r.clinic_id))
      );

    const bFiltered = allBookings.filter((b) => {
      if (doctorId && String(b.doctorId) !== String(doctorId)) return false;
      if (clinicId) {
        const doctorsInClinic = getClinicDoctors(clinicId);
        const belongs = String(b.clinicId) === String(clinicId) || doctorsInClinic.has(String(b.doctorId));
        if (!belongs) return false;
      }
      if (status && b.statusId !== status) return false;
      const d = String(b.date || '');
      if (startDate && d < startDate) return false;
      if (endDate && d > endDate) return false;
      return true;
    });

    const pFiltered = allPayments.filter((p) => {
      const bk = p.booking;
      if (doctorId && (!bk || String(bk.doctorId) !== String(doctorId))) return false;
      if (clinicId) {
        const doctorsInClinic = getClinicDoctors(clinicId);
        const belongs = (bk && String(bk.clinicId) === String(clinicId)) || doctorsInClinic.has(bk ? String(bk.doctorId) : '');
        if (!belongs) return false;
      }
      const d = new Date(p.paidAt || p.createdAt);
      if (!isNaN(d.getTime())) {
        const ds = d.toISOString().split('T')[0];
        if (startDate && ds < startDate) return false;
        if (endDate && ds > endDate) return false;
      }
      return true;
    });

    const totalVisits = bFiltered.filter((b) => b.statusId === 'S3').length;
    const totalCancellations = bFiltered.filter((b) => b.statusId === 'S4' || b.statusId === 'S6').length;
    const totalRevenue = pFiltered.filter((p) => p.paymentStatus === 'P_PAID').reduce((s, p) => s + (parseFloat(p.amount) || 0), 0);
    const totalRefunds = pFiltered.filter((p) => p.paymentStatus === 'P_REFUNDED').reduce((s, p) => s + (parseFloat(p.amount) || 0), 0);

    const revenueMap = {};
    pFiltered.filter((p) => p.paymentStatus === 'P_PAID').forEach((p) => {
      const key = getPaymentMonth(p);
      if (key) revenueMap[key] = (revenueMap[key] || 0) + (parseFloat(p.amount) || 0);
    });

    const visitsMap = {};
    bFiltered.filter((b) => b.statusId === 'S3').forEach((b) => {
      const key = getBookingMonth(b);
      if (key) visitsMap[key] = (visitsMap[key] || 0) + 1;
    });

    const statusMap = {};
    bFiltered.forEach((b) => { statusMap[statusLabels[b.statusId] || b.statusId] = (statusMap[statusLabels[b.statusId] || b.statusId] || 0) + 1; });

    const doctorMap = {};
    bFiltered.filter((b) => b.statusId === 'S3').forEach((b) => {
      const id = b.doctorId;
      if (!doctorMap[id]) doctorMap[id] = { count: 0, doctor: b.doctor };
      doctorMap[id].count += 1;
    });
    const topDoctors = Object.values(doctorMap)
      .map((d) => ({ label: d.doctor ? `BS. ${d.doctor.firstName || ''} ${d.doctor.lastName || ''}`.trim() : `BS #${d.id || ''}`, value: d.count }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);

    const methodMap = {};
    pFiltered.forEach((p) => { const key = methodLabels[p.paymentMethod] || p.paymentMethod || 'Khác'; methodMap[key] = (methodMap[key] || 0) + 1; });

    setReport({
      totalVisits,
      totalCancellations,
      totalRevenue,
      totalRefunds,
      revenueByMonth: Object.entries(revenueMap).map(([label, value]) => ({ label, value })).sort((a, b) => a.label.localeCompare(b.label)),
      visitsByMonth: Object.entries(visitsMap).map(([label, value]) => ({ label, value })).sort((a, b) => a.label.localeCompare(b.label)),
      statusCounts: Object.entries(statusMap).map(([label, value]) => ({ label, value })),
      topDoctors,
      paymentsByMethod: Object.entries(methodMap).map(([label, value]) => ({ label, value })),
    });
  };

  useEffect(() => {
    if (!loading) applyFilters();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allBookings, allPayments, loading]);

  const handleFilter = (field, value) => setFilters((prev) => ({ ...prev, [field]: value }));

  useEffect(() => {
    const loadClinics = async () => {
      if (!filters.doctorId) { setAvailableClinics(clinics); return; }
      try {
        const res = await api.get(`/doctor-clinic-specialties/doctor/${filters.doctorId}`);
        const rels = res.data.data?.relations || res.data.relations || res.data || [];
        const newClinics = rels.map((r) => r.clinic).filter(Boolean);
        setAvailableClinics(newClinics);
        const ids = new Set(newClinics.map((c) => String(c.id)));
        setFilters((prev) => (prev.clinicId && !ids.has(String(prev.clinicId)) ? { ...prev, clinicId: '' } : prev));
      } catch (error) {
        console.error('Lỗi lấy phòng khám theo bác sĩ:', error);
        setAvailableClinics(clinics);
      }
    };
    loadClinics();
  }, [filters.doctorId, clinics]);

  useEffect(() => {
    const loadDoctors = async () => {
      if (!filters.clinicId) { setAvailableDoctors(doctors); return; }
      try {
        const res = await api.get(`/doctor-clinic-specialties/clinic/${filters.clinicId}`);
        const rels = res.data.data?.relations || res.data.relations || res.data || [];
        const newDoctors = rels.map((r) => r.doctor).filter(Boolean);
        setAvailableDoctors(newDoctors);
        const ids = new Set(newDoctors.map((d) => String(d.id)));
        setFilters((prev) => (prev.doctorId && !ids.has(String(prev.doctorId)) ? { ...prev, doctorId: '' } : prev));
      } catch (error) {
        console.error('Lỗi lấy bác sĩ theo phòng khám:', error);
        setAvailableDoctors(doctors);
      }
    };
    loadDoctors();
  }, [filters.clinicId, doctors]);

  const exportExcel = () => {
    const { totalVisits, totalCancellations, totalRevenue, totalRefunds, revenueByMonth, visitsByMonth, statusCounts, topDoctors, paymentsByMethod } = report;
    const rows = [
      ['BÁO CÁO TỔNG HỢP'],
      ['Ngày xuất', new Date().toLocaleString('vi-VN')],
      [],
      ['TỔNG QUAN'],
      ['Tổng lượt khám', totalVisits],
      ['Tổng lượt hủy', totalCancellations],
      ['Tổng doanh thu', totalRevenue],
      ['Tổng hoàn tiền', totalRefunds],
      [],
      ['DOANH THU THEO THÁNG'],
      ['Tháng', 'Doanh thu (VND)'],
      ...revenueByMonth.map((i) => [i.label, i.value]),
      [],
      ['LƯỢT KHÁM THEO THÁNG'],
      ['Tháng', 'Số lượt'],
      ...visitsByMonth.map((i) => [i.label, i.value]),
      [],
      ['TRẠNG THÁI LỊCH KHÁM'],
      ['Trạng thái', 'Số lượng'],
      ...statusCounts.map((i) => [i.label, i.value]),
      [],
      ['TOP BÁC SĨ NHIỀU LƯỢT KHÁM'],
      ['Bác sĩ', 'Số lượt'],
      ...topDoctors.map((i) => [i.label, i.value]),
      [],
      ['THANH TOÁN THEO PHƯƠNG THỨC'],
      ['Phương thức', 'Số lượng'],
      ...paymentsByMethod.map((i) => [i.label, i.value]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bao-cao-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const exportPDF = () => window.print();


  if (loading) return <div className="flex items-center justify-center h-64">Đang tải...</div>;

  return (
    <div className="p-6 print:p-4">
      <AdminPageHeader title="Thống kê & Báo cáo" description="Xem và xuất báo cáo toàn hệ thống" />

      <div className="flex gap-3 mb-4 print:hidden">
        <button onClick={exportExcel} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">Xuất Excel</button>
        <button onClick={exportPDF} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">Xuất PDF</button>
      </div>

      <div className="bg-white rounded-lg shadow p-4 mb-6 print:hidden">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
          <div>
            <label className="block text-sm text-gray-700 mb-1">Từ ngày</label>
            <input type="date" value={filters.startDate} onChange={(e) => handleFilter('startDate', e.target.value)} className="w-full px-3 py-2 border rounded-lg" />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Đến ngày</label>
            <input type="date" value={filters.endDate} onChange={(e) => handleFilter('endDate', e.target.value)} className="w-full px-3 py-2 border rounded-lg" />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Bác sĩ</label>
            <select value={filters.doctorId} onChange={(e) => handleFilter('doctorId', e.target.value)} className="w-full px-3 py-2 border rounded-lg">
              <option value="">Tất cả</option>
              {availableDoctors.map((d) => (<option key={d.id} value={d.id}>{d.firstName} {d.lastName}</option>))}
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Phòng khám</label>
            <select value={filters.clinicId} onChange={(e) => handleFilter('clinicId', e.target.value)} className="w-full px-3 py-2 border rounded-lg">
              <option value="">Tất cả</option>
              {availableClinics.map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Trạng thái</label>
            <select value={filters.status} onChange={(e) => handleFilter('status', e.target.value)} className="w-full px-3 py-2 border rounded-lg">
              <option value="">Tất cả</option>
              {Object.entries(statusLabels).map(([k, v]) => (<option key={k} value={k}>{v}</option>))}
            </select>
          </div>
          <button onClick={applyFilters} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Thống kê</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm text-gray-500">Tổng lượt khám</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{report.totalVisits}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm text-gray-500">Tổng lượt hủy</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{report.totalCancellations}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm text-gray-500">Tổng doanh thu</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{report.totalRevenue.toLocaleString()} VND</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm text-gray-500">Tổng hoàn tiền</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{report.totalRefunds.toLocaleString()} VND</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Xu hướng lượt khám theo tháng</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={report.visitsByMonth.map((i) => ({ month: i.label, visits: i.value }))}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Line type="monotone" dataKey="visits" stroke="#8B5CF6" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          {report.visitsByMonth.length === 0 && <p className="text-sm text-gray-500">Không có dữ liệu</p>}
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Phân bố trạng thái lịch khám</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={report.statusCounts.map((i) => ({ name: i.label, value: i.value }))}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {report.statusCounts.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          {report.statusCounts.length === 0 && <p className="text-sm text-gray-500">Không có dữ liệu</p>}
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Doanh thu theo tháng</h3>
          <div className="h-96">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={report.revenueByMonth.map((i) => ({ month: i.label, revenue: i.value }))}
                margin={{ top: 10, right: 20, left: 20, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" angle={-30} textAnchor="end" height={60} tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={(v) => Number(v).toLocaleString()} width={90} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => Number(v).toLocaleString()} />
                <Bar dataKey="revenue" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          {report.revenueByMonth.length === 0 && <p className="text-sm text-gray-500">Không có dữ liệu</p>}
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top 5 bác sĩ có nhiều lượt khám</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={report.topDoctors.map((i) => ({ name: i.label, count: i.value }))}
                margin={{ left: 120 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#10B981" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          {report.topDoctors.length === 0 && <p className="text-sm text-gray-500">Không có dữ liệu</p>}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Thanh toán theo phương thức</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {report.paymentsByMethod.map((i, idx) => (
            <div key={i.label} className="bg-gray-50 rounded-lg p-4 text-center">
              <p className="text-sm text-gray-500">{i.label}</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{i.value}</p>
            </div>
          ))}
          {report.paymentsByMethod.length === 0 && <p className="text-sm text-gray-500 col-span-full">Không có dữ liệu</p>}
        </div>
      </div>
    </div>
  );
}

export default AdminReportsV2;
