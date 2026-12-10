import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../config/api';
import MedicalRecordViewModal from '../../components/MedicalRecordViewModal';

function ExaminationPage() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [examData, setExamData] = useState({
    diagnosis: '',
    conclusion: '',
    files: [],
    medications: [],
    prescriptionNotes: '',
    reexaminationDate: ''
  });
  const [timeAllcodes, setTimeAllcodes] = useState([]);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [showPreviousRecord, setShowPreviousRecord] = useState(false);
  const [previousRecord, setPreviousRecord] = useState(null);
  const [previousRecordLoading, setPreviousRecordLoading] = useState(false);
  const [showHistoryList, setShowHistoryList] = useState(false);
  const [patientHistoryList, setPatientHistoryList] = useState([]);
  const [historyListLoading, setHistoryListLoading] = useState(false);
  const [hasHistory, setHasHistory] = useState(false);
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  const [signatureData, setSignatureData] = useState('');
  const [signatureTime, setSignatureTime] = useState(null);
  const [signatureConfirmed, setSignatureConfirmed] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const canvasRef = useRef(null);

  useEffect(() => {
    fetchBooking();
    fetchTimeAllcodes();
  }, [bookingId]);

  useEffect(() => {
    if (booking?.patientId) {
      checkHasHistory();
    }
  }, [booking]);

  const fetchBooking = async () => {
    try {
      const response = await api.get(`/bookings/${bookingId}`);
      setBooking(response.data.data.booking || response.data.data);
    } catch (error) {
      console.error('Error fetching booking:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTimeAllcodes = async () => {
    try {
      const response = await api.get('/allcodes?type=TIME');
      const data = response.data.data?.allcodes || response.data.allcodes || response.data || [];
      setTimeAllcodes(data);
    } catch (error) {
      console.error('Error fetching time allcodes:', error);
    }
  };

  const formatTime = (timeType) => {
    const timeCode = timeAllcodes.find(t => t.keyMap === timeType);
    return timeCode?.valueVi || timeType;
  };

  const parseFiles = (data) => {
    if (!data) return data;
    const next = { ...data };
    if (typeof next.files === 'string') {
      const trimmed = next.files.trim();
      if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
        try {
          next.files = JSON.parse(trimmed);
        } catch (e) {
          console.error('Error parsing files:', e);
          next.files = trimmed;
        }
      } else if (trimmed) {
        next.files = [trimmed];
      } else {
        next.files = [];
      }
    }
    return next;
  };

  const getReexaminationHistoryList = (histories) => {
    // Chỉ lấy chuỗi lịch sử dẫn đến lịch tái khám hiện tại
    const parentHistory = histories.find((h) => h.bookingId === booking.parentBookingId);
    const chain = [];
    const visited = new Set();
    let current = parentHistory;
    while (current && !visited.has(current.id)) {
      chain.push(current);
      visited.add(current.id);
      current = histories.find((h) => h.id === current.parentHistoryId);
    }
    return chain.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  };

  const checkHasHistory = async () => {
    if (!booking?.patientId) return;
    try {
      const response = await api.get(`/histories/patient/${booking.patientId}`);
      const data = response.data.data?.histories || response.data.histories || response.data || [];
      const allHistories = data.map(parseFiles);
      const chain = getReexaminationHistoryList(allHistories);
      setHasHistory(chain.length > 0);
    } catch (error) {
      console.error('Error checking patient history:', error);
      setHasHistory(false);
    }
  };

  const fetchPatientHistoryList = async () => {
    if (!booking?.patientId) return;
    try {
      setHistoryListLoading(true);
      const response = await api.get(`/histories/patient/${booking.patientId}`);
      const data = response.data.data?.histories || response.data.histories || response.data || [];
      const allHistories = data.map(parseFiles);
      const chain = getReexaminationHistoryList(allHistories);
      setPatientHistoryList(chain);
      if (chain.length === 0) {
        alert('Bệnh nhân chưa có lịch sử khám nào');
      } else {
        setShowHistoryList(true);
      }
    } catch (error) {
      console.error('Error fetching patient history list:', error);
      alert('Không tìm thấy lịch sử khám');
    } finally {
      setHistoryListLoading(false);
    }
  };

  const handleViewHistory = (history) => {
    setPreviousRecord(history);
    setShowHistoryList(false);
    setShowPreviousRecord(true);
  };

  const handleAddMedication = () => {
    setExamData(prev => ({
      ...prev,
      medications: [...prev.medications, { name: '', dosage: '', quantity: '', timeOfDay: [] }]
    }));
  };

  const handleRemoveMedication = (index) => {
    setExamData(prev => ({
      ...prev,
      medications: prev.medications.filter((_, i) => i !== index)
    }));
  };

  const handleMedicationChange = (index, field, value) => {
    setExamData(prev => ({
      ...prev,
      medications: prev.medications.map((med, i) =>
        i === index ? { ...med, [field]: value } : med
      )
    }));
  };

  const handleTimeOfDayChange = (index, time) => {
    setExamData(prev => ({
      ...prev,
      medications: prev.medications.map((med, i) => {
        if (i !== index) return med;
        const current = med.timeOfDay || [];
        const updated = current.includes(time)
          ? current.filter((t) => t !== time)
          : [...current, time];
        return { ...med, timeOfDay: updated };
      })
    }));
  };

  const handleSaveDraft = async () => {
    alert('Đã lưu tạm (demo - chưa có API lưu draft)');
  };

  const handleFileUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    try {
      const formData = new FormData();
      for (let i = 0; i < files.length; i++) {
        formData.append('historyFiles', files[i]);
      }

      const response = await api.post('/upload/history-files', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const uploadedFileUrls = response.data.data?.files?.map(f => f.url) || [];
      setUploadedFiles(prev => [...prev, ...uploadedFileUrls]);
      setExamData(prev => ({ ...prev, files: [...prev.files, ...uploadedFileUrls] }));
    } catch (error) {
      console.error('Error uploading files:', error);
      alert('Upload file thất bại');
    }
  };

  const getCanvasCoordinates = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;
    if (e.touches && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  const startDrawing = (e) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const { x, y } = getCanvasCoordinates(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
    setHasDrawn(true);
  };

  const draw = (e) => {
    e.preventDefault();
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const { x, y } = getCanvasCoordinates(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = (e) => {
    e.preventDefault();
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx.closePath();
    }
    setIsDrawing(false);
  };

  const initCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#000000';
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const handleOpenSignatureModal = () => {
    setShowSignatureModal(true);
    setSignatureConfirmed(false);
    setHasDrawn(false);
    setSignatureData('');
    setSignatureTime(null);
    setTimeout(initCanvas, 0);
  };

  const handleClearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
    setSignatureData('');
  };

  const handleConfirmSignature = () => {
    if (!hasDrawn) {
      alert('Vui lòng ký tên trước khi xác nhận');
      return;
    }
    if (!signatureConfirmed) {
      alert('Vui lòng tick xác nhận thông tin khám');
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataURL = canvas.toDataURL('image/png');
    setSignatureData(dataURL);
    setSignatureTime(new Date());
    setShowSignatureModal(false);
  };

  const handleCompleteExam = async (providedSignature) => {
    if (!booking) return;
    const sig = providedSignature || signatureData;
    if (!sig) {
      handleOpenSignatureModal();
      return;
    }

    try {
      const user = JSON.parse(localStorage.getItem('userInfo')) || {};
      const doctorId = user.id || user.userId || user.doctorId;

      // Create History
      const historyResponse = await api.post('/histories', {
        patientId: booking.patientId,
        doctorId: doctorId,
        bookingId: booking.id,
        description: `Chẩn đoán: ${examData.diagnosis}\nKết luận: ${examData.conclusion}`,
        files: JSON.stringify(examData.files),
        reexaminationDate: examData.reexaminationDate || null,
        signature: sig,
      });

      const historyId = historyResponse.data.data.history.id;

      // Create Prescription if medications exist
      if (examData.medications.length > 0 && examData.medications.some(m => m.name)) {
        await api.post('/prescriptions', {
          historyId: historyId,
          doctorId: doctorId,
          patientId: booking.patientId,
          medications: examData.medications.filter(m => m.name),
          notes: examData.prescriptionNotes
        });
      }

      // Update booking status to completed
      await api.patch(`/bookings/${booking.id}/status`, { statusId: 'S3' });

      alert('Đã hoàn thành khám bệnh và lưu hồ sơ bệnh án!');
      navigate('/doctor/dashboard/appointments');
    } catch (error) {
      console.error('Error submitting exam:', error);
      alert('Có lỗi xảy ra khi lưu hồ sơ bệnh án');
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-gray-100 flex items-center justify-center">Đang tải...</div>;
  }

  if (!booking) {
    return <div className="min-h-screen bg-gray-100 flex items-center justify-center">Không tìm thấy lịch khám</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-5xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg">
          {/* Header */}
          <div className="bg-blue-600 text-white px-6 py-4 rounded-t-lg">
            <h1 className="text-2xl font-bold">KHÁM BỆNH</h1>
          </div>

          <div className="p-6">
            {/* Back button */}
            <button
              onClick={() => navigate('/doctor/dashboard/appointments')}
              className="mb-6 text-blue-600 hover:text-blue-800 flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Quay lại
            </button>

            {/* Patient Info Section */}
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b">THÔNG TIN BỆNH NHÂN</h2>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Họ tên:</span>
                  <span className="ml-2 font-medium">{booking.patient?.firstName} {booking.patient?.lastName}</span>
                </div>
                <div>
                  <span className="text-gray-600">SĐT:</span>
                  <span className="ml-2 font-medium">{booking.patient?.phoneNumber}</span>
                </div>
                <div>
                  <span className="text-gray-600">Ngày khám:</span>
                  <span className="ml-2 font-medium">{new Date(booking.date).toLocaleDateString('vi-VN')}</span>
                </div>
                <div>
                  <span className="text-gray-600">Giờ khám:</span>
                  <span className="ml-2 font-medium">{formatTime(booking.timeType)}</span>
                </div>
                <div>
                  <span className="text-gray-600">Lý do khám:</span>
                  <span className="ml-2 font-medium">{booking.reason || '-'}</span>
                </div>
                <div>
                  <span className="text-gray-600">Mã phiếu:</span>
                  <span className="ml-2 font-medium">{booking.bookingCode || booking.token}</span>
                </div>
                <div>
                  <span className="text-gray-600">STT khám:</span>
                  <span className="ml-2 font-medium">{booking.stt || '-'}</span>
                </div>
              </div>

              {booking.patientId && hasHistory && (booking.isReexamination || booking.parentBookingId) && (
                <div className="mt-4">
                  <button
                    onClick={fetchPatientHistoryList}
                    disabled={historyListLoading}
                    className="px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 font-medium text-sm flex items-center gap-2 disabled:opacity-50"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    {historyListLoading ? 'Đang tải...' : 'Xem lịch sử khám'}
                  </button>
                </div>
              )}
            </div>

            {/* Exam Result Section */}
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b">KẾT QUẢ KHÁM</h2>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Chẩn đoán</label>
                <textarea
                  value={examData.diagnosis}
                  onChange={(e) => setExamData(prev => ({ ...prev, diagnosis: e.target.value }))}
                  placeholder="Nhập chẩn đoán..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Kết luận</label>
                <textarea
                  value={examData.conclusion}
                  onChange={(e) => setExamData(prev => ({ ...prev, conclusion: e.target.value }))}
                  placeholder="Nhập kết luận..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Khu vực tải file</label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition-colors">
                  <input
                    type="file"
                    multiple
                    onChange={handleFileUpload}
                    className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
                  />
                  <p className="text-sm text-gray-600 mt-2">Kéo thả file vào đây hoặc bấm để chọn file</p>
                  <p className="text-xs text-gray-400 mt-1">Hỗ trợ PDF, JPG, PNG • Tối đa 10MB</p>
                </div>
                {uploadedFiles.length > 0 && (
                  <div className="mt-2">
                    <p className="text-xs text-gray-500 mb-1">Đã upload:</p>
                    {uploadedFiles.map((url, index) => (
                      <div key={index} className="text-xs text-blue-600 truncate">{url}</div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Prescription Section */}
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b">ĐƠN THUỐC</h2>
              
              <table className="w-full mb-4">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Tên thuốc</th>
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Liều dùng</th>
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">SL</th>
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Thời điểm</th>
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {examData.medications.map((med, index) => (
                    <tr key={index} className="border-b">
                      <td className="px-4 py-2">
                        <input
                          type="text"
                          value={med.name}
                          onChange={(e) => handleMedicationChange(index, 'name', e.target.value)}
                          placeholder="Tên thuốc"
                          className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <input
                          type="text"
                          value={med.dosage}
                          onChange={(e) => handleMedicationChange(index, 'dosage', e.target.value)}
                          placeholder="Liều dùng"
                          className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <input
                          type="text"
                          value={med.quantity}
                          onChange={(e) => handleMedicationChange(index, 'quantity', e.target.value)}
                          placeholder="SL"
                          className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <div className="space-y-1">
                          <div className="flex gap-3">
                            {['Sáng', 'Trưa'].map((time) => (
                              <label key={time} className="flex items-center gap-1 text-sm text-gray-700">
                                <input
                                  type="checkbox"
                                  checked={(med.timeOfDay || []).includes(time)}
                                  onChange={() => handleTimeOfDayChange(index, time)}
                                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                />
                                {time}
                              </label>
                            ))}
                          </div>
                          <div className="flex gap-3">
                            {['Chiều', 'Tối'].map((time) => (
                              <label key={time} className="flex items-center gap-1 text-sm text-gray-700">
                                <input
                                  type="checkbox"
                                  checked={(med.timeOfDay || []).includes(time)}
                                  onChange={() => handleTimeOfDayChange(index, time)}
                                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                />
                                {time}
                              </label>
                            ))}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-2">
                        <button
                          type="button"
                          onClick={() => handleRemoveMedication(index)}
                          className="text-red-600 hover:text-red-800"
                        >
                          Xóa
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <button
                type="button"
                onClick={handleAddMedication}
                className="px-4 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50"
              >
                + Thêm thuốc
              </button>

              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Ghi chú đơn thuốc</label>
                <textarea
                  value={examData.prescriptionNotes}
                  onChange={(e) => setExamData(prev => ({ ...prev, prescriptionNotes: e.target.value }))}
                  placeholder="Nhập ghi chú đơn thuốc..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={2}
                />
              </div>
            </div>

            {/* Re-examination */}
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b">TÁI KHÁM</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ngày tái khám dự kiến (nếu có)
                  </label>
                  <input
                    type="date"
                    value={examData.reexaminationDate}
                    onChange={(e) => setExamData(prev => ({ ...prev, reexaminationDate: e.target.value }))}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">Để trống nếu không cần hẹn tái khám</p>
                </div>
              </div>
            </div>

            {/* Signature Confirmation */}
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b">XÁC NHẬN CHỮ KÝ BÁC SĨ</h2>
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                {signatureData ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-green-700 bg-green-100 rounded-lg px-3 py-2 w-fit">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="font-semibold">ĐÃ KÝ XÁC NHẬN</span>
                    </div>
                    <img
                      src={signatureData}
                      alt="Chữ ký bác sĩ"
                      className="h-32 w-auto rounded-lg border border-gray-200 bg-white object-contain"
                    />
                    <div className="flex items-start gap-2 text-sm text-gray-700">
                      <svg className="w-5 h-5 text-blue-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span>Tôi xác nhận thông tin khám bệnh trên là chính xác.</span>
                    </div>
                    <p className="text-sm text-gray-700">
                      <span className="font-medium">Bác sĩ:</span>{' '}
                      {(() => {
                        const doctor = booking?.doctor;
                        const user = JSON.parse(localStorage.getItem('userInfo')) || {};
                        return `BS. ${doctor?.firstName || user.firstName || ''} ${doctor?.lastName || user.lastName || ''}`.trim();
                      })()}
                    </p>
                    {signatureTime && (
                      <p className="text-sm text-gray-700">
                        <span className="font-medium">Thời gian ký:</span>{' '}
                        {new Date(signatureTime).toLocaleString('vi-VN')}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={handleOpenSignatureModal}
                      className="px-4 py-2 text-sm text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50"
                    >
                      Ký lại
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-sm text-gray-600">Bác sĩ cần ký xác nhận trước khi hoàn thành khám.</p>
                    <button
                      type="button"
                      onClick={handleOpenSignatureModal}
                      className="px-4 py-2 text-sm text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50"
                    >
                      Ký xác nhận
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 justify-end pt-6 border-t">
              <button
                onClick={() => handleCompleteExam()}
                disabled={!signatureData}
                title={!signatureData ? 'Vui lòng ký xác nhận trước khi hoàn thành khám' : ''}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Hoàn thành khám
              </button>
            </div>
          </div>
        </div>
      </div>

      {showSignatureModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/70 backdrop-blur-sm p-4">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6">
            <h3 className="text-lg font-bold text-gray-900 text-center mb-4">KÝ XÁC NHẬN HỒ SƠ KHÁM</h3>
            <div className="border-2 border-gray-300 rounded-lg overflow-hidden mb-4 bg-white">
              <canvas
                ref={canvasRef}
                width={360}
                height={180}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
                className="w-full h-44 cursor-crosshair"
                style={{ touchAction: 'none' }}
              />
            </div>
            <div className="mb-4">
              <button
                type="button"
                onClick={handleClearSignature}
                className="px-4 py-2 text-sm text-red-600 border border-red-600 rounded-lg hover:bg-red-50"
              >
                Xóa chữ ký
              </button>
            </div>
            <label className="flex items-start gap-2 mb-6 cursor-pointer">
              <input
                type="checkbox"
                checked={signatureConfirmed}
                onChange={(e) => setSignatureConfirmed(e.target.checked)}
                className="mt-1 rounded border-gray-300"
              />
              <span className="text-sm text-gray-700">
                Tôi xác nhận thông tin khám bệnh là chính xác và chịu trách nhiệm về nội dung trên.
              </span>
            </label>
            <div className="flex gap-4 justify-end">
              <button
                type="button"
                onClick={() => setShowSignatureModal(false)}
                className="px-5 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleConfirmSignature}
                className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Xác nhận ký
              </button>
            </div>
          </div>
        </div>
      )}

      {showHistoryList && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/70 backdrop-blur-sm p-4">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-3xl max-h-[80vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b p-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">Lịch sử khám của bệnh nhân</h3>
              <button
                onClick={() => setShowHistoryList(false)}
                className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-4">
              {patientHistoryList.length === 0 ? (
                <p className="text-center text-gray-500 py-8">Chưa có lịch sử khám nào</p>
              ) : (
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-left">
                    <tr>
                      <th className="p-3 font-medium text-gray-700">Ngày khám</th>
                      <th className="p-3 font-medium text-gray-700">Bác sĩ</th>
                      <th className="p-3 font-medium text-gray-700">Lý do</th>
                      <th className="p-3 font-medium text-gray-700"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {patientHistoryList.map((h) => (
                      <tr key={h.id} className="hover:bg-gray-50">
                        <td className="p-3">
                          {h.booking?.date
                            ? `${new Date(h.booking.date).toLocaleDateString('vi-VN')} ${formatTime(h.booking.timeType)}`
                            : '-'}
                        </td>
                        <td className="p-3">
                          {h.historyDoctor?.firstName} {h.historyDoctor?.lastName}
                        </td>
                        <td className="p-3 max-w-xs truncate">{h.booking?.reason || '-'}</td>
                        <td className="p-3 text-right">
                          <button
                            onClick={() => handleViewHistory(h)}
                            className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-xs"
                          >
                            Xem
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {showPreviousRecord && previousRecord && (
        <MedicalRecordViewModal
          record={previousRecord}
          appointment={{
            ...previousRecord.booking,
            doctor: previousRecord.historyDoctor,
          }}
          formatTime={formatTime}
          onClose={() => setShowPreviousRecord(false)}
          onBack={() => {
            setShowPreviousRecord(false);
            setShowHistoryList(true);
          }}
        />
      )}
    </div>
  );
}

export default ExaminationPage;
