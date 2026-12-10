import { useState, useEffect } from 'react';
import api from '../../config/api';

function AdminDoctorClinicSpecialty() {
  const [relations, setRelations] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [clinics, setClinics] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingRelation, setEditingRelation] = useState(null);
  const [doctorFilter, setDoctorFilter] = useState('');
  const [clinicFilter, setClinicFilter] = useState('');
  const [formData, setFormData] = useState({
    doctorId: '',
    clinicId: '',
    specialtyId: '',
    roomNumber: '',
  });

  useEffect(() => {
    fetchRelations();
    fetchDoctors();
    fetchClinics();
    fetchSpecialties();
  }, []);

  const fetchRelations = async () => {
    try {
      const response = await api.get('/doctor-clinic-specialties');
      const data = response.data.data?.relations || response.data.data || response.data.relations || response.data || [];
      setRelations(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching relations:', error);
      setRelations([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchDoctors = async () => {
    try {
      const response = await api.get('/users?roleId=R2');
      setDoctors(response.data.data?.users || response.data.data || []);
    } catch (error) {
      console.error('Error fetching doctors:', error);
    }
  };

  const fetchClinics = async () => {
    try {
      const response = await api.get('/clinics');
      setClinics(response.data.data?.clinics || response.data.data || []);
    } catch (error) {
      console.error('Error fetching clinics:', error);
    }
  };

  const fetchSpecialties = async () => {
    try {
      const response = await api.get('/specialties');
      setSpecialties(response.data.data?.specialties || response.data.data || []);
    } catch (error) {
      console.error('Error fetching specialties:', error);
    }
  };

  const handleOpenModal = (relation = null) => {
    if (relation) {
      setEditingRelation(relation);
      setFormData({
        doctorId: relation.doctorId,
        clinicId: relation.clinicId,
        specialtyId: relation.specialtyId,
        roomNumber: relation.roomNumber || '',
      });
    } else {
      setEditingRelation(null);
      setFormData({ doctorId: '', clinicId: '', specialtyId: '', roomNumber: '' });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingRelation(null);
    setFormData({ doctorId: '', clinicId: '', specialtyId: '', roomNumber: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingRelation) {
        await api.put(`/doctor-clinic-specialties/${editingRelation.id}`, formData);
      } else {
        await api.post('/doctor-clinic-specialties', formData);
      }
      handleCloseModal();
      fetchRelations();
    } catch (error) {
      console.error('Error saving relation:', error);
      alert(error.response?.data?.message || 'Lỗi khi lưu');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa mối quan hệ này?')) return;
    try {
      await api.delete(`/doctor-clinic-specialties/${id}`);
      fetchRelations();
    } catch (error) {
      console.error('Error deleting relation:', error);
      alert('Lỗi khi xóa');
    }
  };

  const getDoctorName = (doctorId) => {
    const doctor = doctors.find(d => d.id === doctorId);
    return doctor ? `${doctor.firstName} ${doctor.lastName}` : 'N/A';
  };

  const getClinicName = (clinicId) => {
    const clinic = clinics.find(c => c.id === clinicId);
    return clinic ? clinic.name : 'N/A';
  };

  const getSpecialtyName = (specialtyId) => {
    const specialty = specialties.find(s => s.id === specialtyId);
    return specialty ? specialty.name : 'N/A';
  };

  const filteredRelations = relations.filter((relation) => {
    const matchDoctor = !doctorFilter || String(relation.doctorId) === doctorFilter;
    const matchClinic = !clinicFilter || String(relation.clinicId) === clinicFilter;
    return matchDoctor && matchClinic;
  });

  if (loading) {
    return <div className="p-6">Đang tải...</div>;
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Quản lý gán bác sĩ - Phòng khám - Chuyên khoa</h1>
        <button
          onClick={() => handleOpenModal()}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Thêm mới
        </button>
      </div>

      <div className="bg-white rounded-lg shadow p-4 mb-4">
        <div className="flex flex-wrap gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Lọc theo bác sĩ</label>
            <select
              value={doctorFilter}
              onChange={(e) => setDoctorFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm min-w-[200px]"
            >
              <option value="">Tất cả bác sĩ</option>
              {doctors.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>
                  {doctor.firstName} {doctor.lastName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Lọc theo phòng khám</label>
            <select
              value={clinicFilter}
              onChange={(e) => setClinicFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm min-w-[200px]"
            >
              <option value="">Tất cả phòng khám</option>
              {clinics.map((clinic) => (
                <option key={clinic.id} value={clinic.id}>
                  {clinic.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Bác sĩ
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Phòng khám
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Chuyên khoa
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Số phòng
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Hành động
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredRelations.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-6 py-4 text-center text-gray-500">
                  Không có dữ liệu
                </td>
              </tr>
            ) : (
              filteredRelations.map((relation) => (
                <tr key={relation.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getDoctorName(relation.doctorId)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getClinicName(relation.clinicId)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getSpecialtyName(relation.specialtyId)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {relation.roomNumber || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={() => handleOpenModal(relation)}
                      className="text-blue-600 hover:text-blue-900 mr-4"
                    >
                      Sửa
                    </button>
                    <button
                      onClick={() => handleDelete(relation.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">
              {editingRelation ? 'Sửa gán' : 'Thêm gán mới'}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bác sĩ *
                </label>
                <select
                  value={formData.doctorId}
                  onChange={(e) => setFormData({ ...formData, doctorId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  required
                >
                  <option value="">Chọn bác sĩ</option>
                  {doctors.map((doctor) => (
                    <option key={doctor.id} value={doctor.id}>
                      {doctor.firstName} {doctor.lastName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phòng khám *
                </label>
                <select
                  value={formData.clinicId}
                  onChange={(e) => setFormData({ ...formData, clinicId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  required
                >
                  <option value="">Chọn phòng khám</option>
                  {clinics.map((clinic) => (
                    <option key={clinic.id} value={clinic.id}>
                      {clinic.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Chuyên khoa *
                </label>
                <select
                  value={formData.specialtyId}
                  onChange={(e) => setFormData({ ...formData, specialtyId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  required
                >
                  <option value="">Chọn chuyên khoa</option>
                  {specialties.map((specialty) => (
                    <option key={specialty.id} value={specialty.id}>
                      {specialty.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Số phòng
                </label>
                <input
                  type="text"
                  value={formData.roomNumber}
                  onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  placeholder="Ví dụ: P.101"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  {editingRelation ? 'Cập nhật' : 'Thêm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDoctorClinicSpecialty;
