import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import api from '../../config/api';

function ReceptionistOverview() {
  const { selectedClinicId } = useOutletContext();
  const [stats, setStats] = useState(null);
  const [clinic, setClinic] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!selectedClinicId) return;
    const fetchData = async () => {
      try {
        setLoading(true);
        const today = new Date().toISOString().split('T')[0];
        const [statsRes, clinicRes] = await Promise.all([
          api.get(`/reception/dashboard?clinicId=${selectedClinicId}&date=${today}`),
          api.get(`/reception/clinics/${selectedClinicId}`),
        ]);
        setStats(statsRes.data.data?.stats);
        setClinic(clinicRes.data.data?.clinic);
      } catch (error) {
        console.error('Error fetching overview:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedClinicId]);

  if (loading) return <p className="text-gray-500">Đang tải...</p>;

  const items = [
    { label: 'Hôm nay', value: stats?.date ? new Date(stats.date).toLocaleDateString('vi-VN') : '-' },
    { label: 'Bác sĩ đang trực', value: stats?.totalDoctors ?? 0 },
    { label: 'Lịch khám hôm nay', value: stats?.totalBookings ?? 0 },
    { label: 'Lịch đã xác nhận', value: stats?.confirmedBookings ?? 0 },
    { label: 'Lịch đang chờ', value: stats?.pendingBookings ?? 0 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Tổng quan</h2>
        {clinic && (
          <p className="text-sm text-gray-600 mt-1">Phòng khám: <span className="font-medium text-gray-900">{clinic.name}</span></p>
        )}
      </div>

      {clinic && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-xl font-bold text-blue-700 mb-3">{clinic.name}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <p><span className="font-medium text-gray-700">Địa chỉ:</span> {clinic.address || 'Chưa cập nhật'}</p>
            <p><span className="font-medium text-gray-700">Mô tả:</span> {clinic.description || 'Chưa cập nhật'}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {items.slice(1).map((item, index) => (
          <div key={index} className="bg-white rounded-lg shadow p-6">
            <p className="text-sm text-gray-500">{item.label}</p>
            <p className="text-3xl font-bold text-blue-600 mt-2">{item.value}</p>
          </div>
        ))}
      </div>
      <p className="text-gray-600">Ngày: {items[0].value}</p>
    </div>
  );
}

export default ReceptionistOverview;