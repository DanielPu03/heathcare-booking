import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../../config/api';
import { isPastDate } from '../../utils/formatDate';

function BookingPage() {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const [doctor, setDoctor] = useState(null);
  const [schedules, setSchedules] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const [selectedClinic, setSelectedClinic] = useState(null);
  const [doctorClinics, setDoctorClinics] = useState([]);
  const [doctorSpecialties, setDoctorSpecialties] = useState([]);
  const [dates, setDates] = useState([]);
  const [currentStep, setCurrentStep] = useState(1);
  const [user, setUser] = useState(null);
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(false);
  const [bookingError, setBookingError] = useState(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(null);
  const [unconfirmedBookingData, setPendingBookingData] = useState(null);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [timeOptions, setTimeOptions] = useState([]);
  const [timeShiftOptions, setTimeShiftOptions] = useState([]);
  const [reason, setReason] = useState('');
  const [attachments, setAttachments] = useState([]);
  const fileInputRef = useRef(null);
  const [bookingForSelf, setBookingForSelf] = useState(true);
  const [isEditingSelf, setIsEditingSelf] = useState(false);
  const [hasEditedSelf, setHasEditedSelf] = useState(false);
  const [editedUserInfo, setEditedUserInfo] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    dob: '',
    gender: '',
  });
  const [familyMemberInfo, setFamilyMemberInfo] = useState({
    patientName: '',
    patientEmail: '',
    patientPhone: '',
    patientDOB: '',
    patientGender: '',
    patientRelationship: 'OTHER',
  });

  useEffect(() => {
    fetchDoctor();
    fetchDoctorClinics();
    fetchTimeOptions();
    fetchTimeShifts();
    generateDates();
    fetchUser();
    fetchPaymentMethods();
    
    // Check if date and time are provided in URL params
    const dateParam = searchParams.get('date');
    const timeTypeParam = searchParams.get('timeType');
    
    if (dateParam && timeTypeParam) {
      const date = new Date(dateParam);
      setSelectedDate(date);
      setSelectedTime(timeTypeParam);
      // Try to find the schedule from URL params after fetching schedules
      setCurrentStep(2); // Start at step 2 if date/time provided
    }
  }, [doctorId, searchParams]);

  useEffect(() => {
    // Select clinic from URL query or auto-select if only one clinic
    if (doctorClinics.length > 0) {
      const clinicIdParam = searchParams.get('clinicId');
      if (clinicIdParam) {
        const matched = doctorClinics.find((c) => String(c.id) === clinicIdParam);
        if (matched) {
          setSelectedClinic(matched);
          return;
        }
      }
      if (doctorClinics.length === 1) {
        setSelectedClinic(doctorClinics[0]);
      }
    }
  }, [doctorClinics]);

  useEffect(() => {
    // Fetch schedules when clinic is selected
    if (selectedClinic) {
      fetchSchedules();
    }
  }, [selectedClinic]);

  const fetchDoctor = async () => {
    try {
      const response = await api.get(`/users/doctors/${doctorId}`);
      setDoctor(response.data.data.doctor);
    } catch (error) {
      console.error('Error fetching doctor:', error);
    }
  };

  const fetchDoctorClinics = async () => {
    try {
      const response = await api.get(`/doctor-clinic-specialties/doctor/${doctorId}`);
      const relations = response.data.data?.relations || [];

      // Group clinics and collect specialties for each clinic
      const clinicMap = new Map();
      relations.forEach((r) => {
        if (!r.clinic) return;
        if (!clinicMap.has(r.clinic.id)) {
          clinicMap.set(r.clinic.id, { ...r.clinic, specialties: [] });
        }
        if (r.specialty) {
          clinicMap.get(r.clinic.id).specialties.push(r.specialty);
        }
      });

      const clinics = Array.from(clinicMap.values());
      const specialties = Array.from(
        new Map(
          relations
            .filter((r) => r.specialty)
            .map((r) => [r.specialty.id, r.specialty])
        ).values()
      );

      setDoctorClinics(clinics);
      setDoctorSpecialties(specialties);
    } catch (error) {
      console.error('Error fetching doctor clinics:', error);
    }
  };

  const fetchSchedules = async () => {
    try {
      const clinicIdParam = selectedClinic?.id ? `&clinicId=${selectedClinic.id}` : '';
      const response = await api.get(`/schedules?doctorId=${doctorId}&available=true${clinicIdParam}`);
      const data = response.data.data?.schedules || response.data.schedules || [];
      const validData = data.filter((s) => !isPastDate(s.date));
      setSchedules(validData);

      const dateParam = new URLSearchParams(window.location.search).get('date');
      const timeTypeParam = new URLSearchParams(window.location.search).get('timeType');

      if (dateParam && timeTypeParam) {
        const matchedSchedule = validData.find((s) => s.date === dateParam && s.timeType === timeTypeParam);
        if (matchedSchedule) {
          const matchedDate = dates.find((d) => toLocalISODate(d) === matchedSchedule.date);
          setSelectedDate(matchedDate);
          setSelectedTime(matchedSchedule.timeType);
          setSelectedSchedule(matchedSchedule);
        }
      } else if (dates.length > 0) {
        // Default to today's first available slot
        const today = dates[0];
        const todayString = toLocalISODate(today);
        const todaySchedules = validData
          .filter((s) => s.date === todayString && isTimeSlotAvailable(s))
          .sort((a, b) => a.timeType.localeCompare(b.timeType));
        if (todaySchedules.length > 0) {
          const first = todaySchedules[0];
          setSelectedDate(today);
          setSelectedTime(first.timeType);
          setSelectedSchedule(first);
        } else {
          setSelectedDate(today);
        }
      }
    } catch (error) {
      console.error('Error fetching schedules:', error);
    }
  };

  const fetchUser = async () => {
    try {
      const response = await api.get('/auth/me');
      setUser(response.data.data.user);
    } catch (error) {
      console.error('Error fetching user:', error);
    }
  };

  const fetchPaymentMethods = async () => {
    try {
      const response = await api.get('/allcodes?type=PAYMENT_METHOD');
      const methods = (response.data.data.allcodes || []).filter(
        (method) => method.keyMap !== 'PM_MOMO'
      );
      setPaymentMethods(methods);
      if (methods.length > 0 && !selectedPaymentMethod) {
        setSelectedPaymentMethod(methods[0].keyMap);
      }
    } catch (error) {
      console.error('Error fetching payment methods:', error);
      setPaymentMethods([
        { keyMap: 'PM_VNPAY', valueVi: 'VNPAY', valueEn: 'VNPAY' }
      ]);
      setSelectedPaymentMethod('PM_VNPAY');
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

  const handleStartEditSelf = () => {
    if (user) {
      setEditedUserInfo({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        phoneNumber: user.phoneNumber || '',
        dob: user.dob || '',
        gender: user.gender || '',
      });
      setIsEditingSelf(true);
    }
  };

  const handleCancelEditSelf = () => {
    setIsEditingSelf(false);
    setHasEditedSelf(false);
    setEditedUserInfo({
      firstName: '',
      lastName: '',
      email: '',
      phoneNumber: '',
      dob: '',
      gender: '',
    });
  };

  const generateDates = () => {
    const dateArray = [];
    const today = new Date();
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dateArray.push(date);
    }
    setDates(dateArray);
    setSelectedDate(dateArray[0]);
  };

  const formatDate = (date) => {
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const toLocalISODate = (date) => {
    if (!date || !(date instanceof Date) || isNaN(date.getTime())) {
      return '';
    }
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
    const dateString = toLocalISODate(date);
    return schedules.filter(s => s.date === dateString);
  };

  const getTimeValue = (timeType) => {
    const time = timeOptions.find((t) => t.keyMap === timeType);
    return time ? time.valueVi : timeType;
  };

  const isTimeSlotAvailable = (schedule) => {
    return schedule && !isPastDate(schedule.date) && schedule.status === 'AVAILABLE' && schedule.currentNumber < schedule.maxNumber;
  };

  const getScheduleForTime = (date, timeType) => {
    const dateString = toLocalISODate(date);
    return schedules.find(s => s.date === dateString && s.timeType === timeType);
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

  const handleNextStep = () => {
    if (currentStep === 1) {
      if (!selectedClinic && doctorClinics.length > 1) {
        alert('Vui lòng chọn phòng khám');
        return;
      }
      if (!selectedSchedule) {
        alert('Vui lòng chọn ngày và giờ khám');
        return;
      }
    }
    setCurrentStep(currentStep + 1);
  };

  const handlePrevStep = () => {
    setCurrentStep(currentStep - 1);
  };

  const handleConfirmBooking = async () => {
    if (!user) {
      alert('Bạn cần đăng nhập để đặt lịch khám.');
      navigate('/login?redirect=' + encodeURIComponent(window.location.pathname + window.location.search));
      return;
    }
    
    if (!bookingForSelf && (!familyMemberInfo.patientName || !familyMemberInfo.patientEmail || !familyMemberInfo.patientPhone)) {
      alert('Vui lòng nhập tên, email và số điện thoại người thân');
      return;
    }

    const phoneRegex = /^[0-9]{10,11}$/;
    const familyPhone = (familyMemberInfo.patientPhone || '').trim().replace(/\s/g, '');
    const selfPhone = (editedUserInfo.phoneNumber || user?.phoneNumber || '').trim().replace(/\s/g, '');

    if (!bookingForSelf && !phoneRegex.test(familyPhone)) {
      alert('Số điện thoại người thân không hợp lệ (10-11 số)');
      return;
    }

    if (bookingForSelf && !phoneRegex.test(selfPhone)) {
      alert('Số điện thoại của bạn không hợp lệ (10-11 số)');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!bookingForSelf && !emailRegex.test(familyMemberInfo.patientEmail)) {
      alert('Email người thân không hợp lệ');
      return;
    }

    if (bookingForSelf && hasEditedSelf && !emailRegex.test(editedUserInfo.email)) {
      alert('Email của bạn không hợp lệ');
      return;
    }

    if (!selectedSchedule || isPastDate(selectedSchedule.date)) {
      alert('Lịch khám đã hết hạn hoặc không hợp lệ.');
      return;
    }

    setLoading(true);
    setBookingError(null);

    try {
      let uploadedFiles = [];
      if (attachments.length > 0) {
        const formData = new FormData();
        attachments.forEach((file) => {
          formData.append('historyFiles', file);
        });
        const uploadResponse = await api.post('/upload/history-files', formData);
        uploadedFiles = uploadResponse.data.data?.files?.map((f) => f.url) || [];
      }

      // Prepare booking data
      const bookingData = {
        scheduleId: selectedSchedule?.id,
        clinicId: selectedClinic?.id,
        reason,
        files: uploadedFiles,
      };

      // Add patient info if booking for family member
      if (!bookingForSelf) {
        bookingData.patientName = familyMemberInfo.patientName;
        bookingData.patientEmail = familyMemberInfo.patientEmail;
        bookingData.patientPhone = familyPhone;
        if (familyMemberInfo.patientDOB) bookingData.patientDOB = familyMemberInfo.patientDOB;
        if (familyMemberInfo.patientGender) bookingData.patientGender = familyMemberInfo.patientGender;
        bookingData.patientRelationship = familyMemberInfo.patientRelationship;
      } else if (hasEditedSelf) {
        // If edited self info, pass the edited info
        bookingData.patientName = `${editedUserInfo.firstName} ${editedUserInfo.lastName}`;
        bookingData.patientEmail = editedUserInfo.email;
        bookingData.patientPhone = selfPhone;
        if (editedUserInfo.dob) bookingData.patientDOB = editedUserInfo.dob;
        if (editedUserInfo.gender) bookingData.patientGender = editedUserInfo.gender;
        bookingData.patientRelationship = 'SELF';
      } else {
        bookingData.patientPhone = selfPhone;
      }

      // Save booking data for step 3
      setPendingBookingData(bookingData);
      setCurrentStep(3); // Move to payment step
    } catch (error) {
      console.error('Error creating booking:', error);
      setBookingError(error.response?.data?.message || 'Không thể tạo lịch đặt khám. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const handleVNPayPayment = async () => {
    if (!unconfirmedBookingData || !selectedPaymentMethod) return;

    setLoading(true);

    try {
      const bookingData = {
        ...unconfirmedBookingData,
        paymentMethod: selectedPaymentMethod,
      };
      const response = await api.post('/bookings', bookingData);

      if (selectedPaymentMethod === 'PM_VNPAY') {
        const payment = response.data.data.payment;
        if (!payment?.id) {
          throw new Error('Không thể tạo phiên thanh toán VNPay');
        }
        const vnpayResponse = await api.post('/payments/vnpay/create', {
          paymentId: payment.id,
        });
        const { paymentUrl } = vnpayResponse.data.data;
        window.location.href = paymentUrl;
      } else if (selectedPaymentMethod === 'PM_COD') {
        const booking = response.data.data.booking;
        navigate(`/booking/success?bookingId=${booking.id}`);
      } else {
        alert('Phương thức thanh toán chưa được hỗ trợ');
      }
    } catch (error) {
      console.error('Error processing payment:', error);
      alert(error.response?.data?.message || 'Không thể xử lý thanh toán. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    addAttachments(files);
    e.target.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const files = Array.from(e.dataTransfer.files);
    addAttachments(files);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const addAttachments = (files) => {
    const imageFiles = files.filter((file) => file.type === 'image/png' || file.type === 'image/jpeg');
    if (imageFiles.length === 0) {
      alert('Vui lòng chọn file ảnh .PNG hoặc .JPG');
      return;
    }
    const remainingSlots = 5 - attachments.length;
    const toAdd = imageFiles.slice(0, remainingSlots);
    if (toAdd.length < imageFiles.length) {
      alert('Chỉ được đính kèm tối đa 5 tệp');
    }
    setAttachments((prev) => [...prev, ...toAdd]);
  };

  const removeAttachment = (index) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  if (!doctor) {
    return <div className="flex items-center justify-center min-h-screen">Đang tải...</div>;
  }

  const availableSlots = selectedDate ? getAvailableTimeSlots(selectedDate) : [];
  const morningSlots = availableSlots.filter(s => ['T1', 'T2', 'T3', 'T4'].includes(s.timeType));
  const afternoonSlots = availableSlots.filter(s => ['T5', 'T6', 'T7', 'T8'].includes(s.timeType));

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Steps */}
          <div className="lg:col-span-2 space-y-4">
            {bookingError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {bookingError}
              </div>
            )}
            {/* Step 1: Date/Time Selection */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`flex items-center justify-center w-8 h-8 rounded-full font-semibold ${
                    currentStep === 1 ? 'bg-blue-600 text-white' : 'bg-green-500 text-white'
                  }`}>
                    {currentStep > 1 ? '✓' : '1'}
                  </div>
                  <div>
                    <h3 className={`font-semibold ${currentStep === 1 ? 'text-blue-600' : 'text-green-600'}`}>Ngày và giờ khám</h3>
                    <p className="text-sm text-gray-500">Chọn ngày và khung giờ khám phù hợp</p>
                  </div>
                </div>
                {currentStep > 1 && (
                  <button onClick={handlePrevStep} className="text-blue-600 hover:underline text-sm">
                    Thay đổi
                  </button>
                )}
              </div>
              
              {currentStep === 1 && (
                <div className="mt-4 space-y-4">
                  {/* Clinic Selection - Show only if doctor works at multiple clinics */}
                  {doctorClinics.length > 1 && (
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <div className="flex items-center mb-2">
                        <span className="font-medium text-sm mr-2">Chọn phòng khám</span>
                        <div className="flex-1 h-px bg-blue-200"></div>
                      </div>
                      <select
                        value={selectedClinic?.id || ''}
                        onChange={(e) => {
                          const clinic = doctorClinics.find(c => c.id === parseInt(e.target.value));
                          setSelectedClinic(clinic);
                          setSelectedDate(null);
                          setSelectedTime(null);
                          setSelectedSchedule(null);
                        }}
                        className="w-full px-3 py-2 border border-blue-200 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="">-- Chọn phòng khám --</option>
                        {doctorClinics.map((clinic) => (
                          <option key={clinic.id} value={clinic.id}>
                            {clinic.name} - {clinic.address}
                          </option>
                        ))}
                      </select>
                      {!selectedClinic && (
                        <p className="text-xs text-red-600 mt-1">Vui lòng chọn phòng khám</p>
                      )}
                    </div>
                  )}

                  {/* Date Selection */}
                  <div className="relative">
                    <div className="flex overflow-x-auto gap-2 pb-2 hide-scrollbar">
                      {dates.map((date, index) => (
                        <button
                          key={index}
                          onClick={() => {
                            setSelectedDate(date);
                            setSelectedTime(null);
                            setSelectedSchedule(null);
                          }}
                          disabled={!selectedClinic}
                          className={`flex-shrink-0 px-5 py-3 text-center rounded-lg border-b-4 transition-all ${
                            selectedDate?.getTime() === date.getTime()
                              ? 'bg-blue-50 border-blue-600'
                              : 'bg-white border-transparent hover:bg-gray-50'
                          } ${!selectedClinic ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                          <p className="font-semibold text-sm">{getDayName(date)}</p>
                          <p className="text-lg">{formatDate(date)}</p>
                          <p className="text-xs text-green-600">
                            {getAvailableTimeSlots(date).filter(s => isTimeSlotAvailable(s)).length} khung giờ
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Time Slots */}
                  <div>
                    {timeShiftOptions.map((shift) => {
                      const shiftTimeOptions = timeOptions.filter((t) => t.valueEn === shift.keyMap);
                      if (shiftTimeOptions.length === 0) return null;
                      return (
                        <div key={shift.keyMap} className="mb-4">
                          <div className="flex items-center mb-2">
                            <span className="font-medium text-sm mr-2">Ca {shift.valueVi}</span>
                            <div className="flex-1 h-px bg-gray-200"></div>
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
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
                                  className={`text-center border rounded-md py-3 text-sm transition-all ${
                                    !slotStatus.selectable
                                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                      : isSelected
                                      ? 'bg-blue-600 text-white border-blue-600'
                                      : 'hover:bg-blue-50 hover:border-blue-600'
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
                </div>
              )}
            </div>

            {/* Step 2: Patient Profile */}
            {currentStep === 2 && (
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex items-center justify-center w-8 h-8 bg-blue-600 text-white rounded-full font-semibold">2</div>
                  <div>
                    <h3 className="font-semibold text-blue-600">Thông tin bệnh nhân</h3>
                    <p className="text-sm text-gray-500">Chọn người đi khám</p>
                  </div>
                </div>

                <div className="space-y-4 mt-4">
                  {/* Booking For Selection */}
                  <div className="border-t border-gray-100 pt-4">
                    <p className="text-sm font-medium text-gray-800 mb-3">Đặt lịch cho</p>
                    <div className="flex gap-4">
                      <button
                        onClick={() => setBookingForSelf(true)}
                        className={`flex-1 p-4 border-2 rounded-lg transition-all ${
                          bookingForSelf
                            ? 'border-blue-600 bg-blue-50'
                            : 'border-gray-300 hover:border-gray-400'
                        }`}
                      >
                        <div className="text-center">
                          <p className="font-medium">Đặt cho tôi</p>
                          <p className="text-xs text-gray-500 mt-1">Sử dụng thông tin của bạn</p>
                        </div>
                      </button>
                      <button
                        onClick={() => setBookingForSelf(false)}
                        className={`flex-1 p-4 border-2 rounded-lg transition-all ${
                          !bookingForSelf
                            ? 'border-blue-600 bg-blue-50'
                            : 'border-gray-300 hover:border-gray-400'
                        }`}
                      >
                        <div className="text-center">
                          <p className="font-medium">Đặt cho người thân</p>
                          <p className="text-xs text-gray-500 mt-1">Nhập thông tin người thân</p>
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* User Info - Show when booking for self */}
                  {bookingForSelf && (
                    <div className="border-t border-gray-100 pt-4">
                      {user ? (
                        <div className="space-y-3">
                          {!isEditingSelf ? (
                            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                              <div className="flex items-center gap-4 flex-1">
                                <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center">
                                  {user.image ? (
                                    <img src={user.image} alt="Avatar" className="w-full h-full rounded-full object-cover" />
                                  ) : (
                                    <span className="text-gray-500 text-lg">
                                      {user.firstName?.[0]}{user.lastName?.[0]}
                                    </span>
                                  )}
                                </div>
                                <div>
                                  <p className="font-semibold text-lg text-gray-900">
                                    {user.firstName} {user.lastName}
                                  </p>
                                  <p className="text-sm text-gray-600">{user.email}</p>
                                  <p className="text-sm text-gray-600">{user.phoneNumber || 'Chưa có số điện thoại'}</p>
                                </div>
                              </div>
                              <button
                                onClick={handleStartEditSelf}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                              >
                                Điều chỉnh
                              </button>
                            </div>
                          ) : (
                            <div className="p-4 bg-gray-50 rounded-lg">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div>
                                  <label className="block text-sm text-gray-600 mb-1">Họ</label>
                                  <input
                                    type="text"
                                    value={editedUserInfo.firstName}
                                    onChange={(e) => setEditedUserInfo({ ...editedUserInfo, firstName: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm"
                                  />
                                </div>
                                <div>
                                  <label className="block text-sm text-gray-600 mb-1">Tên</label>
                                  <input
                                    type="text"
                                    value={editedUserInfo.lastName}
                                    onChange={(e) => setEditedUserInfo({ ...editedUserInfo, lastName: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm"
                                  />
                                </div>
                                <div>
                                  <label className="block text-sm text-gray-600 mb-1">Email</label>
                                  <input
                                    type="email"
                                    value={editedUserInfo.email}
                                    onChange={(e) => setEditedUserInfo({ ...editedUserInfo, email: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm"
                                  />
                                </div>
                                <div>
                                  <label className="block text-sm text-gray-600 mb-1">Số điện thoại</label>
                                  <input
                                    type="tel"
                                    value={editedUserInfo.phoneNumber}
                                    onChange={(e) => setEditedUserInfo({ ...editedUserInfo, phoneNumber: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm"
                                  />
                                </div>
                                <div>
                              
                                </div>
                                <div>
                                  <label className="block text-sm text-gray-600 mb-1">Giới tính</label>
                                  <select
                                    value={editedUserInfo.gender}
                                    onChange={(e) => setEditedUserInfo({ ...editedUserInfo, gender: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm"
                                  >
                                    <option value="">Chọn</option>
                                    <option value="M">Nam</option>
                                    <option value="F">Nữ</option>
                                    <option value="O">Khác</option>
                                  </select>
                                </div>
                              </div>
                              <div className="flex gap-2 mt-3">
                                <button
                                  onClick={handleCancelEditSelf}
                                  className="flex-1 px-3 py-2 border border-gray-300 rounded text-sm text-gray-700 hover:bg-gray-50"
                                >
                                  Hủy
                                </button>
                                <button
                                  onClick={() => {
                                    const phoneRegex = /^[0-9]{10,11}$/;
                                    const phone = (editedUserInfo.phoneNumber || '').trim().replace(/\s/g, '');
                                    if (!phoneRegex.test(phone)) {
                                      alert('Số điện thoại không hợp lệ (10-11 số)');
                                      return;
                                    }
                                    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                                    if (!emailRegex.test(editedUserInfo.email)) {
                                      alert('Email không hợp lệ');
                                      return;
                                    }
                                    if (!editedUserInfo.firstName.trim() || !editedUserInfo.lastName.trim()) {
                                      alert('Họ và tên không được để trống');
                                      return;
                                    }
                                    setEditedUserInfo({ ...editedUserInfo, phoneNumber: phone });
                                    setUser({ ...user, ...editedUserInfo, phoneNumber: phone });
                                    setIsEditingSelf(false);
                                    setHasEditedSelf(true);
                                  }}
                                  className="flex-1 px-3 py-2 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                                >
                                  Lưu
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <p className="text-gray-500 text-center py-4">Đang tải thông tin...</p>
                      )}
                    </div>
                  )}

                  {/* Family Member Form - Show when booking for family member */}
                  {!bookingForSelf && (
                    <div className="border-t border-gray-100 pt-4">
                      <div className="space-y-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-sm text-gray-600 mb-1">Họ tên *</label>
                            <input
                              type="text"
                              value={familyMemberInfo.patientName}
                              onChange={(e) => setFamilyMemberInfo({ ...familyMemberInfo, patientName: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-sm text-gray-600 mb-1">Email *</label>
                            <input
                              type="email"
                              value={familyMemberInfo.patientEmail}
                              onChange={(e) => setFamilyMemberInfo({ ...familyMemberInfo, patientEmail: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm"
                              required
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm text-gray-600 mb-1">Số điện thoại *</label>
                          <input
                            type="tel"
                            value={familyMemberInfo.patientPhone}
                            onChange={(e) => setFamilyMemberInfo({ ...familyMemberInfo, patientPhone: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm"
                            required
                          />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-sm text-gray-600 mb-1">Ngày sinh</label>
                            <input
                              type="date"
                              value={familyMemberInfo.patientDOB}
                              onChange={(e) => setFamilyMemberInfo({ ...familyMemberInfo, patientDOB: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-sm text-gray-600 mb-1">Giới tính</label>
                            <select
                              value={familyMemberInfo.patientGender}
                              onChange={(e) => setFamilyMemberInfo({ ...familyMemberInfo, patientGender: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm"
                            >
                              <option value="">Chọn</option>
                              <option value="M">Nam</option>
                              <option value="F">Nữ</option>
                              <option value="O">Khác</option>
                            </select>
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm text-gray-600 mb-1">Mối quan hệ</label>
                          <select
                            value={familyMemberInfo.patientRelationship}
                            onChange={(e) => setFamilyMemberInfo({ ...familyMemberInfo, patientRelationship: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm"
                          >
                            <option value="SPOUSE">Vợ/Chồng</option>
                            <option value="CHILD">Con</option>
                            <option value="PARENT">Cha mẹ</option>
                            <option value="OTHER">Khác</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Additional Information */}
                  <div className="border-t border-gray-100 pt-4">
                    <p className="text-sm font-medium text-gray-800 mb-2">Thông tin bổ sung</p>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm text-gray-600 mb-1">Lý do khám</label>
                        <textarea
                          value={reason}
                          onChange={(e) => setReason(e.target.value)}
                          placeholder="Mô tả ngắn gọn lý do bạn muốn khám bệnh"
                          className="w-full border border-gray-200 rounded-md p-2 text-sm"
                          rows="2"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-600 mb-1">Tập tin đính kèm ({attachments.length}/5)</label>
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={handleFileSelect}
                          accept="image/png, image/jpeg"
                          multiple
                          className="hidden"
                        />
                        <div
                          onClick={() => fileInputRef.current?.click()}
                          onDrop={handleDrop}
                          onDragOver={handleDragOver}
                          className="border-2 border-dashed border-gray-200 rounded-md p-4 text-center cursor-pointer hover:border-blue-400"
                        >
                          <p className="text-sm text-gray-600">
                            <span className="text-blue-600">Chọn tập tin</span> hoặc kéo thả vào đây
                          </p>
                          <p className="text-xs text-gray-400 mt-1">.PNG, .JPG tối đa 15MB</p>
                        </div>
                        {attachments.length > 0 && (
                          <div className="mt-2 space-y-2">
                            {attachments.map((file, index) => (
                              <div key={`${file.name}-${index}`} className="flex items-center justify-between p-2 bg-gray-50 rounded-md text-sm">
                                <span className="truncate">{file.name}</span>
                                <button
                                  onClick={() => removeAttachment(index)}
                                  className="text-red-500 hover:text-red-700"
                                  type="button"
                                >
                                  ×
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Payment */}
            {currentStep === 3 && (
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex items-center justify-center w-8 h-8 bg-blue-600 text-white rounded-full font-semibold">3</div>
                  <div>
                    <h3 className="font-semibold text-blue-600">Thanh toán</h3>
                    <p className="text-sm text-gray-500">Chọn phương thức thanh toán</p>
                  </div>
                </div>

                <div className="space-y-4 mt-4">
                  {/* Payment Summary */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 mb-3">Tóm tắt đặt lịch</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Bác sĩ</span>
                        <span className="font-medium">BS. {doctor.firstName} {doctor.lastName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Ngày khám</span>
                        <span className="font-medium">{formatDate(selectedDate)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Khung giờ</span>
                        <span className="font-medium">{getTimeValue(selectedTime)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Bệnh nhân</span>
                        <span className="font-medium">
                          {bookingForSelf && user ? (
                            isEditingSelf 
                              ? `${editedUserInfo.firstName} ${editedUserInfo.lastName}` 
                              : `${user.firstName} ${user.lastName}`
                          ) : !bookingForSelf && familyMemberInfo.patientName ? familyMemberInfo.patientName : '-'}
                        </span>
                      </div>
                      <div className="border-t pt-2 mt-2">
                        <div className="flex justify-between font-semibold">
                          <span>Tổng tiền</span>
                          <span className="text-blue-600">{doctor.doctorInfor?.priceData?.valueVi || '200,000 VNĐ'}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Payment Methods */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Phương thức thanh toán</h4>
                    <div className="space-y-3">
                      {paymentMethods.map((method) => (
                        <label 
                          key={method.keyMap}
                          className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all ${
                            selectedPaymentMethod === method.keyMap ? 'border-blue-600 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
                          }`}
                        >
                          <input
                            type="radio"
                            name="paymentMethod"
                            value={method.keyMap}
                            checked={selectedPaymentMethod === method.keyMap}
                            onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                            className="mr-3"
                          />
                          <div className="flex items-center gap-3 flex-1">
                            <div className="w-12 h-8 bg-blue-600 rounded flex items-center justify-center">
                              <span className="text-white text-xs font-bold">
                                {method.keyMap.replace('PM_', '')}
                              </span>
                            </div>
                            <div>
                              <p className="font-medium">
                                {method.keyMap === 'PM_COD'
                                  ? 'Thanh toán tại phòng khám'
                                  : method.valueVi}
                              </p>
                              <p className="text-xs text-gray-500">
                                {method.keyMap === 'PM_COD'
                                  ? 'Thanh toán khi đến phòng khám'
                                  : `Thanh toán qua ${method.valueEn}`}
                              </p>
                            </div>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Back Button */}
                  <button
                    onClick={() => setCurrentStep(2)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium"
                  >
                    Quay lại
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Booking Info */}
          <div className="lg:col-span-1">
            <div className="sticky top-20">
              <div className="bg-white rounded-lg shadow overflow-hidden">
                {/* Doctor Info */}
                <div className="divide-y divide-gray-100">
                  <div className="flex items-center justify-between px-6 py-4 bg-white rounded-t-md">
                    <div className="font-semibold text-base text-gray-800">Thông tin đặt khám</div>
                  </div>
                  <div className="flex items-center gap-4 px-6 py-4">
                    {doctor.image ? (
                      <img
                        src={doctor.image}
                        alt={doctor.firstName}
                        className="w-16 h-16 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center">
                        <span className="text-gray-400">No img</span>
                      </div>
                    )}
                    <div>
                      <p className="font-medium text-base">BS. {doctor.firstName} {doctor.lastName}</p>
                    </div>
                  </div>
                  <div className="px-6 py-4 bg-white">
                    <div className="flex justify-between py-2 text-gray-800">
                      <div>Ngày khám</div>
                      <div className="font-medium">{selectedDate ? formatDate(selectedDate) : '-'}</div>
                    </div>
                    <div className="flex justify-between py-2 text-gray-800">
                      <div>Khung giờ</div>
                      <div className="font-medium">{selectedTime ? getTimeValue(selectedTime) : '-'}</div>
                    </div>
                    <div className="flex justify-between py-2 text-gray-800 items-start">
                      <div>Phòng khám</div>
                      <div className="font-medium text-right">
                        <div>{selectedClinic?.name || '-'}</div>
                        <div className="text-xs text-gray-500 font-normal">{selectedClinic?.address || 'Chưa có địa chỉ'}</div>
                      </div>
                    </div>
                    <div className="flex justify-between py-2 text-gray-800 items-start">
                      <div>Chuyên khoa</div>
                      <div className="font-medium text-right text-sm">
                        {doctorSpecialties.length > 0
                          ? doctorSpecialties.map((s) => s.name).join(', ')
                          : '-'}
                      </div>
                    </div>
                    {currentStep === 2 && (
                      <>
                        <div className="flex justify-between py-2 text-gray-800">
                          <div>Bệnh nhân</div>
                          <div className="font-medium">
                            {bookingForSelf && user ? (
                              isEditingSelf 
                                ? `${editedUserInfo.firstName} ${editedUserInfo.lastName}` 
                                : `${user.firstName} ${user.lastName}`
                            ) : !bookingForSelf && familyMemberInfo.patientName ? familyMemberInfo.patientName : '-'}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>
                {/* Action Button */}
                <div className="p-4 bg-white">
                  {currentStep === 1 ? (
                    <button
                      onClick={handleNextStep}
                      disabled={!selectedDate || !selectedTime}
                      className={`w-full text-center px-3 py-3 rounded font-semibold transition-all ${
                        !selectedDate || !selectedTime
                          ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          : 'bg-blue-600 text-white hover:bg-blue-700'
                      }`}
                    >
                      Tiếp tục
                    </button>
                  ) : currentStep === 2 ? (
                    <button
                      onClick={handleConfirmBooking}
                      disabled={!user || loading}
                      className={`w-full text-center px-3 py-3 rounded font-semibold transition-all ${
                        !user || loading
                          ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          : 'bg-blue-600 text-white hover:bg-blue-700'
                      }`}
                    >
                      {loading ? 'Đang xử lý...' : 'Xác nhận đặt khám'}
                    </button>
                  ) : (
                    <button
                      onClick={handleVNPayPayment}
                      disabled={loading}
                      className={`w-full text-center px-3 py-3 rounded font-semibold transition-all ${
                        loading
                          ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          : 'bg-blue-600 text-white hover:bg-blue-700'
                      }`}
                    >
                      {loading
                        ? 'Đang xử lý...'
                        : selectedPaymentMethod === 'PM_VNPAY'
                        ? 'Thanh toán với VNPay'
                        : selectedPaymentMethod === 'PM_COD'
                        ? 'Xác nhận (thanh toán tại phòng khám)'
                        : 'Xác nhận thanh toán'}
                    </button>
                  )}
                </div>
              </div>
              <p className="mt-2 text-xs text-gray-600 text-center">
                Bằng cách nhấn nút xác nhận, bạn đã đồng ý với{' '}
                <a href="#" className="text-blue-600 hover:underline">các điều khoản và điều kiện đặt khám</a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BookingPage;
