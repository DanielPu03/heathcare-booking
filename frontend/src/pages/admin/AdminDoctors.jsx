import { useState, useEffect } from 'react';
import SearchBar from '../../components/admin/SearchBar';
import DoctorTable from '../../components/admin/DoctorTable';
import DoctorFormModal from '../../components/admin/DoctorFormModal';
import DoctorViewModal from '../../components/admin/DoctorViewModal';
import DeleteConfirmModal from '../../components/admin/DeleteConfirmModal';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import api from '../../config/api';

function AdminDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [clinics, setClinics] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [positions, setPositions] = useState([]);
  const [prices, setPrices] = useState([]);

  const [filteredDoctors, setFilteredDoctors] = useState(doctors);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [clinicFilter, setClinicFilter] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [clinicsResponse, specialtiesResponse, doctorsResponse, positionsResponse, pricesResponse] = await Promise.all([
          api.get('/clinics'),
          api.get('/specialties'),
          api.get('/users/doctors', { params: { includeDeletedClinic: statusFilter === 'HIDDEN' ? 'true' : 'false' } }),
          api.get('/allcodes?type=POSITION'),
          api.get('/allcodes?type=PRICE'),
        ]);
        const clinicsData = clinicsResponse.data.data?.clinics || clinicsResponse.data.clinics || clinicsResponse.data.data || [];
        const specialtiesData = specialtiesResponse.data.data?.specialties || specialtiesResponse.data.specialties || specialtiesResponse.data.data || [];
        const doctorsData = doctorsResponse.data.data?.doctors || doctorsResponse.data.doctors || doctorsResponse.data.data || [];
        const positionsData = positionsResponse.data.data?.allcodes || positionsResponse.data.allcodes || positionsResponse.data.data || [];
        const pricesData = pricesResponse.data.data?.allcodes || pricesResponse.data.allcodes || pricesResponse.data.data || [];
        setClinics(clinicsData);
        setSpecialties(specialtiesData);
        setDoctors(doctorsData);
        let filteredData = doctorsData;
        if (statusFilter === 'HIDDEN') {
          filteredData = doctorsData.filter((doctor) => {
            return doctor.clinics && doctor.clinics.length === 0;
          });
        } else if (statusFilter) {
          filteredData = doctorsData.filter((doctor) => doctor.status === statusFilter);
        }
        if (clinicFilter) {
          filteredData = filteredData.filter((doctor) => {
            return doctor.clinics && doctor.clinics.some((clinic) => clinic.id === parseInt(clinicFilter));
          });
        }
        if (specialtyFilter) {
          filteredData = filteredData.filter((doctor) => {
            return doctor.specialties && doctor.specialties.some((specialty) => specialty.id === parseInt(specialtyFilter));
          });
        }
        setFilteredDoctors(filteredData);
        setPositions(positionsData);
        setPrices(pricesData);
      } catch (error) {
        console.error('Error fetching data:', error);
        alert('Lấy dữ liệu thất bại. Vui lòng thử lại.');

        
        setClinics([
          { id: 1, name: 'Phòng khám đa khoa Hòa Hảo' },
          { id: 2, name: 'Bệnh viện Nhi đồng 1' },
          { id: 3, name: 'Phòng khám Da liễu Ngọc' },
          { id: 4, name: 'Nha khoa Quốc tế' },
        ]);
        setSpecialties([
          { id: 1, name: 'Tim mạch' },
          { id: 2, name: 'Nội khoa' },
          { id: 3, name: 'Nhi khoa' },
          { id: 4, name: 'Da liễu' },
          { id: 5, name: 'Răng hàm mặt' },
        ]);
        setPositions([
          { keyMap: 'P1', valueVi: 'Bác sĩ' },
          { keyMap: 'P2', valueVi: 'Thạc sĩ' },
          { keyMap: 'P3', valueVi: 'Tiến sĩ' },
        ]);
        setPrices([
          { keyMap: 'PR1', valueVi: '100.000 VNĐ' },
          { keyMap: 'PR2', valueVi: '200.000 VNĐ' },
          { keyMap: 'PR3', valueVi: '300.000 VNĐ' },
        ]);
        setDoctors([]);
        setFilteredDoctors([]);
      }
    };
    fetchData();
  }, [statusFilter, clinicFilter, specialtyFilter]);

  const handleSearch = (term) => {
    setSearchTerm(term);
    let filtered = doctors.filter((doctor) =>
      `${doctor.firstName} ${doctor.lastName}`.toLowerCase().includes(term.toLowerCase())
    );
    if (statusFilter) {
      filtered = filtered.filter((doctor) => doctor.status === statusFilter);
    }
    setFilteredDoctors(filtered);
    setCurrentPage(1);
  };

  const handleStatusFilter = (status) => {
    setStatusFilter(status);
  };

  const handleView = async (doctor) => {
    try {
      const response = await api.get(`/users/doctors/${doctor.id}`);
      setSelectedDoctor(response.data.data.doctor);
      setIsViewModalOpen(true);
    } catch (error) {
      console.error('Error fetching doctor details:', error);
      alert('Không thể tải thông tin bác sĩ. Vui lòng thử lại.');
    }
  };

  const handleEdit = async (doctor) => {
    try {
      const response = await api.get(`/users/doctors/${doctor.id}`);
      setSelectedDoctor(response.data.data.doctor);
      setIsFormModalOpen(true);
    } catch (error) {
      console.error('Error fetching doctor details:', error);
      alert('Không thể tải thông tin bác sĩ. Vui lòng thử lại.');
    }
  };

  const handleDelete = (doctor) => {
    setSelectedDoctor(doctor);
    setIsDeleteModalOpen(true);
  };

  const handleAddDoctor = () => {
    setSelectedDoctor(null);
    setIsFormModalOpen(true);
  };

  const handleApprove = async (doctorId) => {
    try {
      const response = await api.patch(`/users/${doctorId}`, { status: 'ACTIVE' });
      const updatedDoctor = response.data;
      setDoctors(
        doctors.map((doctor) =>
          doctor.id === doctorId ? updatedDoctor : doctor
        )
      );
      setFilteredDoctors(
        filteredDoctors.map((doctor) =>
          doctor.id === doctorId ? updatedDoctor : doctor
        )
      );
    } catch (error) {
      console.error('Error approving doctor:', error);
      alert('Duyệt bác sĩ thất bại. Vui lòng thử lại.');
    }
  };

  const handleReject = async (doctorId) => {
    try {
      const response = await api.patch(`/users/${doctorId}`, { status: 'BANNED' });
      const updatedDoctor = response.data;
      setDoctors(
        doctors.map((doctor) =>
          doctor.id === doctorId ? updatedDoctor : doctor
        )
      );
      setFilteredDoctors(
        filteredDoctors.map((doctor) =>
          doctor.id === doctorId ? updatedDoctor : doctor
        )
      );
    } catch (error) {
      console.error('Error rejecting doctor:', error);
      alert('Từ chối bác sĩ thất bại. Vui lòng thử lại.');
    }
  };

  const handleToggleLock = async (doctor) => {
    try {
      const newStatus = doctor.status === 'BANNED' ? 'ACTIVE' : 'BANNED';
      await api.patch(`/users/${doctor.id}`, { status: newStatus });
      const refreshed = await api.get(`/users/doctors/${doctor.id}`);
      const updatedDoctor = refreshed.data.data.doctor;
      setDoctors(
        doctors.map((d) =>
          d.id === doctor.id ? updatedDoctor : d
        )
      );
      setFilteredDoctors(
        filteredDoctors.map((d) =>
          d.id === doctor.id ? updatedDoctor : d
        )
      );
    } catch (error) {
      console.error('Error toggling lock:', error);
      alert('Thay đổi trạng thái thất bại. Vui lòng thử lại.');
    }
  };

  const handleSetOnLeave = async (doctor) => {
    try {
      const newStatus = doctor.status === 'ON_LEAVE' ? 'ACTIVE' : 'ON_LEAVE';
      await api.patch(`/users/${doctor.id}`, { status: newStatus });
      const refreshed = await api.get(`/users/doctors/${doctor.id}`);
      const updatedDoctor = refreshed.data.data.doctor;
      setDoctors(
        doctors.map((d) =>
          d.id === doctor.id ? updatedDoctor : d
        )
      );
      setFilteredDoctors(
        filteredDoctors.map((d) =>
          d.id === doctor.id ? updatedDoctor : d
        )
      );
    } catch (error) {
      console.error('Error setting on leave:', error);
      alert('Thay đổi trạng thái thất bại. Vui lòng thử lại.');
    }
  };

  const handleFormSubmit = async (data, hasFile) => {
    try {
      let doctorId = selectedDoctor?.id;

      const markdownData = {
        contentMarkdown: data.contentMarkdown || data.get?.('contentMarkdown'),
        contentHTML: data.contentHTML || data.get?.('contentHTML'),
      };

      if (hasFile) {
        const formDataToSend = new FormData();
        const image = data.get('image');
        if (image) formDataToSend.append('image', image);

        formDataToSend.append('firstName', data.get('firstName') || '');
        formDataToSend.append('lastName', data.get('lastName') || '');
        formDataToSend.append('email', data.get('email') || '');
        formDataToSend.append('password', data.get('password') || '');
        formDataToSend.append('address', data.get('address') || '');
        formDataToSend.append('phoneNumber', data.get('phoneNumber') || '');
        formDataToSend.append('gender', data.get('gender') || '');
        formDataToSend.append('positionId', data.get('positionId') || '');
        formDataToSend.append('roleId', 'R2');
        formDataToSend.append('specialtyId', data.get('specialtyId') || '');
        formDataToSend.append('clinicId', data.get('clinicId') || '');
        formDataToSend.append('priceId', data.get('priceId') || '');
        formDataToSend.append('note', data.get('note') || '');

        if (selectedDoctor) {
          await api.patch(`/users/${selectedDoctor.id}`, formDataToSend);
        } else {
          const response = await api.post('/users', formDataToSend);
          const createdDoctor = response.data.data?.user || response.data.user || response.data;
          doctorId = createdDoctor.id;
        }
      } else {
        const dataToSend = {
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          password: data.password,
          address: data.address,
          phoneNumber: data.phoneNumber,
          gender: data.gender,
          positionId: data.positionId,
          roleId: 'R2',
          specialtyId: data.specialtyId,
          clinicId: data.clinicId,
          priceId: data.priceId,
          note: data.note,
        };
        if (data.image) {
          dataToSend.image = data.image;
        }

        if (selectedDoctor) {
          await api.patch(`/users/${selectedDoctor.id}`, dataToSend);
        } else {
          const response = await api.post('/users', dataToSend);
          const createdDoctor = response.data.data?.user || response.data.user || response.data;
          doctorId = createdDoctor.id;
        }
      }

      if (markdownData.contentMarkdown) {
        try {
          const markdownPayload = {
            doctorId: doctorId,
            contentMarkdown: markdownData.contentMarkdown,
            contentHTML: markdownData.contentHTML,
          };

          const existingMarkdown = selectedDoctor?.markdowns?.[0];
          if (existingMarkdown) {
            await api.patch(`/markdowns/${existingMarkdown.id}`, markdownPayload);
          } else {
            await api.post('/markdowns', markdownPayload);
          }
        } catch (markdownError) {
          console.error('Error saving markdown:', markdownError);
        }
      }

      const refreshed = await api.get(`/users/doctors/${doctorId}`);
      const updatedDoctor = refreshed.data.data.doctor;

      if (selectedDoctor) {
        setDoctors(
          doctors.map((doctor) =>
            doctor.id === doctorId ? updatedDoctor : doctor
          )
        );
        setFilteredDoctors(
          filteredDoctors.map((doctor) =>
            doctor.id === doctorId ? updatedDoctor : doctor
          )
        );
      } else {
        setDoctors([...doctors, updatedDoctor]);
        setFilteredDoctors([...filteredDoctors, updatedDoctor]);
      }

      setIsFormModalOpen(false);
    } catch (error) {
      console.error('Error saving doctor:', error);
      alert('Lưu bác sĩ thất bại. Vui lòng thử lại.');
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      await api.delete(`/users/${selectedDoctor.id}`);
      setDoctors(doctors.filter((doctor) => doctor.id !== selectedDoctor.id));
      setFilteredDoctors(filteredDoctors.filter((doctor) => doctor.id !== selectedDoctor.id));
      setIsDeleteModalOpen(false);
      setSelectedDoctor(null);
    } catch (error) {
      console.error('Error deleting doctor:', error);
      alert('Xóa bác sĩ thất bại. Vui lòng thử lại.');
    }
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const safeFilteredDoctors = Array.isArray(filteredDoctors) ? filteredDoctors : [];
  const currentItems = safeFilteredDoctors.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(safeFilteredDoctors.length / itemsPerPage);

  return (
    <div className="p-6">
      <AdminPageHeader
        title="Quản lý bác sĩ"
        description="Xem và quản lý thông tin bác sĩ trong hệ thống"
      />

      <div className="flex justify-between items-center mb-6">
        <div className="flex gap-4">
          <SearchBar onSearch={handleSearch} placeholder="Tìm kiếm theo tên bác sĩ" />
          <select
            value={clinicFilter}
            onChange={(e) => setClinicFilter(e.target.value)}
           className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Tất cả phòng khám</option>
            {clinics.map((clinic) => (
              <option key={clinic.id} value={clinic.id}>{clinic.name}</option>
            ))}
          </select>
          <select
            value={specialtyFilter}
            onChange={(e) => setSpecialtyFilter(e.target.value)}
           className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Tất cả chuyên khoa</option>
            {specialties.map((specialty) => (
              <option key={specialty.id} value={specialty.id}>{specialty.name}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => handleStatusFilter(e.target.value)}
           className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="ACTIVE">Đang hoạt động</option>
            <option value="ON_LEAVE">Nghỉ phép</option>
            <option value="BANNED">Đã khóa</option>
            <option value="HIDDEN">Ẩn (Do phòng khám bị xóa)</option>
          </select>
        </div>
        <button
          onClick={handleAddDoctor}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          + Thêm bác sĩ
        </button>
      </div>

      <DoctorTable
        doctors={currentItems}
        onView={handleView}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onApprove={handleApprove}
        onReject={handleReject}
        onToggleLock={handleToggleLock}
        onSetOnLeave={handleSetOnLeave}
      />

      {totalPages > 1 && (
        <div className="flex justify-between items-center mt-4">
          <div className="text-gray-500">
            Hiển thị {indexOfFirstItem + 1} đến {Math.min(indexOfLastItem, filteredDoctors.length)} của{' '}
            {filteredDoctors.length} bản ghi
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Previous
            </button>
            <span className="px-4 py-2 bg-blue-600 text-white rounded-lg">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      )}

      <DoctorFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSubmit={handleFormSubmit}
        doctor={selectedDoctor}
        clinics={clinics}
        specialties={specialties}
        positions={positions}
        prices={prices}
      />

      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteConfirm}
        itemName={`${selectedDoctor?.firstName} ${selectedDoctor?.lastName}` || 'bác sĩ'}
      />

      <DoctorViewModal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        doctor={selectedDoctor}
        prices={prices}
      />
    </div>
  );
}

export default AdminDoctors;
