import { useState, useEffect } from 'react';
import api from '../../config/api';
import Pagination from '../../components/shared/Pagination';

function AdminSchedule() {
  const [schedules, setSchedules] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [availableDoctors, setAvailableDoctors] = useState([]);
  const [timeOptions, setTimeOptions] = useState([]);
  const [timeShiftOptions, setTimeShiftOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewSchedule, setViewSchedule] = useState(null);
  const [patients, setPatients] = useState([]);
  const [selectedDoctorFilter, setSelectedDoctorFilter] = useState('');
  const [selectedDateFilter, setSelectedDateFilter] = useState('');
  const [selectedClinicFilter, setSelectedClinicFilter] = useState('');
  const [selectedSpecialtyFilter, setSelectedSpecialtyFilter] = useState('');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('');
  const [selectedShiftFilter, setSelectedShiftFilter] = useState('');
  const [clinics, setClinics] = useState([]);
  const [availableClinics, setAvailableClinics] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [editingSchedule, setEditingSchedule] = useState(null);
  const [selectedShifts, setSelectedShifts] = useState([]);
  const [slotMaxNumbers, setSlotMaxNumbers] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [formData, setFormData] = useState({
    doctorId: '',
    clinicId: '',
    date: '',
    timeTypes: [],
    maxNumber: 10,
  });

  useEffect(() => {
    fetchDoctors();
    fetchClinics();
    fetchSpecialties();
    fetchTimeOptions();
    fetchTimeShifts();
    fetchSchedules();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
    fetchSchedules();
  }, [selectedDoctorFilter, selectedDateFilter, selectedClinicFilter, selectedSpecialtyFilter, selectedStatusFilter, selectedShiftFilter]);

  // Filter availableDoctors when clinicId changes
  useEffect(() => {
    const fetchDoctorsByClinic = async () => {
      if (formData.clinicId) {
        try {
          // Get doctors that work at selected clinic using doctor-clinic-specialty API
          const response = await api.get(`/doctor-clinic-specialties/clinic/${formData.clinicId}`);
          const relations = response.data.data?.relations || [];
          
          // Extract unique doctor IDs from relations
          const doctorIds = [...new Set(relations.map(r => r.doctorId))];
          
          // Filter doctors by IDs
          const filtered = doctors.filter((doctor) => doctorIds.includes(doctor.id));
          setAvailableDoctors(filtered);
          
          // Reset doctorId if current selection is not in filtered list
          if (formData.doctorId && !filtered.find(d => d.id === parseInt(formData.doctorId))) {
            setFormData(prev => ({ ...prev, doctorId: '' }));
          }
        } catch (error) {
          console.error('Error fetching doctors by clinic:', error);
          setAvailableDoctors(doctors);
        }
      } else {
        setAvailableDoctors(doctors);
      }
    };
    
    fetchDoctorsByClinic();
  }, [formData.clinicId, doctors]);

  // Filter availableClinics when doctorId changes
  useEffect(() => {
    const fetchClinicsByDoctor = async () => {
      if (formData.doctorId) {
        try {
          // Get clinics where the selected doctor works
          const response = await api.get(`/doctor-clinic-specialties/doctor/${formData.doctorId}`);
          const relations = response.data.data?.relations || [];
          
          // Extract unique clinic IDs from relations
          const clinicIds = [...new Set(relations.map(r => r.clinicId))];
          
          // Filter clinics by IDs
          const filtered = clinics.filter((clinic) => clinicIds.includes(clinic.id));
          setAvailableClinics(filtered);
          
          // Reset clinicId if current selection is not in filtered list
          if (formData.clinicId && !filtered.find(c => c.id === parseInt(formData.clinicId))) {
            setFormData(prev => ({ ...prev, clinicId: '' }));
          }
        } catch (error) {
          console.error('Error fetching clinics by doctor:', error);
          setAvailableClinics(clinics);
        }
      } else {
        setAvailableClinics(clinics);
      }
    };
    
    fetchClinicsByDoctor();
  }, [formData.doctorId, clinics]);

  const fetchSchedules = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (selectedDoctorFilter) params.append('doctorId', selectedDoctorFilter);
      if (selectedDateFilter) params.append('date', selectedDateFilter);
      if (selectedClinicFilter) params.append('clinicId', selectedClinicFilter);
      if (selectedSpecialtyFilter) params.append('specialtyId', selectedSpecialtyFilter);

      const response = await api.get(`/schedules?${params.toString()}`);
      const data = response.data.data?.schedules || response.data.schedules || response.data || [];
      setSchedules(data);
      setCurrentPage(1);
    } catch (error) {
      console.error('Error fetching schedules:', error);
      alert('Lấy danh sách lịch khám thất bại');
    } finally {
      setLoading(false);
    }
  };

  const fetchDoctors = async () => {
    try {
      const response = await api.get('/users/doctors');
      const data = response.data.data?.doctors || response.data.doctors || response.data || [];
      setDoctors(data);
    } catch (error) {
      console.error('Error fetching doctors:', error);
    }
  };

  const fetchClinics = async () => {
    try {
      const response = await api.get('/clinics');
      const data = response.data.data?.clinics || response.data.clinics || response.data || [];
      setClinics(data);
    } catch (error) {
      console.error('Error fetching clinics:', error);
    }
  };

  const fetchSpecialties = async () => {
    try {
      const response = await api.get('/specialties');
      const data = response.data.data?.specialties || response.data.specialties || response.data || [];
      setSpecialties(data);
    } catch (error) {
      console.error('Error fetching specialties:', error);
    }
  };

  const fetchTimeOptions = async () => {
    try {
      const response = await api.get('/allcodes?type=TIME');
      const data = response.data.data?.allcodes || response.data.allcodes || response.data || [];
      setTimeOptions(data);
    } catch (error) {
      console.error('Error fetching time options:', error);
    }
  };

  const fetchTimeShifts = async () => {
    try {
      const response = await api.get('/allcodes?type=TIME_SHIFT');
      const data = response.data.data?.allcodes || response.data.allcodes || response.data || [];
      setTimeShiftOptions(data);
    } catch (error) {
      console.error('Error fetching time shifts:', error);
    }
  };

  const getScheduleStatus = (schedule) => {
    const status = schedule.status || 'AVAILABLE';
    const statusMap = {
      AVAILABLE: { text: 'Có thể đặt', color: 'bg-green-100 text-green-800' },
      LOCKED: { text: 'Đã khóa', color: 'bg-yellow-100 text-yellow-800' },
      FULL: { text: 'Đã đầy', color: 'bg-red-100 text-red-800' },
      EXPIRED: { text: 'Đã kết thúc', color: 'bg-gray-100 text-gray-800' },
    };
    return statusMap[status] || { text: 'Không xác định', color: 'bg-gray-100 text-gray-800' };
  };

  const handleAddSchedule = () => {
    setEditingSchedule(null);
    setFormData({
      doctorId: '',
      clinicId: '',
      date: '',
      timeTypes: [],
      maxNumber: 10,
    });
    setSelectedShifts([]);
    setSlotMaxNumbers({});
    setAvailableDoctors(doctors);
    setAvailableClinics(clinics);
    setIsModalOpen(true);
  };

  const handleEditSchedule = (schedule) => {
    setEditingSchedule(schedule);
    setFormData({
      doctorId: schedule.doctorId,
      clinicId: schedule.clinicId || '',
      date: schedule.date,
      timeTypes: [schedule.timeType],
      maxNumber: schedule.maxNumber,
    });
    setSelectedShifts([]);
    setSlotMaxNumbers({});
    setIsModalOpen(true);
  };

  const handleDeleteSchedule = async (schedule) => {
    const message = schedule.currentNumber > 0
      ? `Lịch này đã có ${schedule.currentNumber} bệnh nhân đặt. Xóa sẽ hủy tất cả các lịch hẹn liên quan. Bạn có chắc chắn muốn xóa?`
      : 'Bạn có chắc chắn muốn xóa lịch làm việc này không?';

    if (window.confirm(message)) {
      try {
        await api.delete('/schedules/' + schedule.id);
        fetchSchedules();
      } catch (error) {
        console.error('Error deleting schedule:', error);
        alert(error.response?.data?.message || 'Xóa lịch làm việc thất bại');
      }
    }
  };

  const handleToggleLock = async (schedule) => {
    const action = schedule.isLocked ? 'Mở khóa' : 'Khóa';
    if (window.confirm(`${action} lịch khám này?`)) {
      try {
        await api.patch('/schedules/' + schedule.id, { isLocked: !schedule.isLocked });
        fetchSchedules();
      } catch (error) {
        console.error('Error toggling lock:', error);
        alert(error.response?.data?.message || `${action} lịch thất bại`);
      }
    }
  };

  const handleViewSchedule = async (schedule) => {
    setViewSchedule(schedule);
    setIsViewModalOpen(true);
    try {
      const response = await api.get('/bookings/by-schedule?scheduleId=' + schedule.id);
      const data = response.data.data?.bookings || response.data.bookings || response.data || [];
      setPatients(data);
    } catch (error) {
      console.error('Error fetching patients:', error);
      setPatients([]);
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    try {
      const { timeTypes, clinicId, ...scheduleData } = formData;
      const doctorId = parseInt(scheduleData.doctorId, 10);
      const clinicIdNumber = parseInt(clinicId, 10);

      if (!doctorId) {
        alert('Vui lòng chọn bác sĩ');
        return;
      }

      if (editingSchedule) {
        if (timeTypes.length === 0) {
          alert('Vui lòng chọn ít nhất một khung giờ');
          return;
        }
        if (timeTypes.length > 1) {
          alert('Chỉ được chọn một khung giờ khi sửa lịch');
          return;
        }
        await api.patch('/schedules/' + editingSchedule.id, {
          maxNumber: scheduleData.maxNumber,
          timeType: timeTypes[0],
          clinicId: clinicIdNumber,
        });
      } else {
        const slots = Object.entries(slotMaxNumbers)
          .filter(([timeType, maxNumber]) => {
            const shift = getShiftByTimeType(timeType);
            return (
              selectedShifts.includes(shift) &&
              !isSlotBooked(timeType) &&
              !isSlotPast(timeType) &&
              Number(maxNumber) > 0
            );
          })
          .map(([timeType, maxNumber]) => ({ timeType, maxNumber: Number(maxNumber) }));

        if (slots.length === 0) {
          alert('Vui lòng chọn ít nhất một ca và khung giờ hợp lệ');
          return;
        }

        if (!clinicIdNumber) {
          alert('Vui lòng chọn phòng khám');
          return;
        }

        await api.post('/schedules/by-shift', {
          doctorId,
          clinicId: clinicIdNumber,
          date: formData.date,
          slots,
        });
      }

      setIsModalOpen(false);
      fetchSchedules();
    } catch (error) {
      console.error('Error saving schedule:', error);
      alert(error.response?.data?.message || 'Lưu lịch làm việc thất bại');
    }
  };

  const getDayOfWeek = (dateString) => {
    const days = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
    const date = new Date(dateString);
    return days[date.getDay()];
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = String(date.getFullYear());
    return `${day}/${month}/${year}`;
  };

  const getDoctorName = (doctorId) => {
    const doctor = doctors.find((d) => String(d.id) === String(doctorId));
    return doctor ? `BS. ${doctor.firstName} ${doctor.lastName}` : 'Không xác định';
  };

  const getShiftByTimeType = (timeType) => {
    return timeOptions.find((t) => t.keyMap === timeType)?.valueEn;
  };

  const getTodayString = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const isSlotBooked = (timeType) => {
    const doctorId = parseInt(formData.doctorId, 10);
    return (
      formData.date &&
      doctorId &&
      schedules.some(
        (s) =>
          s.doctorId === doctorId &&
          s.date === formData.date &&
          s.timeType === timeType &&
          (!editingSchedule || s.id !== editingSchedule.id)
      )
    );
  };

  const isSlotPast = (timeType) => {
    const option = timeOptions.find((t) => t.keyMap === timeType);
    if (!option || !formData.date) return false;
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const startTime = option.valueVi?.split(' - ')[0];
    return (
      formData.date < today ||
      (formData.date === today &&
        startTime &&
        new Date(`${formData.date}T${startTime}`) < now)
    );
  };

  const toggleShift = (shiftKey) => {
    setSelectedShifts((prev) => {
      const isSelected = prev.includes(shiftKey);
      if (isSelected) {
        return prev.filter((s) => s !== shiftKey);
      }
      const shiftOptions = timeOptions.filter((o) => o.valueEn === shiftKey);
      setSlotMaxNumbers((prevMap) => {
        const next = { ...prevMap };
        shiftOptions.forEach((o) => {
          if (next[o.keyMap] === undefined && !isSlotBooked(o.keyMap) && !isSlotPast(o.keyMap)) {
            next[o.keyMap] = 5;
          }
        });
        return next;
      });
      return [...prev, shiftKey];
    });
  };

  const filteredSchedules = schedules.filter((schedule) => {
    const status = schedule.status || 'AVAILABLE';
    let matchStatus = true;
    if (selectedStatusFilter) {
      switch (selectedStatusFilter) {
        case 'available':
          matchStatus = status === 'AVAILABLE';
          break;
        case 'locked':
          matchStatus = status === 'LOCKED';
          break;
        case 'full':
          matchStatus = status === 'FULL';
          break;
        case 'ended':
          matchStatus = status === 'EXPIRED';
          break;
        default:
          matchStatus = true;
      }
    }
    const shift = timeOptions.find((t) => t.keyMap === schedule.timeType)?.valueEn;
    const matchShift = !selectedShiftFilter || shift === selectedShiftFilter;
    return matchStatus && matchShift;
  });

  const totalPages = Math.ceil(filteredSchedules.length / itemsPerPage);
  const paginatedSchedules = filteredSchedules.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64">Đang tải...</div>;
  }

  return (
    <div className="pt-6">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6 gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Quản lý lịch khám</h2>
        <button
          onClick={handleAddSchedule}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors mr-2"
        >
          + Tạo lịch khám
        </button>
      </div>

      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Lọc theo bác sĩ</label>
            <select
              value={selectedDoctorFilter}
              onChange={(e) => setSelectedDoctorFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Tất cả bác sĩ</option>
              {doctors.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>
                  BS. {doctor.firstName} {doctor.lastName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Lọc theo ngày</label>
            <input
              type="date"
              value={selectedDateFilter}
              onChange={(e) => setSelectedDateFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Lọc theo phòng khám</label>
            <select
              value={selectedClinicFilter}
              onChange={(e) => setSelectedClinicFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Tất cả phòng khám</option>
              {clinics.map((clinic) => (
                <option key={clinic.id} value={clinic.id}>
                  {clinic.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Lọc theo chuyên khoa</label>
            <select
              value={selectedSpecialtyFilter}
              onChange={(e) => setSelectedSpecialtyFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Tất cả chuyên khoa</option>
              {specialties.map((specialty) => (
                <option key={specialty.id} value={specialty.id}>
                  {specialty.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Lọc theo trạng thái</label>
            <select
              value={selectedStatusFilter}
              onChange={(e) => setSelectedStatusFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Tất cả trạng thái</option>
              <option value="available">Có thể đặt</option>
              <option value="locked">Đã khóa</option>
              <option value="full">Đã đầy</option>
              <option value="ended">Đã kết thúc</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Lọc theo ca</label>
            <select
              value={selectedShiftFilter}
              onChange={(e) => setSelectedShiftFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Tất cả ca</option>
              {timeShiftOptions.map((shift) => (
                <option key={shift.keyMap} value={shift.keyMap}>
                  {shift.valueVi}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {filteredSchedules.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <p className="text-gray-500">Chưa có lịch khám nào</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">STT</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bác sĩ</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ngày khám</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Khung giờ</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Số lượng</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Trạng thái</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Thao tác</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedSchedules.map((schedule, index) => (
                <tr key={schedule.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{(currentPage - 1) * itemsPerPage + index + 1}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                    {schedule.scheduleDoctor ? `BS. ${schedule.scheduleDoctor.firstName} ${schedule.scheduleDoctor.lastName}` : getDoctorName(schedule.doctorId)}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatDate(schedule.date)} ({getDayOfWeek(schedule.date)})
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                    {timeOptions.find((t) => t.keyMap === schedule.timeType)?.valueVi || schedule.timeType}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                    {schedule.currentNumber || 0} / {schedule.maxNumber || 10}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded ${getScheduleStatus(schedule).color}`}>
                      {getScheduleStatus(schedule).text}
                    </span>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    <button onClick={() => handleViewSchedule(schedule)} className="text-blue-600 hover:text-blue-900">
                      Xem
                    </button>
                    <button onClick={() => handleEditSchedule(schedule)} className="text-green-600 hover:text-green-900">
                      Sửa
                    </button>
                    <button
                      onClick={() => handleToggleLock(schedule)}
                      className={schedule.isLocked ? 'text-yellow-600 hover:text-yellow-900' : 'text-orange-600 hover:text-orange-900'}
                    >
                      {schedule.isLocked ? 'Mở khóa' : 'Khóa'}
                    </button>
                    <button onClick={() => handleDeleteSchedule(schedule)} className="text-red-600 hover:text-red-900">
                      Xóa
                    </button>
                  </td>
                </tr>
              ))}
              {paginatedSchedules.length < itemsPerPage &&
                Array.from({ length: itemsPerPage - paginatedSchedules.length }).map((_, index) => (
                  <tr key={`empty-${index}`} className="h-16">
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">&nbsp;</td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">&nbsp;</td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">&nbsp;</td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">&nbsp;</td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">&nbsp;</td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">&nbsp;</td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">&nbsp;</td>
                  </tr>
                ))}
            </tbody>
          </table>
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            totalItems={filteredSchedules.length}
            itemsPerPage={itemsPerPage}
          />
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-xl font-bold text-gray-800 mb-4">
              {editingSchedule ? 'Sửa lịch khám' : 'Tạo lịch khám'}
            </h3>
            <form onSubmit={handleFormSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Bác sĩ</label>
                  <select
                    value={formData.doctorId}
                    onChange={(e) => setFormData({ ...formData, doctorId: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    disabled={editingSchedule !== null}
                    required
                  >
                    <option value="">Chọn bác sĩ</option>
                    {availableDoctors.map((doctor) => (
                      <option key={doctor.id} value={doctor.id}>
                        BS. {doctor.firstName} {doctor.lastName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phòng khám</label>
                  <select
                    value={formData.clinicId}
                    onChange={(e) => setFormData({ ...formData, clinicId: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Chọn phòng khám</option>
                    {availableClinics.map((clinic) => (
                      <option key={clinic.id} value={clinic.id}>
                        {clinic.name} - {clinic.address}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Ngày</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    disabled={editingSchedule !== null}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {editingSchedule ? 'Khung giờ' : 'Ca làm việc'}
                  </label>
                  {editingSchedule ? (
                    <>
                      <div className="max-h-60 overflow-y-auto">
                        <div className="grid grid-cols-3 gap-2">
                          {timeOptions.map((option) => {
                            const isSelected = formData.timeTypes.includes(option.keyMap);
                            return (
                              <button
                                key={option.id}
                                type="button"
                                onClick={() => setFormData({ ...formData, timeTypes: isSelected ? [] : [option.keyMap] })}
                                className={`p-3 rounded-lg border-2 transition-all ${
                                  isSelected
                                    ? 'border-blue-600 bg-blue-50 text-blue-600 font-medium'
                                    : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                                }`}
                              >
                                <div className="text-sm font-medium">{option.valueVi}</div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      {formData.timeTypes.length > 0 && (
                        <p className="text-sm text-gray-500 mt-2">
                          Đã chọn {formData.timeTypes.length} khung giờ
                        </p>
                      )}
                      <div className="mt-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Số lượng tối đa</label>
                        <input
                          type="number"
                          value={formData.maxNumber}
                          onChange={(e) => setFormData({ ...formData, maxNumber: parseInt(e.target.value) })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          min="1"
                          required
                          onInvalid={(e) => e.target.setCustomValidity('Vui lòng nhập số lượng bệnh nhân lớn hơn 1')}
                          onInput={(e) => e.target.setCustomValidity('')}
                        />
                      </div>
                    </>
                  ) : (
                    <div className="max-h-80 overflow-y-auto space-y-4">
                      {timeShiftOptions.map((shift) => {
                        const shiftOptions = timeOptions.filter((o) => o.valueEn === shift.keyMap);
                        if (shiftOptions.length === 0) return null;
                        const isShiftChecked = selectedShifts.includes(shift.keyMap);
                        const allSlotsBooked = shiftOptions.every((o) => isSlotBooked(o.keyMap) || isSlotPast(o.keyMap));
                        return (
                          <div key={shift.keyMap}>
                            <label className={`flex items-center gap-2 mb-2 ${allSlotsBooked ? 'text-gray-400' : ''}`}>
                              <input
                                type="checkbox"
                                checked={isShiftChecked}
                                disabled={allSlotsBooked}
                                onChange={() => toggleShift(shift.keyMap)}
                                className="rounded border-gray-300"
                              />
                              <span className="font-medium text-sm">Ca {shift.valueVi}</span>
                            </label>
                            {isShiftChecked && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-6">
                                {shiftOptions.map((option) => {
                                  const disabled = isSlotBooked(option.keyMap) || isSlotPast(option.keyMap);
                                  return (
                                    <div
                                      key={option.keyMap}
                                      className={`flex items-center gap-2 p-2 border rounded-lg ${
                                        disabled ? 'bg-gray-100 text-gray-400' : 'bg-white'
                                      }`}
                                    >
                                      <span className="flex-1 text-sm">{option.valueVi}</span>
                                      <input
                                        type="number"
                                        min="1"
                                        disabled={disabled}
                                        value={slotMaxNumbers[option.keyMap] || ''}
                                        onChange={(e) =>
                                          setSlotMaxNumbers({
                                            ...slotMaxNumbers,
                                            [option.keyMap]: e.target.value,
                                          })
                                        }
                                        className="w-20 px-2 py-1 border rounded text-sm disabled:bg-gray-100"
                                        onInvalid={(e) => e.target.setCustomValidity('Vui lòng nhập số lượng bệnh nhân lớn hơn 1')}
                                        onInput={(e) => e.target.setCustomValidity('')}
                                      />
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex gap-4 mt-6">
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Lưu
                </button>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Hủy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Modal */}
      {isViewModalOpen && viewSchedule && (
        <div className="fixed inset-0 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Chi tiết lịch khám</h3>
            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium text-gray-700">Bác sĩ:</p>
                <p className="text-sm text-gray-900">
                  {viewSchedule.scheduleDoctor ? `BS. ${viewSchedule.scheduleDoctor.firstName} ${viewSchedule.scheduleDoctor.lastName}` : getDoctorName(viewSchedule.doctorId)}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Phòng khám:</p>
                <p className="text-sm text-gray-900">
                  {viewSchedule.clinic ? `${viewSchedule.clinic.name} - ${viewSchedule.clinic.address}` : 'Chưa gán phòng khám'}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Ngày khám:</p>
                <p className="text-sm text-gray-900">{new Date(viewSchedule.date).toLocaleDateString('vi-VN')}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Khung giờ:</p>
                <p className="text-sm text-gray-900">
                  {timeOptions.find((t) => t.keyMap === viewSchedule.timeType)?.valueVi || viewSchedule.timeType}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Đã đặt:</p>
                <p className="text-sm text-gray-900">
                  {viewSchedule.currentNumber || 0} / {viewSchedule.maxNumber || 10}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Trạng thái:</p>
                <p className="text-sm text-gray-900">
                  {viewSchedule.isLocked ? 'Đã khóa (không thể đặt lịch)' : 'Đang mở (có thể đặt lịch)'}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Danh sách bệnh nhân:</p>
                {patients.length === 0 ? (
                  <p className="text-sm text-gray-500">Chưa có bệnh nhân đặt lịch</p>
                ) : (
                  <ul className="text-sm text-gray-900 list-disc list-inside">
                    {patients.map((patient, idx) => (
                      <li key={idx}>{patient.patientName || `${patient.firstName || ''} ${patient.lastName || ''}`.trim()}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => setIsViewModalOpen(false)}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminSchedule;
