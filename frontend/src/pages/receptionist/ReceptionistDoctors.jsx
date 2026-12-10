import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import api from '../../config/api';
import { TIME_SLOTS } from '../../config/constants';

function ReceptionistDoctors() {
  const { selectedClinicId } = useOutletContext();
  const [doctors, setDoctors] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [timeOptions, setTimeOptions] = useState([]);
  const [timeShiftOptions, setTimeShiftOptions] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);

  const fetchTimeOptions = async () => {
    try {
      const response = await api.get('/allcodes?type=TIME');
      const data = response.data.data?.allcodes || response.data.allcodes || [];
      setTimeOptions(data);
    } catch (error) {
      console.error('Error fetching time options:', error);
    }
  };

  const fetchTimeShifts = async () => {
    try {
      const response = await api.get('/allcodes?type=TIME_SHIFT');
      const data = response.data.data?.allcodes || response.data.allcodes || [];
      setTimeShiftOptions(data);
    } catch (error) {
      console.error('Error fetching time shifts:', error);
    }
  };

  useEffect(() => {
    fetchTimeOptions();
    fetchTimeShifts();
  }, []);

  useEffect(() => {
    if (!selectedClinicId) return;
    const fetchData = async () => {
      try {
        setLoading(true);
        const [doctorsRes, schedulesRes] = await Promise.all([
          api.get(`/reception/doctors?clinicId=${selectedClinicId}`),
          api.get(`/reception/schedules?clinicId=${selectedClinicId}&date=${date}`),
        ]);
        setDoctors(doctorsRes.data.data?.doctors || []);
        setSchedules(schedulesRes.data.data?.schedules || []);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedClinicId, date]);

  const now = new Date();

  const getShiftByTimeType = (timeType) => {
    return timeOptions.find((t) => t.keyMap === timeType)?.valueEn;
  };

  const getShiftLabel = (shiftKey) => {
    return timeShiftOptions.find((s) => s.keyMap === shiftKey)?.valueVi || shiftKey;
  };

  const getRoomNumber = (doctor) => {
    const relation = doctor.doctorRelations?.find(
      (r) => Number(r.clinicId) === Number(selectedClinicId)
    );
    return relation?.roomNumber;
  };

  const getStatus = (date, timeType) => {
    const slot = TIME_SLOTS[timeType];
    if (!slot) return 'Không rõ';
    const [start] = slot.split(' - ');
    const startTime = new Date(`${date}T${start}`);
    const endTime = new Date(`${date}T${slot.split(' - ')[1]}`);
    if (now < startTime) return 'Chưa đến giờ';
    if (now >= startTime && now <= endTime) return 'Đang trực';
    return 'Đã kết thúc';
  };

  const shiftKeys = ['MORNING', 'AFTERNOON', 'EVENING'];

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-4">Bác sĩ & lịch trực</h2>

      <div className="mb-4">
        <label className="text-sm text-gray-700 mr-2">Ngày:</label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm"
        />
      </div>

      {loading ? (
        <p className="text-gray-500">Đang tải...</p>
      ) : (
        <div className="space-y-4">
          {doctors.map((doctor) => {
            const doctorSchedules = schedules.filter((s) => s.doctorId === doctor.id);
            const specialtyNames = doctor.specialties?.map((s) => s.name).join(', ') || 'Chưa cập nhật';

            return (
              <div key={doctor.id} className="bg-white rounded-lg shadow p-4">
                <div className="flex items-center gap-4 mb-3">
                  <img
                    src={doctor.image || '/default-avatar.png'}
                    alt=""
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <h3 className="font-bold text-gray-900">
                      {doctor.positionId === 'POS2' ? 'BS. ' : ''}
                      {doctor.firstName} {doctor.lastName}
                    </h3>
                    <p className="text-sm text-gray-600">{specialtyNames}</p>
                    {getRoomNumber(doctor) && (
                      <p className="text-sm text-blue-700 font-medium">Phòng: {getRoomNumber(doctor)}</p>
                    )}
                  </div>
                </div>

                {doctorSchedules.length === 0 ? (
                  <p className="text-sm text-gray-500">Không có lịch trực.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {shiftKeys.map((shiftKey) => {
                      const shiftSchedules = doctorSchedules.filter(
                        (s) => getShiftByTimeType(s.timeType) === shiftKey
                      );
                      return (
                        <div key={shiftKey} className="border border-gray-200 rounded-lg p-3">
                          <p className="font-semibold text-blue-700 text-sm mb-2">{getShiftLabel(shiftKey)}</p>
                          {shiftSchedules.length === 0 ? (
                            <p className="text-xs text-gray-500">Không có lịch</p>
                          ) : (
                            <div className="space-y-2">
                              {shiftSchedules.map((s) => (
                                <div key={s.id} className="text-sm">
                                  <p className="font-medium">{TIME_SLOTS[s.timeType] || s.timeType}</p>
                                  <p className="text-gray-600 text-xs">{getStatus(s.date, s.timeType)}</p>
                                </div>
                              ))}
                            </div>
                          )}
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
  );
}

export default ReceptionistDoctors;