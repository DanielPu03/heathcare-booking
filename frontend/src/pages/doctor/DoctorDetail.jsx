import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import api from '../../config/api';
import { useAuth } from '../../hooks/useAuth';
import { isPastDate } from '../../utils/formatDate';

function DoctorDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const [doctor, setDoctor] = useState(null);
  const [markdown, setMarkdown] = useState(null);
  const [loading, setLoading] = useState(true);
  const [prices, setPrices] = useState([]);
  const [positions, setPositions] = useState([]);
  const [timeOptions, setTimeOptions] = useState([]);
  const [timeShiftOptions, setTimeShiftOptions] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [doctorClinics, setDoctorClinics] = useState([]);
  const [selectedClinicId, setSelectedClinicId] = useState(null);
  const [doctorSpecialties, setDoctorSpecialties] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState({ averageRating: 0, totalReviews: 0 });
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const bookingSectionRef = useRef(null);

  useEffect(() => {
    fetchDoctor();
    fetchPrices();
    fetchPositions();
    fetchTimeOptions();
    fetchTimeShifts();
    fetchMarkdown();
    fetchDoctorSpecialties();
    fetchReviews();
    fetchAverageRating();
    const days = getNext7Days();
    if (days.length > 0) {
      setSelectedDate(days[0]);
    }
  }, [id]);

  useEffect(() => {
    if (doctor) {
      const clinics = doctor.clinics || [];
      setDoctorClinics(clinics);
      if (clinics.length > 0) {
        setSelectedClinicId(String(clinics[0].id));
      }
    }
  }, [doctor]);

  useEffect(() => {
    if (selectedClinicId) {
      fetchSchedules(selectedClinicId);
    } else {
      setSchedules([]);
    }
  }, [selectedClinicId]);

  const fetchDoctor = async () => {
    try {
      const response = await api.get(`/users/doctors/${id}`);
      setDoctor(response.data.data.doctor);
    } catch (error) {
      console.error('Error fetching doctor:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMarkdown = async () => {
    try {
      const response = await api.get(`/markdowns/doctor/${id}`);
      setMarkdown(response.data.data.markdown);
    } catch (error) {
      console.error('Error fetching markdown:', error);
    }
  };

  const fetchPrices = async () => {
    try {
      const response = await api.get('/allcodes?type=PRICE');
      const pricesData = response.data.data?.allcodes || response.data.allcodes || response.data.data || [];
      setPrices(pricesData);
    } catch (error) {
      console.error('Error fetching prices:', error);
    }
  };

  const fetchPositions = async () => {
    try {
      const response = await api.get('/allcodes?type=POSITION');
      const positionsData = response.data.data?.allcodes || response.data.allcodes || response.data.data || [];
      setPositions(positionsData);
    } catch (error) {
      console.error('Error fetching positions:', error);
    }
  };

  const fetchTimeOptions = async () => {
    try {
      const response = await api.get('/allcodes?type=TIME');
      const timeData = response.data.data?.allcodes || response.data.allcodes || response.data.data || [];
      setTimeOptions(timeData);
    } catch (error) {
      console.error('Error fetching time options:', error);
    }
  };

  const fetchTimeShifts = async () => {
    try {
      const response = await api.get('/allcodes?type=TIME_SHIFT');
      const shiftData = response.data.data?.allcodes || response.data.allcodes || response.data.data || [];
      setTimeShiftOptions(shiftData);
    } catch (error) {
      console.error('Error fetching time shifts:', error);
    }
  };

  const fetchSchedules = async (clinicId = null) => {
    try {
      const clinicParam = clinicId ? `&clinicId=${clinicId}` : '';
      const response = await api.get(`/schedules?doctorId=${id}&available=true${clinicParam}`);
      const schedulesData = response.data.data?.schedules || response.data.schedules || response.data || [];
      setSchedules(schedulesData.filter((s) => !isPastDate(s.date)));
    } catch (error) {
      console.error('Error fetching schedules:', error);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await api.get(`/reviews/doctor/${id}`);
      const reviewsData = response.data.data?.reviews || response.data.reviews || [];
      setReviews(reviewsData);
    } catch (error) {
      console.error('Error fetching reviews:', error);
      setReviews([]);
    }
  };

  const fetchAverageRating = async () => {
    try {
      const response = await api.get(`/reviews/doctor/${id}/rating`);
      const ratingData = response.data.data?.rating || response.data.rating || { averageRating: 0, totalReviews: 0 };
      setRating(ratingData);
    } catch (error) {
      console.error('Error fetching average rating:', error);
      setRating({ averageRating: 0, totalReviews: 0 });
    }
  };

  const fetchDoctorSpecialties = async () => {
    try {
      const response = await api.get(`/doctor-clinic-specialties/doctor/${id}`);
      const data = response.data.data?.relations || response.data.data || response.data.relations || response.data || [];
      setDoctorSpecialties(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching doctor specialties:', error);
      setDoctorSpecialties([]);
    }
  };

  const getPositionValue = (positionId) => {
    if (!positionId) return '-';
    const position = positions.find(p => p.keyMap === positionId);
    return position ? position.valueVi : positionId;
  };

  const getTimeValue = (timeType) => {
    if (!timeType) return timeType;
    const time = timeOptions.find(t => t.keyMap === timeType);
    return time ? time.valueVi : timeType;
  };

  const getNext7Days = () => {
    const days = [];
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      days.push(date);
    }
    return days;
  };

  const formatDate = (date) => {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${day}/${month}`;
  };

  const toLocalISODate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const getDayName = (date) => {
    const days = ['CN', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
    return days[date.getDay()];
  };

  const getAvailableTimeSlots = (date) => {
    const dateStr = toLocalISODate(date);
    return schedules.filter(s => s.date === dateStr);
  };

  const isTimeSlotAvailable = (schedule) => {
    return schedule && !isPastDate(schedule.date) && schedule.status === 'AVAILABLE' && schedule.currentNumber < schedule.maxNumber;
  };

  const getScheduleForTime = (date, timeType) => {
    const dateStr = toLocalISODate(date);
    return schedules.find(s => s.date === dateStr && s.timeType === timeType);
  };

  const getTimeSlotStatus = (date, timeType) => {
    const schedule = getScheduleForTime(date, timeType);
    if (!schedule) {
      return { status: 'no_schedule', label: '', selectable: false };
    }
    if (isPastDate(schedule.date)) {
      return { status: 'expired', label: 'Hết hạn', selectable: false };
    }
    if (schedule.isLocked || schedule.status === 'LOCKED') {
      return { status: 'locked', label: 'Tạm ngừng', selectable: false };
    }
    if (schedule.status === 'AVAILABLE') {
      if (schedule.currentNumber >= schedule.maxNumber) {
        return { status: 'full', label: 'Đã hết', selectable: false };
      }
      const remaining = schedule.maxNumber - schedule.currentNumber;
      return { status: 'available', label: `Còn ${remaining}`, selectable: true };
    }
    return { status: 'unavailable', label: 'Không có', selectable: false };
  };

  const getPriceValue = (priceId) => {
    if (!priceId) return '-';
    const price = prices.find(p => p.keyMap === priceId);
    return price ? price.valueVi : priceId;
  };

  const handleBookAppointment = () => {
    if (!selectedClinicId) {
      alert('Vui lòng chọn phòng khám');
      return;
    }
    if (!selectedDate || !selectedSchedule) {
      alert('Vui lòng chọn ngày và khung giờ');
      return;
    }
    if (isPastDate(selectedSchedule.date)) {
      alert('Không thể đặt lịch đã hết hạn.');
      return;
    }
    if (!isAuthenticated) {
      alert('Bạn cần đăng nhập để đặt lịch khám.');
      navigate('/login?redirect=' + encodeURIComponent(location.pathname + location.search));
      return;
    }
    const dateStr = toLocalISODate(selectedDate);
    navigate(`/booking/${id}?clinicId=${selectedClinicId}&date=${dateStr}&timeType=${selectedTime}`);
  };

  const handleClinicSelect = (clinicId) => {
    setSelectedClinicId(clinicId || null);
    setSelectedDate(null);
    setSelectedTime(null);
    setSelectedSchedule(null);
    const days = getNext7Days();
    if (days.length > 0) {
      setSelectedDate(days[0]);
    }
  };

  const handleDateSelect = (date) => {
    setSelectedDate(date);
    setSelectedTime(null);
    setSelectedSchedule(null);
  };

  const handleTimeSelect = (schedule) => {
    if (isTimeSlotAvailable(schedule)) {
      setSelectedSchedule(schedule);
      setSelectedTime(schedule.timeType);
    }
  };

  const handleBooking = () => {
    if (!isAuthenticated) {
      alert('Bạn cần đăng nhập để đặt lịch khám.');
      navigate('/login?redirect=' + encodeURIComponent(location.pathname + location.search));
      return;
    }
    const params = new URLSearchParams();
    if (selectedClinicId) params.append('clinicId', selectedClinicId);
    if (selectedDate) params.append('date', toLocalISODate(selectedDate));
    const query = params.toString();
    navigate(`/booking/${id}${query ? `?${query}` : ''}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-gray-500">Đang tải...</div>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-gray-500">Không tìm thấy bác sĩ</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center text-sm text-gray-600">
            <button onClick={() => navigate('/')} className="hover:text-blue-600">Trang chủ</button>
            <span className="mx-2">/</span>
            <button onClick={() => navigate('/doctors')} className="hover:text-blue-600">Bác sĩ</button>
            <span className="mx-2">/</span>
            <span className="text-gray-900">{doctor.firstName} {doctor.lastName}</span>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="space-y-6">
            {/* Doctor Information */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-start gap-6">
                {doctor.image ? (
                  <img
                    src={doctor.image}
                    alt={`${doctor.firstName} ${doctor.lastName}`}
                    className="w-32 h-32 rounded-lg object-cover"
                  />
                ) : (
                  <div className="w-32 h-32 rounded-lg bg-gray-200 flex items-center justify-center">
                    <span className="text-gray-400">No img</span>
                  </div>
                )}
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-gray-900 mb-3">
                    BS. {doctor.firstName} {doctor.lastName}
                  </h2>
                  <div className="space-y-2 text-gray-700">
                    <div>
                      <span className="font-medium">Chức vụ: </span>
                      {getPositionValue(doctor.positionId)}
                    </div>
                    <div>
                      <span className="font-medium">Chuyên khoa: </span>
                      {doctorSpecialties.length > 0
                        ? doctorSpecialties.map((ds, index) => (
                            <span key={ds.id}>
                              {ds.specialty?.name}
                              {index < doctorSpecialties.length - 1 && ', '}
                            </span>
                          ))
                        : doctor.specialties?.[0]?.name || '-'}
                    </div>
                    <div>
                      <span className="font-medium">Phòng khám làm việc:</span>
                      {doctorClinics.length > 0 ? (
                        <ul className="list-disc list-inside ml-2 mt-1">
                          {doctorClinics.map((clinic) => (
                            <li key={clinic.id}>{clinic.name}</li>
                          ))}
                        </ul>
                      ) : (
                        <span> -</span>
                      )}
                    </div>
                    <div>
                      <span className="font-medium">Giá khám: </span>
                      {getPriceValue(doctor.doctorInfor?.priceId)}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Schedule Booking */}
            <details ref={bookingSectionRef} className="bg-white rounded-lg shadow group" open>
              <summary className="flex items-center justify-between cursor-pointer py-4 px-6">
                <h2 className="text-lg font-semibold">Đặt khám nhanh</h2>
                <span className="mx-2 flex-shrink-0 rounded-full p-1.5 text-white group-open:text-gray-600 bg-blue-600 group-open:bg-white transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="h-4 w-4 flex-shrink-0 transition duration-300 group-open:-rotate-180">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                  </svg>
                </span>
              </summary>

              <div className="px-6 pb-6">
                {/* Clinic Selection */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phòng khám</label>
                  <select
                    value={selectedClinicId || ''}
                    onChange={(e) => handleClinicSelect(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">-- Chọn phòng khám --</option>
                    {doctorClinics.map((clinic) => (
                      <option key={clinic.id} value={clinic.id}>
                        {clinic.name} - {clinic.address}
                      </option>
                    ))}
                  </select>
                  {selectedClinicId && (
                    <div className="mt-2 text-sm text-gray-600">
                      <span className="font-medium">Địa chỉ:</span>{' '}
                      {doctorClinics.find((c) => String(c.id) === selectedClinicId)?.address || '-'}
                    </div>
                  )}
                </div>

                {/* Date Selection - Horizontal Scroll */}
                <div className="relative mb-4">
                  <div className="flex overflow-x-auto hide-scroll-bar gap-2 py-2" ref={(el) => { if(el) el.scrollLeft = 0; }}>
                    {getNext7Days().map((date, index) => {
                      const isSelected = selectedDate && formatDate(selectedDate) === formatDate(date);
                      const daySchedules = getAvailableTimeSlots(date);
                      const availableSlots = daySchedules.filter(s => isTimeSlotAvailable(s)).length;
                      const isToday = index === 0;
                      return (
                        <button
                          key={index}
                          onClick={() => handleDateSelect(date)}
                          className={`flex-shrink-0 px-5 py-2 flex flex-col items-center whitespace-nowrap border-b-4 cursor-pointer transition-all ${
                            isSelected
                              ? 'bg-blue-50 border-b-blue-600'
                              : 'hover:bg-gray-50 border-b-transparent'
                          }`}
                        >
                          <p className="font-semibold text-sm">{getDayName(date)}, {formatDate(date)}</p>
                          <span className="text-sm text-green-600">{availableSlots} khung giờ</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Time Slots */}
                {selectedDate && (
                  <div className="space-y-4">
                    {timeShiftOptions.map((shift) => {
                      const shiftTimeOptions = timeOptions.filter((t) => t.valueEn === shift.keyMap);
                      if (shiftTimeOptions.length === 0) return null;
                      return (
                        <div key={shift.keyMap}>
                          <div className="flex items-center mb-2">
                            <span className="text-sm font-medium">Ca {shift.valueVi}</span>
                            <div className="h-px w-full bg-slate-200 flex-1 ml-2"></div>
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 overflow-x-auto max-h-52">
                            {shiftTimeOptions.map((timeOption) => {
                              const slotStatus = getTimeSlotStatus(selectedDate, timeOption.keyMap);
                              const isSelected = selectedTime === timeOption.keyMap;
                              return (
                                <button
                                  key={timeOption.keyMap}
                                  onClick={() => {
                                    if (slotStatus.selectable) {
                                      const schedule = getScheduleForTime(selectedDate, timeOption.keyMap);
                                      setSelectedSchedule(schedule);
                                      setSelectedTime(timeOption.keyMap);
                                    }
                                  }}
                                  disabled={!slotStatus.selectable}
                                  className={`text-center border rounded-md py-3 tabular-nums transition hover:text-white hover:border-white ${
                                    !slotStatus.selectable
                                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200'
                                      : isSelected
                                      ? 'bg-blue-600 text-white border-blue-600'
                                      : 'hover:bg-blue-600 hover:border-blue-600'
                                  }`}
                                >
                                  <div>{timeOption.valueVi}</div>
                                  <div className="text-xs mt-1">
                                    {slotStatus.label}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <button
                  onClick={handleBookAppointment}
                  className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors font-semibold mt-4"
                >
                  Đặt lịch khám
                </button>
              </div>
            </details>

            {/* Doctor Introduction */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Giới thiệu bác sĩ</h3>
              {markdown?.contentHTML ? (
                <div
                  className="text-gray-700"
                  dangerouslySetInnerHTML={{ __html: markdown.contentHTML }}
                />
              ) : markdown?.contentMarkdown ? (
                <div className="text-gray-700">
                  <ReactMarkdown>{markdown.contentMarkdown}</ReactMarkdown>
                </div>
              ) : (
                <p className="text-gray-500">Chưa có thông tin giới thiệu</p>
              )}
            </div>

            {/* Reviews */}
            {reviews.length > 0 && (
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-semibold text-gray-900">Phản hồi của bệnh nhân sau khi đi khám</h3>
                </div>

                <div className="space-y-4">
                  {reviews.map((review) => (
                    <div key={review.id} className="border-b border-gray-100 last:border-0 pb-4 last:pb-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-gray-900">
                          {review.reviewPatient?.firstName} {review.reviewPatient?.lastName}
                        </span>
                        <span className="text-sm text-gray-500">
                          - Đã khám ngày {new Date(review.reviewBooking?.date || review.createdAt).toLocaleDateString('vi-VN')}
                        </span>
                      </div>
                      <p className="text-gray-700 text-sm">{review.comment || 'Không có nhận xét'}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
        </div>
      </div>

      {typeof document !== 'undefined' && document.getElementById('booking-bar-portal') && createPortal(
        <div className="max-w-7xl mx-auto p-3 flex justify-center">
          <button
            className="px-8 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold"
            onClick={handleBooking}
          >
            Đặt khám ngay
          </button>
        </div>,
        document.getElementById('booking-bar-portal')
      )}
    </div>
  );
}

export default DoctorDetail;
