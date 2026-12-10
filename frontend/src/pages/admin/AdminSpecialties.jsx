import { useState, useEffect } from 'react';
import SearchBar from '../../components/admin/SearchBar';
import SpecialtyTable from '../../components/admin/SpecialtyTable';
import SpecialtyFormModal from '../../components/admin/SpecialtyFormModal';
import SpecialtyViewModal from '../../components/admin/SpecialtyViewModal';
import DeleteConfirmModal from '../../components/admin/DeleteConfirmModal';
import MarkdownEditModal from '../../components/admin/MarkdownEditModal';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import api from '../../config/api';

function AdminSpecialties() {
  const [specialties, setSpecialties] = useState([]);
  const [filteredSpecialties, setFilteredSpecialties] = useState(specialties);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isMarkdownModalOpen, setIsMarkdownModalOpen] = useState(false);
  const [selectedSpecialty, setSelectedSpecialty] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showDeleted, setShowDeleted] = useState(false);

  useEffect(() => {
    const fetchSpecialties = async () => {
      try {
        const response = await api.get('/specialties', {
          params: { includeDeleted: showDeleted }
        });
        const specialtiesData = response.data.data?.specialties || response.data.specialties || response.data.data || [];
        setSpecialties(specialtiesData);
        setFilteredSpecialties(specialtiesData);
      } catch (error) {
        console.error('Error fetching specialties:', error);
        alert('Lấy danh sách chuyên khoa thất bại. Vui lòng thử lại.');
      }
    };
    fetchSpecialties();
  }, [showDeleted]);

  const handleSearch = (term) => {
    setSearchTerm(term);
    const filtered = specialties.filter((specialty) =>
      specialty.name.toLowerCase().includes(term.toLowerCase())
    );
    setFilteredSpecialties(filtered);
    setCurrentPage(1);
  };

  const handleView = async (specialty) => {
    try {
      const response = await api.get(`/specialties/${specialty.id}`);
      const specialtyDetail = response.data.data?.specialty || response.data.specialty || response.data;
      setSelectedSpecialty(specialtyDetail);
      setIsViewModalOpen(true);
    } catch (error) {
      console.error('Error fetching specialty details:', error);
      setSelectedSpecialty(specialty);
      setIsViewModalOpen(true);
    }
  };

  const handleEdit = async (specialty) => {
    try {
      const response = await api.get(`/specialties/${specialty.id}`);
      const specialtyDetail = response.data.data?.specialty || response.data.specialty || response.data;
      setSelectedSpecialty(specialtyDetail);
      setIsFormModalOpen(true);
    } catch (error) {
      console.error('Error fetching specialty details:', error);
      setSelectedSpecialty(specialty);
      setIsFormModalOpen(true);
    }
  };

  const handleDelete = (specialty) => {
    setSelectedSpecialty(specialty);
    setIsDeleteModalOpen(true);
  };

  const handleAddSpecialty = () => {
    setSelectedSpecialty(null);
    setIsFormModalOpen(true);
  };

  const handleEditMarkdown = (specialty) => {
    setSelectedSpecialty(specialty);
    setIsMarkdownModalOpen(true);
  };

  const handleFormSubmit = async (data, hasFile) => {
    try {
      let specialtyId = selectedSpecialty?.id;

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
        formDataToSend.append('description', data.get('description'));

        if (selectedSpecialty) {
          const response = await api.patch(`/specialties/${selectedSpecialty.id}`, formDataToSend, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
          const updatedSpecialty = response.data.data?.specialty || response.data.specialty || response.data;
          setSpecialties(
            specialties.map((specialty) =>
              specialty.id === selectedSpecialty.id ? updatedSpecialty : specialty
            )
          );
          setFilteredSpecialties(
            filteredSpecialties.map((specialty) =>
              specialty.id === selectedSpecialty.id ? updatedSpecialty : specialty
            )
          );
        } else {
          const response = await api.post('/specialties', formDataToSend, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
          const newSpecialty = response.data.data?.specialty || response.data.specialty || response.data;
          specialtyId = newSpecialty.id;
          setSpecialties([...specialties, newSpecialty]);
          setFilteredSpecialties([...filteredSpecialties, newSpecialty]);
        }
      } else {
        const dataToSend = {
          name: data.name,
          description: data.description,
        };
        if (data.image && data.image.trim() !== '') {
          dataToSend.image = data.image;
        }
        if (data.status) {
          dataToSend.status = data.status;
        }

        if (selectedSpecialty) {
          const response = await api.patch(`/specialties/${selectedSpecialty.id}`, dataToSend, {
            headers: { 'Content-Type': 'application/json' },
          });
          const updatedSpecialty = response.data.data?.specialty || response.data.specialty || response.data;
          setSpecialties(
            specialties.map((specialty) =>
              specialty.id === selectedSpecialty.id ? updatedSpecialty : specialty
            )
          );
          setFilteredSpecialties(
            filteredSpecialties.map((specialty) =>
              specialty.id === selectedSpecialty.id ? updatedSpecialty : specialty
            )
          );
        } else {
          const response = await api.post('/specialties', dataToSend, {
            headers: { 'Content-Type': 'application/json' },
          });
          const newSpecialty = response.data.data?.specialty || response.data.specialty || response.data;
          specialtyId = newSpecialty.id;
          setSpecialties([...specialties, newSpecialty]);
          setFilteredSpecialties([...filteredSpecialties, newSpecialty]);
        }
      }

      // Handle markdown separately
      if (markdownData.contentMarkdown || markdownData.description) {
        try {
          const markdownPayload = {
            specialtyId: specialtyId,
            description: markdownData.description,
            contentMarkdown: markdownData.contentMarkdown,
            contentHTML: markdownData.contentHTML,
          };
          await api.post('/markdowns', markdownPayload);
        } catch (markdownError) {
          console.error('Error saving markdown:', markdownError);
        }
      }

      setIsFormModalOpen(false);
    } catch (error) {
      console.error('Error saving specialty:', error);
      console.error('Error response data:', error.response?.data);
      console.error('Error response status:', error.response?.status);
      alert('Lưu chuyên khoa thất bại. Vui lòng thử lại.');
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      await api.delete(`/specialties/${selectedSpecialty.id}`);
      setSpecialties(specialties.filter((specialty) => specialty.id !== selectedSpecialty.id));
      setFilteredSpecialties(filteredSpecialties.filter((specialty) => specialty.id !== selectedSpecialty.id));
      setIsDeleteModalOpen(false);
      setSelectedSpecialty(null);
    } catch (error) {
      console.error('Error deleting specialty:', error);
      alert('Xóa chuyên khoa thất bại. Vui lòng thử lại.');
    }
  };

  const handleRestore = async (specialty) => {
    try {
      await api.post(`/specialties/${specialty.id}/restore`);
      setSpecialties(specialties.filter((s) => s.id !== specialty.id));
      setFilteredSpecialties(filteredSpecialties.filter((s) => s.id !== specialty.id));
    } catch (error) {
      console.error('Error restoring specialty:', error);
      alert('Khôi phục chuyên khoa thất bại. Vui lòng thử lại.');
    }
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const safeFilteredSpecialties = Array.isArray(filteredSpecialties) ? filteredSpecialties : [];
  const currentItems = safeFilteredSpecialties.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(safeFilteredSpecialties.length / itemsPerPage);

  return (
    <div className="p-6">
      <AdminPageHeader
        title="Quản lý chuyên khoa"
        description="Quản lý thông tin các chuyên khoa trong hệ thống"
      />

      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <SearchBar onSearch={handleSearch} placeholder="Tìm kiếm theo tên chuyên khoa" />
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
          onClick={handleAddSpecialty}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          + Thêm chuyên khoa
        </button>
      </div>

      <SpecialtyTable specialties={currentItems} onView={handleView} onEdit={handleEdit} onDelete={handleDelete} onRestore={handleRestore} onEditMarkdown={handleEditMarkdown} showDeleted={showDeleted} />

      {totalPages > 1 && (
        <div className="flex justify-between items-center mt-4">
          <div className="text-gray-500">
            Hiển thị {indexOfFirstItem + 1} đến {Math.min(indexOfLastItem, filteredSpecialties.length)} của{' '}
            {filteredSpecialties.length} bản ghi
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

      <SpecialtyFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSubmit={handleFormSubmit}
        specialty={selectedSpecialty}
      />

      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteConfirm}
        itemName={selectedSpecialty?.name || 'chuyên khoa'}
      />

      <SpecialtyViewModal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        specialty={selectedSpecialty}
      />

      <MarkdownEditModal
        isOpen={isMarkdownModalOpen}
        onClose={() => setIsMarkdownModalOpen(false)}
        type="specialty"
        entityId={selectedSpecialty?.id}
      />
    </div>
  );
}

export default AdminSpecialties;
