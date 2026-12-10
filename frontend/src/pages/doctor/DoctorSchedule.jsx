import { useState, useEffect } from 'react';
import api from '../../config/api';
import Pagination from '../../components/shared/Pagination';
import { isPastDate } from '../../utils/formatDate';

function DoctorSchedule() {
  const [schedules, setSchedules] = useState([]);
  const [timeOptions, setTimeOptions] = useState([]);
  const [timeShiftOptions, setTimeShiftOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewSchedule, setViewSchedule] = useState(null);
  const [patients, setPatients] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [editingSchedule, setEditingSchedule] = useState(null);
  const [doctorClinics, setDoctorClinics] = useState([]);
  const [selectedClinicFilter, setSelectedClinicFilter] = useState('');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('');
  const [selectedDateFilter, setSelectedDateFilter] = useState('');
  const [selectedShiftFilter, setSelectedShiftFilter] = useState('');
  const [formData, setFormData] = useState({
    date: '',
    timeTypes: [],
    maxNumber: 10,
    clinicId: '',
  });
  const [selectedShifts, setSelectedShifts] = useState([]);
  const [slotMaxNumbers, setSlotMaxNumbers] = useState({});
  const user = JSON.parse(localStorage.getItem('userInfo')) || {};

  useEffect(() => {
    fetchSchedules();
    fetchTimeOptions();
    fetchTimeShifts();
    fetchDoctorClinics();
  }, []);

  const fetchSchedules = async () => {
    try {
      setLoading(true);
      const doctorId = user.id || user.userId || user.doctorId;
      const response = await api.get('/schedules?doctorId=' + doctorId);
      const data = response.data.data?.schedules || response.data.schedules || response.data || [];
      setSchedules(data);
      setCurrentPage(1);
    } catch (error) {
      console.error('Error fetching schedules:', error);
    } finally {
      setLoading(false);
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

  const fetchDoctorClinics = async () => {
    try {
      const doctorId = user.id || user.userId || user.doctorId;
      const response = await api.get(`/doctor-clinic-specialties/doctor/${doctorId}`);
      const relations = response.data.data?.relations || [];
      const clinics = Array.from(
        new Map(relations.filter((r) => r.clinic).map((r) => [r.clinic.id, r.clinic])).values()
      );
      setDoctorClinics(clinics);
      // Auto-select if only one clinic
      if (clinics.length === 1) {
        setFormData((prev) => ({ ...prev, clinicId: clinics[0].id }));
      }
    } catch (error) {
      console.error('Error fetching doctor clinics:', error);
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
      date: '',
      timeTypes: [],
      maxNumber: 10,
      clinicId: doctorClinics.length === 1 ? doctorClinics[0].id : '',
    });
    setSelectedShifts([]);
    setSlotMaxNumbers({});
    setIsModalOpen(true);
  };

  const handleEditSchedule = (schedule) => {
    if (isPastDate(schedule.date)) {
      alert('Không thể cập nhật lịch của ngày đã qua.');
      return;
    }
    setEditingSchedule(schedule);
    setFormData({
      date: schedule.date,
      timeTypes: [schedule.timeType],
      maxNumber: schedule.maxNumber,
      clinicId: schedule.clinicId || '',
    });
    setSelectedShifts([]);
    setSlotMaxNumbers({});
    setIsModalOpen(true);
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

  const handleDeleteSchedule = async (schedule) => {
    if (schedule.currentNumber > 0) {
      alert('Không thể xóa lịch làm việc vì đã có bệnh nhân đặt lịch. Vui lòng liên hệ admin để được hỗ trợ hủy hoặc điều chỉnh.');
      return;
    }

    if (window.confirm('Bạn có chắc chắn muốn xóa lịch làm việc này không?')) {
      try {
        await api.delete('/schedules/' + schedule.id);
        fetchSchedules();
      } catch (error) {
        console.error('Error deleting schedule:', error);
        alert(error.response?.data?.message || 'Xóa lịch làm việc thất bại');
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
      const doctorId = parseInt(user.id || user.userId || user.doctorId, 10);
      const { timeTypes, clinicId, ...scheduleData } = formData;

      if (isPastDate(formData.date)) {
        alert('Không thể tạo hoặc cập nhật lịch cho ngày đã qua.');
        return;
      }

      if (!editingSchedule && !clinicId) {
        alert('Vui lòng chọn phòng khám');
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
          clinicId: clinicId,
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

        await api.post('/schedules/by-shift', {
          doctorId,
          clinicId,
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
    const year = String(date.getFullYear()).slice(-2);
    return `${day}/${month}/${year}`;
  };

  const getShiftByTimeType = (timeType) => {
    return timeOptions.find((t) => t.keyMap === timeType)?.valueEn;
  };

  const toggleShift = (shiftKey) => {
    setSelectedShifts((prev) => {
      const isSelected = prev.includes(shiftKey);
      if (isSelected) {
        return prev.filter((s) => s !== shiftKey);
      }
      // Auto-fill default maxNumber for available slots of this shift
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

  const isSlotBooked = (timeType) => {
    return (
      formData.date &&
      schedules.some(
        (s) =>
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

  const getTodayString = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const renderTimeSlot = (option) => {
    const isBooked = formData.date && schedules.some(
      (s) =>
        s.date === formData.date &&
        s.timeType === option.keyMap &&
        (!editingSchedule || s.id !== editingSchedule.id)
    );

    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const startTime = option.valueVi?.split(' - ')[0];
    const isPastSlot =
      formData.date &&
      (formData.date < today ||
        (formData.date === today &&
          startTime &&
          new Date(`${formData.date}T${startTime}`) < now));

    const isSelected = formData.timeTypes.includes(option.keyMap);
    const isDisabled = isBooked || isPastSlot;

    return (
      <button
        key={option.id}
        type="button"
        disabled={isDisabled}
        onClick={() => {
          if (isDisabled) return;
          if (editingSchedule) {
            setFormData({ ...formData, timeTypes: isSelected ? [] : [option.keyMap] });
          } else {
            if (isSelected) {
              setFormData({
                ...formData,
                timeTypes: formData.timeTypes.filter(t => t !== option.keyMap)
              });
            } else {
              setFormData({
                ...formData,
                timeTypes: [...formData.timeTypes, option.keyMap]
              });
            }
          }
        }}
        className={`p-3 rounded-lg border-2 transition-all ${
          isDisabled
            ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
            : isSelected
            ? 'border-blue-600 bg-blue-50 text-blue-600 font-medium'
            : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
        }`}
      >
        <div className="text-sm font-medium">{option.valueVi}</div>
      </button>
    );
  };

  const filteredSchedules = schedules.filter((s) => {
    const matchClinic = !selectedClinicFilter || String(s.clinicId) === String(selectedClinicFilter);
    const matchStatus = !selectedStatusFilter || s.status === selectedStatusFilter;
    const matchDate = !selectedDateFilter || s.date === selectedDateFilter;
    const shift = timeOptions.find((t) => t.keyMap === s.timeType)?.valueEn;
    const matchShift = !selectedShiftFilter || shift === selectedShiftFilter;
    return matchClinic && matchStatus && matchDate && matchShift;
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
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Lịch làm việc</h2>
        <button
          onClick={handleAddSchedule}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          + Thêm lịch làm việc
        </button>
      </div>

      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Lọc theo phòng khám:</label>
            <select
              value={selectedClinicFilter}
              onChange={(e) => {
                setSelectedClinicFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Tất cả phòng khám</option>
              {doctorClinics.map((clinic) => (
                <option key={clinic.id} value={clinic.id}>
                  {clinic.name} - {clinic.address}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Lọc theo trạng thái:</label>
            <select
              value={selectedStatusFilter}
              onChange={(e) => {
                setSelectedStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Tất cả trạng thái</option>
              <option value="AVAILABLE">Có thể đặt</option>
              <option value="LOCKED">Đã khóa</option>
              <option value="FULL">Đã đầy</option>
              <option value="EXPIRED">Đã kết thúc</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Lọc theo ngày:</label>
            <input
              type="date"
              value={selectedDateFilter}
              onChange={(e) => {
                setSelectedDateFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Lọc theo ca:</label>
            <select
              value={selectedShiftFilter}
              onChange={(e) => {
                setSelectedShiftFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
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
          <p className="text-gray-500">Chưa có lịch làm việc nào</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">STT</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ngày khám</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Khung giờ</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phòng khám</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Số lượng</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Trạng thái</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Thao tác</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedSchedules.map((schedule, index) => (
                <tr key={schedule.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{(currentPage - 1) * itemsPerPage + index + 1}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{formatDate(schedule.date)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {timeOptions.find(t => t.keyMap === schedule.timeType)?.valueVi || schedule.timeType}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {schedule.clinic?.name || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {schedule.currentNumber || 0} / {schedule.maxNumber || 10}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded ${getScheduleStatus(schedule).color}`}>
                      {getScheduleStatus(schedule).text}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    <button
                      onClick={() => handleViewSchedule(schedule)}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      Xem
                    </button>
                    <button
                      onClick={() => handleEditSchedule(schedule)}
                      className="text-green-600 hover:text-green-900"
                    >
                      Sửa
                    </button>
                    <button
                      onClick={() => handleToggleLock(schedule)}
                      className={schedule.isLocked ? 'text-yellow-600 hover:text-yellow-900' : 'text-orange-600 hover:text-orange-900'}
                    >
                      {schedule.isLocked ? 'Mở khóa' : 'Khóa'}
                    </button>
                    <button
                      onClick={() => handleDeleteSchedule(schedule)}
                      className="text-red-600 hover:text-red-900"
                    >
                      Xóa
                    </button>
                  </td>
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
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-gray-800 mb-4">
              {editingSchedule ? 'Sửa lịch làm việc' : 'Thêm lịch làm việc'}
            </h3>
            <form onSubmit={handleFormSubmit}>
              <div className="space-y-4">
                {doctorClinics.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Phòng khám</label>
                    <select
                      value={formData.clinicId}
                      onChange={(e) => setFormData({ ...formData, clinicId: parseInt(e.target.value) })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                      disabled={doctorClinics.length === 1}
                    >
                      <option value="">-- Chọn phòng khám --</option>
                      {doctorClinics.map((clinic) => (
                        <option key={clinic.id} value={clinic.id}>
                          {clinic.name} - {clinic.address}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Ngày</label>
                  <input
                    type="date"
                    value={formData.date}
                    min={getTodayString()}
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
                      <div className="max-h-80 overflow-y-auto">
                        {timeShiftOptions.map((shift) => {
                          const options = timeOptions.filter((o) => o.valueEn === shift.keyMap);
                          if (options.length === 0) return null;
                          return (
                            <div key={shift.keyMap} className="mb-4">
                              <div className="flex items-center mb-2">
                                <span className="font-medium text-sm mr-2">Ca {shift.valueVi}</span>
                                <div className="flex-1 h-px bg-gray-200"></div>
                              </div>
                              <div className="grid grid-cols-3 gap-2">
                                {options.map((option) => renderTimeSlot(option))}
                              </div>
                            </div>
                          );
                        })}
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
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Chi tiết lịch làm việc</h3>
            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium text-gray-700">Ngày khám:</p>
                <p className="text-sm text-gray-900">{new Date(viewSchedule.date).toLocaleDateString('vi-VN')}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Khung giờ:</p>
                <p className="text-sm text-gray-900">
                  {timeOptions.find(t => t.keyMap === viewSchedule.timeType)?.valueVi || viewSchedule.timeType}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Đã đặt:</p>
                <p className="text-sm text-gray-900">{viewSchedule.currentNumber || 0} / {viewSchedule.maxNumber || 10}</p>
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
                      <li key={idx}>{patient.patientName || patient.firstName + ' ' + patient.lastName}</li>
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

export default DoctorSchedule;
