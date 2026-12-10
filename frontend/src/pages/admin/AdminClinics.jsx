import { useState, useEffect } from 'react';
import SearchBar from '../../components/admin/SearchBar';
import ClinicTable from '../../components/admin/ClinicTable';
import ClinicFormModal from '../../components/admin/ClinicFormModal';
import ClinicViewModal from '../../components/admin/ClinicViewModal';
import DeleteConfirmModal from '../../components/admin/DeleteConfirmModal';
import MarkdownEditModal from '../../components/admin/MarkdownEditModal';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import api from '../../config/api';

function AdminClinics() {
  const [clinics, setClinics] = useState([]);
  const [filteredClinics, setFilteredClinics] = useState(clinics);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isMarkdownModalOpen, setIsMarkdownModalOpen] = useState(false);
  const [selectedClinic, setSelectedClinic] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showDeleted, setShowDeleted] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    const fetchClinics = async () => {
      try {
        const response = await api.get('/clinics', {
          params: { includeDeleted: showDeleted }
        });
        const clinicsData = response.data.data?.clinics || response.data.clinics || response.data.data || [];
        setClinics(clinicsData);
        setFilteredClinics(clinicsData);
      } catch (error) {
        console.error('Error fetching clinics:', error);
        alert('Lấy danh sách phòng khám thất bại. Vui lòng thử lại.');
      }
    };
    fetchClinics();
  }, [showDeleted]);

  const handleSearch = (term) => {
    setSearchTerm(term);
    let filtered = clinics.filter((clinic) =>
      clinic.name.toLowerCase().includes(term.toLowerCase())
    );
    if (statusFilter) {
      filtered = filtered.filter((clinic) => {
        if (statusFilter === 'active') return !clinic.deletedAt;
        if (statusFilter === 'deleted') return clinic.deletedAt;
        return true;
      });
    }
    setFilteredClinics(filtered);
    setCurrentPage(1);
  };

  const handleStatusFilter = (status) => {
    setStatusFilter(status);
    let filtered = clinics.filter((clinic) =>
      clinic.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    if (status) {
      filtered = filtered.filter((clinic) => {
        if (status === 'active') return !clinic.deletedAt;
        if (status === 'deleted') return clinic.deletedAt;
        return true;
      });
    }
    setFilteredClinics(filtered);
    setCurrentPage(1);
  };

  const handleView = async (clinic) => {
    console.log('handleView called with clinic:', clinic);
    try {
      console.log('Fetching clinic with ID:', clinic.id);
      const response = await api.get(`/clinics/${clinic.id}`);
      const clinicDetail = response.data.data?.clinic || response.data.clinic || response.data;
      console.log('Clinic detail:', clinicDetail);
      setSelectedClinic(clinicDetail);
      setIsViewModalOpen(true);
    } catch (error) {
      console.error('Error fetching clinic details:', error);
      setSelectedClinic(clinic);
      setIsViewModalOpen(true);
    }
  };

  const handleEdit = async (clinic) => {
    try {
      const response = await api.get(`/clinics/${clinic.id}`);
      const clinicDetail = response.data.data?.clinic || response.data.clinic || response.data;
      setSelectedClinic(clinicDetail);
      setIsFormModalOpen(true);
    } catch (error) {
      console.error('Error fetching clinic details:', error);
      setSelectedClinic(clinic);
      setIsFormModalOpen(true);
    }
  };

  const handleDelete = (clinic) => {
    setSelectedClinic(clinic);
    setIsDeleteModalOpen(true);
  };

  const handleAddClinic = () => {
    setSelectedClinic(null);
    setIsFormModalOpen(true);
  };

  const handleEditMarkdown = (clinic) => {
    setSelectedClinic(clinic);
    setIsMarkdownModalOpen(true);
  };

  const handleFormSubmit = async (data, hasFile) => {
    try {
      let clinicId = selectedClinic?.id;

      // Extract markdown data
      const markdownData = {
        description: data.markdownDescription || data.get?.('markdownDescription'),
        contentMarkdown: data.contentMarkdown || data.get?.('contentMarkdown'),
        contentHTML: data.contentHTML || data.get?.('contentHTML'),
      };

      if (hasFile) {
        const formDataToSend = new FormData();
        formDataToSend.append('image', data.get('image'));
        formDataToSend.append('name', data.get('name'));
        formDataToSend.append('address', data.get('address'));
        formDataToSend.append('description', data.get('description'));
        formDataToSend.append('phone', data.get('phone'));
        formDataToSend.append('email', data.get('email'));

        if (selectedClinic) {
          const response = await api.patch(`/clinics/${selectedClinic.id}`, formDataToSend, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
          const updatedClinic = response.data.data?.clinic || response.data.clinic || response.data;
          setClinics(
            clinics.map((clinic) =>
              clinic.id === selectedClinic.id ? updatedClinic : clinic
            )
          );
          setFilteredClinics(
            filteredClinics.map((clinic) =>
              clinic.id === selectedClinic.id ? updatedClinic : clinic
            )
          );
        } else {
          const response = await api.post('/clinics', formDataToSend, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
          const newClinic = response.data.data?.clinic || response.data.clinic || response.data;
          clinicId = newClinic.id;
          setClinics([...clinics, newClinic]);
          setFilteredClinics([...filteredClinics, newClinic]);
        }
      } else {
        if (selectedClinic) {
          const response = await api.patch(`/clinics/${selectedClinic.id}`, data, {
            headers: { 'Content-Type': 'application/json' },
          });
          const updatedClinic = response.data.data?.clinic || response.data.clinic || response.data;
          setClinics(
            clinics.map((clinic) =>
              clinic.id === selectedClinic.id ? updatedClinic : clinic
            )
          );
          setFilteredClinics(
            filteredClinics.map((clinic) =>
              clinic.id === selectedClinic.id ? updatedClinic : clinic
            )
          );
        } else {
          const response = await api.post('/clinics', data, {
            headers: { 'Content-Type': 'application/json' },
          });
          const newClinic = response.data.data?.clinic || response.data.clinic || response.data;
          clinicId = newClinic.id;
          setClinics([...clinics, newClinic]);
          setFilteredClinics([...filteredClinics, newClinic]);
        }
      }

      // Handle markdown separately
      if (markdownData.contentMarkdown || markdownData.description) {
        try {
          const markdownPayload = {
            clinicId: clinicId,
            description: markdownData.description,
            contentMarkdown: markdownData.contentMarkdown,
            contentHTML: markdownData.contentHTML,
          };
          console.log('Saving markdown:', markdownPayload);
          await api.post('/markdowns', markdownPayload);
          console.log('Markdown saved successfully');
        } catch (markdownError) {
          console.error('Error saving markdown:', markdownError);
        }
      }

      setIsFormModalOpen(false);
    } catch (error) {
      console.error('Error saving clinic:', error);
      alert('Lưu phòng khám thất bại. Vui lòng thử lại.');
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      await api.delete(`/clinics/${selectedClinic.id}`);
      setClinics(clinics.filter((clinic) => clinic.id !== selectedClinic.id));
      setFilteredClinics(filteredClinics.filter((clinic) => clinic.id !== selectedClinic.id));
      setIsDeleteModalOpen(false);
      setSelectedClinic(null);
    } catch (error) {
      console.error('Error deleting clinic:', error);
      alert('Xóa phòng khám thất bại. Vui lòng thử lại.');
    }
  };

  const handleRestore = async (clinic) => {
    try {
      await api.post(`/clinics/${clinic.id}/restore`);
      setClinics(clinics.filter((c) => c.id !== clinic.id));
      setFilteredClinics(filteredClinics.filter((c) => c.id !== clinic.id));
    } catch (error) {
      console.error('Error restoring clinic:', error);
      alert('Khôi phục phòng khám thất bại. Vui lòng thử lại.');
    }
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const safeFilteredClinics = Array.isArray(filteredClinics) ? filteredClinics : [];
  const currentItems = safeFilteredClinics.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(safeFilteredClinics.length / itemsPerPage);

  return (
    <div className="p-6">
      <AdminPageHeader
        title="Quản lý phòng khám"
        description="Quản lý thông tin các phòng khám trong hệ thống"
      />

      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <SearchBar onSearch={handleSearch} placeholder="Tìm kiếm theo tên phòng khám" />
          <select
            value={statusFilter}
            onChange={(e) => handleStatusFilter(e.target.value)}
           className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="active">Đang hoạt động</option>
            <option value="deleted">Đã xóa</option>
          </select>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showDeleted}
              onChange={(e) => setShowDeleted(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">Hiện đã xóa</span>
          </label>
        </div>
        <button
          onClick={handleAddClinic}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          + Thêm phòng khám
        </button>
      </div>

      <ClinicTable clinics={currentItems} onView={handleView} onEdit={handleEdit} onDelete={handleDelete} onRestore={handleRestore} onEditMarkdown={handleEditMarkdown} showDeleted={showDeleted} />

      {totalPages > 1 && (
        <div className="flex justify-between items-center mt-4">
          <div className="text-gray-500">
            Hiển thị {indexOfFirstItem + 1} đến {Math.min(indexOfLastItem, filteredClinics.length)} của{' '}
            {filteredClinics.length} bản ghi
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Trang trước
            </button>
            <span className="px-4 py-2 bg-blue-600 text-white rounded-lg">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Trang sau
            </button>
          </div>
        </div>
      )}

      <ClinicFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSubmit={handleFormSubmit}
        clinic={selectedClinic}
      />

      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteConfirm}
        itemName={selectedClinic?.name || 'phòng khám'}
      />

      <ClinicViewModal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        clinic={selectedClinic}
      />

      <MarkdownEditModal
        isOpen={isMarkdownModalOpen}
        onClose={() => setIsMarkdownModalOpen(false)}
        type="clinic"
        entityId={selectedClinic?.id}
      />
    </div>
  );
}

export default AdminClinics;
