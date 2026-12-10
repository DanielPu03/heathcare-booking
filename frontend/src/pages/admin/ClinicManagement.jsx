import { useState, useEffect } from 'react';
import SearchBar from '../../components/admin/SearchBar';
import ClinicTable from '../../components/admin/ClinicTable';
import ClinicFormModal from '../../components/admin/ClinicFormModal';
import ClinicViewModal from '../../components/admin/ClinicViewModal';
import DeleteConfirmModal from '../../components/admin/DeleteConfirmModal';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import api from '../../config/api';

function ClinicManagement() {
  const [clinics, setClinics] = useState([]);
  const [filteredClinics, setFilteredClinics] = useState(clinics);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedClinic, setSelectedClinic] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showDeleted, setShowDeleted] = useState(false);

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
    const filtered = clinics.filter((clinic) =>
      clinic.name.toLowerCase().includes(term.toLowerCase())
    );
    setFilteredClinics(filtered);
    setCurrentPage(1);
  };

  const handleView = async (clinic) => {
    console.log('handleView called with clinic:', clinic);
    try {
      console.log('Fetching clinic with ID:', clinic.id);
      const response = await api.get(`/clinics/${clinic.id}`, {
        params: { includeMarkdowns: true }
      });
      const clinicDetail = response.data.data?.clinic || response.data.clinic || response.data;
      console.log('Clinic detail from API:', clinicDetail);
      setSelectedClinic(clinicDetail);
      setIsViewModalOpen(true);
    } catch (error) {
      console.error('Error fetching clinic details:', error);
      // Fallback to original clinic object if API fails
      console.log('Using fallback clinic object:', clinic);
      setSelectedClinic(clinic);
      setIsViewModalOpen(true);
    }
  };

  const handleEdit = async (clinic) => {
    try {
      const response = await api.get(`/clinics/${clinic.id}`);
      const clinicDetail = response.data.data?.clinic || response.data.clinic || response.data;
      
      // Fetch markdowns separately
      const markdownResponse = await api.get(`/markdowns/clinic/${clinic.id}`);
      const markdownData = markdownResponse.data.data?.markdown || markdownResponse.data.markdown || null;
      const markdowns = markdownData ? [markdownData] : [];
      
      setSelectedClinic({ ...clinicDetail, markdowns });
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

  const handleFormSubmit = async (data, hasFile) => {
    try {
      let clinicId = selectedClinic?.id;

      // Extract markdown data
      const markdownData = {
        description: data.markdownDescription || data.get?.('markdownDescription'),
        contentMarkdown: data.contentMarkdown || data.get?.('contentMarkdown'),
        contentHTML: data.contentHTML || data.get?.('contentHTML'),
      };

      // Extract schedules data
      let schedulesData = [];
      if (hasFile) {
        const schedulesStr = data.get('schedules');
        if (schedulesStr) {
          schedulesData = JSON.parse(schedulesStr);
        }
      } else {
        schedulesData = data.schedules || [];
      }

      if (hasFile) {
        // Send FormData with image to /image endpoint
        const formDataToSend = new FormData();
        formDataToSend.append('clinicImage', data.get('image'));
        formDataToSend.append('name', data.get('name'));
        formDataToSend.append('address', data.get('address'));
        formDataToSend.append('description', data.get('description'));

        if (selectedClinic) {
          // Update existing clinic with image
          const response = await api.patch(`/clinics/${selectedClinic.id}/image`, formDataToSend, {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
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
          // Create new clinic with image
          const response = await api.post('/clinics', formDataToSend, {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          });
          const newClinic = response.data.data?.clinic || response.data.clinic || response.data;
          clinicId = newClinic.id;
          setClinics([...clinics, newClinic]);
          setFilteredClinics([...filteredClinics, newClinic]);
        }
      } else {
        // Send JSON data without image (URL input)
        const dataToSend = {
          name: data.name,
          address: data.address,
          description: data.description,
        };
        if (data.image && data.image.trim() !== '') {
          dataToSend.image = data.image;
        }

        if (selectedClinic) {
          const response = await api.patch(`/clinics/${selectedClinic.id}`, dataToSend);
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
          const response = await api.post('/clinics', dataToSend);
          const newClinic = response.data.data?.clinic || response.data.clinic || response.data;
          clinicId = newClinic.id;
          setClinics([...clinics, newClinic]);
          setFilteredClinics([...filteredClinics, newClinic]);
        }
      }

      // Handle markdown separately
      if (markdownData.contentMarkdown || markdownData.description) {
        try {
          // Check if markdown already exists for this clinic
          const existingMarkdowns = selectedClinic?.markdowns || [];
          const existingMarkdown = existingMarkdowns.length > 0 ? existingMarkdowns[0] : null;
          
          const markdownPayload = {
            clinicId: clinicId,
            description: markdownData.description,
            contentMarkdown: markdownData.contentMarkdown,
            contentHTML: markdownData.contentHTML,
          };
          console.log('Saving markdown:', markdownPayload);
          
          if (existingMarkdown) {
            // Update existing markdown
            await api.patch(`/markdowns/${existingMarkdown.id}`, markdownPayload);
            console.log('Markdown updated successfully');
          } else {
            // Create new markdown
            await api.post('/markdowns', markdownPayload);
            console.log('Markdown saved successfully');
          }
        } catch (markdownError) {
          console.error('Error saving markdown:', markdownError);
        }
      }

      // Handle schedules
      if (schedulesData.length > 0) {
        try {
          await api.patch(`/clinic-schedules/clinic/${clinicId}`, { schedules: schedulesData });
          console.log('Schedules saved successfully');
        } catch (scheduleError) {
          console.error('Error saving schedules:', scheduleError);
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

  // Pagination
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

      {/* Toolbar */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <SearchBar onSearch={handleSearch} placeholder="Tìm kiếm theo tên phòng khám" />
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

      {/* Table */}
      <ClinicTable clinics={currentItems} onView={handleView} onEdit={handleEdit} onDelete={handleDelete} onRestore={handleRestore} showDeleted={showDeleted} />

      {/* Pagination */}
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

      {/* Form Modal */}
      <ClinicFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSubmit={handleFormSubmit}
        clinic={selectedClinic}
      />

      {/* Delete Confirm Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteConfirm}
        itemName={selectedClinic?.name || 'phòng khám'}
      />

      {/* View Modal */}
      <ClinicViewModal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        clinic={selectedClinic}
      />
    </div>
  );
}

export default ClinicManagement;
