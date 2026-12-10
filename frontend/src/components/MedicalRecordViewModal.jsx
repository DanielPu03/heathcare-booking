import { useMemo, useState, useEffect } from 'react';
import api from '../config/api';

function Info({ label, value }) {
  return (
    <div>
      <p className="text-gray-500 text-xs mb-1">{label}</p>
      <p className="font-medium text-gray-900">{value || 'Chưa cập nhật'}</p>
    </div>
  );
}

function InfoBlock({ label, value }) {
  return (
    <div>
      <p className="font-medium text-gray-700 mb-1">{label}</p>
      <p className="text-gray-600 whitespace-pre-line">{value || 'Chưa cập nhật'}</p>
    </div>
  );
}

function MedicalRecordViewModal({ record, appointment, formatTime, onClose, onBack }) {
  const rawMedications = record?.prescription?.medications || [];
  const normalizedMeds = useMemo(() => {
    let medications = rawMedications;
    if (typeof medications === 'string') {
      try {
        medications = JSON.parse(medications);
      } catch {
        medications = [];
      }
    }
    if (!Array.isArray(medications)) return [];
    if (medications.length > 0 && typeof medications[0] === 'string') {
      try {
        return medications.map((m) => (typeof m === 'string' ? JSON.parse(m) : m));
      } catch {
        return [];
      }
    }
    return medications;
  }, [rawMedications]);

  const files = useMemo(() => {
    if (!record?.files) return [];
    try {
      return typeof record.files === 'string' ? JSON.parse(record.files) : record.files || [];
    } catch {
      return [];
    }
  }, [record?.files]);

  const API_BASE = (api.defaults.baseURL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');
  const getFileUrl = (file) => {
    if (!file) return '#';
    const filename = (() => {
      try {
        const url = new URL(file, API_BASE);
        return url.pathname.split('/').pop();
      } catch {
        return file.replace(/^.*[\\/]/, '');
      }
    })();
    return `${API_BASE}/uploads/histories/${filename}`;
  };

  const patient = record?.patient || {};
  const doctor = record?.historyDoctor || appointment?.doctor || {};
  const booking = record?.booking || {};
  const clinic = appointment?.clinic || {};
  const specialties = appointment?.doctor?.specialties || [];

  const [statusOptions, setStatusOptions] = useState([]);
  const [paymentStatusOptions, setPaymentStatusOptions] = useState([]);
  const [paymentMethodOptions, setPaymentMethodOptions] = useState([]);

  useEffect(() => {
    const fetchAllcodes = async () => {
      try {
        const [statusRes, paymentStatusRes, paymentMethodRes] = await Promise.all([
          api.get('/allcodes?type=STATUS'),
          api.get('/allcodes?type=PAYMENT_STATUS'),
          api.get('/allcodes?type=PAYMENT_METHOD'),
        ]);
        setStatusOptions(statusRes.data.data?.allcodes || []);
        setPaymentStatusOptions(paymentStatusRes.data.data?.allcodes || []);
        setPaymentMethodOptions(paymentMethodRes.data.data?.allcodes || []);
      } catch (error) {
        console.error('Error fetching allcodes:', error);
      }
    };
    fetchAllcodes();
  }, []);

  const getLabel = (options, key) => {
    if (!key) return 'Chưa cập nhật';
    const found = options.find((opt) => opt.keyMap === key);
    return found?.valueVi || key;
  };

  const genderText = (() => {
    const g = String(patient?.gender || appointment?.patientGender || '').toLowerCase().trim();
    if (['m', 'male', 'nam'].includes(g)) return 'Nam';
    if (['f', 'female', 'nữ', 'nu'].includes(g)) return 'Nữ';
    if (['o', 'other', 'khác', 'khac'].includes(g)) return 'Khác';
    return patient?.gender || appointment?.patientGender || 'Chưa cập nhật';
  })();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/70 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white p-6">
          <div className="flex items-center gap-3">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
                aria-label="Quay lại danh sách"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
            )}
            <h3 className="text-xl font-bold text-gray-900">Hồ sơ bệnh án</h3>
            {record?.parentHistoryId && (
              <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs font-medium rounded">
                Tái khám
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* 1. Thông tin lần khám */}
          <section className="rounded-lg border border-gray-100 bg-gray-50 p-4">
            <h4 className="mb-4 text-lg font-semibold text-gray-900">1. Thông tin lần khám</h4>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Info
                label="Mã lịch khám"
                value={appointment?.bookingCode || appointment?.token || booking?.id}
              />
              <Info
                label="Ngày khám"
                value={
                  booking?.date
                    ? `${new Date(booking.date).toLocaleDateString('vi-VN')} ${
                        formatTime ? formatTime(booking.timeType) : booking.timeType || ''
                      }`
                    : 'Chưa cập nhật'
                }
              />
              <Info
                label="Bác sĩ"
                value={`BS. ${doctor?.firstName || ''} ${doctor?.lastName || ''}`.trim()}
              />
              <Info
                label="Chuyên khoa"
                value={
                  specialties.length > 0
                    ? specialties.map((s) => s.name).join(', ')
                    : 'Chưa cập nhật'
                }
              />
              <Info
                label="Phòng khám"
                value={
                  clinic.name
                    ? `${clinic.name}${clinic.address ? ` - ${clinic.address}` : ''}`
                    : 'Chưa cập nhật'
                }
              />
              <Info
                label="Loại khám"
                value={record?.parentHistoryId ? 'Tái khám' : 'Khám mới'}
              />
              <Info
                label="Trạng thái lịch khám"
                value={getLabel(statusOptions, appointment?.statusId)}
              />
              <Info
                label="Trạng thái thanh toán"
                value={getLabel(paymentStatusOptions, appointment?.payment?.paymentStatus)}
              />
              <Info
                label="Phương thức thanh toán"
                value={getLabel(paymentMethodOptions, appointment?.payment?.paymentMethod)}
              />
            </div>
          </section>

          {/* 2. Thông tin bệnh nhân */}
          <section className="rounded-lg border border-gray-100 bg-gray-50 p-4">
            <h4 className="mb-4 text-lg font-semibold text-gray-900">2. Thông tin bệnh nhân</h4>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Info
                label="Họ tên"
                value={`${patient?.firstName || ''} ${patient?.lastName || ''}`.trim()}
              />
              <Info
                label="Ngày sinh"
                value={
                  patient?.dob
                    ? new Date(patient.dob).toLocaleDateString('vi-VN')
                    : appointment?.patientDOB
                    ? new Date(appointment.patientDOB).toLocaleDateString('vi-VN')
                    : 'Chưa cập nhật'
                }
              />
              <Info label="Giới tính" value={genderText} />
              <Info
                label="Số điện thoại"
                value={
                  patient?.phoneNumber || patient?.phonenumber || appointment?.patientPhone || 'Chưa cập nhật'
                }
              />
            </div>
          </section>

          {/* 3. Nội dung khám */}
          <section className="rounded-lg border border-gray-100 bg-gray-50 p-4">
            <h4 className="mb-4 text-lg font-semibold text-gray-900">3. Nội dung khám</h4>
            <div className="space-y-4 text-sm">
              <InfoBlock label="Lý do khám" value={booking?.reason} />
              <InfoBlock label="Kết quả khám" value={record?.description} />
            </div>
          </section>



          {record?.parentHistory && (
            <section className="rounded-lg border border-purple-200 bg-purple-50 p-4">
              <h4 className="mb-4 text-lg font-semibold text-gray-900">Hồ sơ khám trước</h4>
              <div className="space-y-4 text-sm">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <Info
                    label="Ngày khám trước"
                    value={
                      record.parentHistory.createdAt
                        ? new Date(record.parentHistory.createdAt).toLocaleDateString('vi-VN')
                        : 'Chưa xác định'
                    }
                  />
                  <Info
                    label="Bác sĩ điều trị trước"
                    value={`BS. ${record.parentHistory.historyDoctor?.firstName || ''} ${record.parentHistory.historyDoctor?.lastName || ''}`.trim()}
                  />
                </div>
                <InfoBlock label="Kết quả khám trước" value={record.parentHistory.description} />
              </div>
            </section>
          )}

          {/* 4. Đơn thuốc */}
          <section className="rounded-lg border border-gray-100 bg-gray-50 p-4">
            <h4 className="mb-4 text-lg font-semibold text-gray-900">4. Đơn thuốc</h4>
            {normalizedMeds.length === 0 ? (
              <p className="text-sm text-gray-500">Không có đơn thuốc</p>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="p-3 text-left font-medium text-gray-700">STT</th>
                      <th className="p-3 text-left font-medium text-gray-700">Tên thuốc</th>
                      <th className="p-3 text-left font-medium text-gray-700">Liều dùng</th>
                      <th className="p-3 text-left font-medium text-gray-700">Số lượng</th>
                      <th className="p-3 text-left font-medium text-gray-700">Thời điểm</th>
                    </tr>
                  </thead>
                  <tbody>
                    {normalizedMeds.map((med, idx) => (
                      <tr key={idx} className="border-t border-gray-100">
                        <td className="p-3">{idx + 1}</td>
                        <td className="p-3">{med.name || '-'}</td>
                        <td className="p-3">{med.dosage || '-'}</td>
                        <td className="p-3">{med.quantity || '-'}</td>
                        <td className="p-3">{
                          Array.isArray(med.timeOfDay)
                            ? med.timeOfDay.join(', ')
                            : med.timeOfDay || med.instructions || '-'
                        }</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="p-3 border-t border-gray-200 text-sm">
                  <p className="font-medium text-gray-700 mb-1">Ghi chú đơn thuốc</p>
                  <p className="text-gray-600 whitespace-pre-line">{record?.prescription?.notes || 'Không có ghi chú'}</p>
                </div>
              </div>
            )}
          </section>

          {/* 5. Thông tin bổ sung */}
          <section className="rounded-lg border border-gray-100 bg-gray-50 p-4">
            <h4 className="mb-4 text-lg font-semibold text-gray-900">5. Thông tin bổ sung</h4>
            <div className="space-y-4 text-sm">
              {files.length > 0 ? (
                <div>
                  <p className="mb-2 font-medium text-gray-700">Tài liệu / hình ảnh xét nghiệm</p>
                  <div className="flex flex-wrap gap-2">
                    {files.map((file, idx) => (
                      <a
                        key={idx}
                        href={getFileUrl(file)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 rounded-lg bg-blue-100 px-4 py-2 text-sm text-blue-700 hover:bg-blue-200"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                          />
                        </svg>
                        File {idx + 1}
                      </a>
                    ))}
                  </div>
                </div>
              ) : (
                <InfoBlock label="Tài liệu / hình ảnh xét nghiệm" value="Chưa có" />
              )}
            </div>
          </section>

          {record?.reexaminationDate && (
            <section className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
              <h4 className="mb-4 text-lg font-semibold text-gray-900">Thông tin tái khám</h4>
              <p className="text-sm text-gray-700">
                Bác sĩ đề nghị tái khám vào ngày{' '}
                <span className="font-semibold">
                  {new Date(record.reexaminationDate).toLocaleDateString('vi-VN')}
                </span>
              </p>
            </section>
          )}

          {/* 5. Xác nhận của bác sĩ */}
          <section className="rounded-lg border border-gray-100 bg-gray-50 p-4">
            <h4 className="mb-4 text-lg font-semibold text-gray-900">5. XÁC NHẬN CỦA BÁC SĨ</h4>
            {record?.signature ? (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-green-700 bg-green-100 rounded-lg px-3 py-2 w-fit">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="font-semibold">ĐÃ KÝ XÁC NHẬN</span>
                </div>
                <img
                  src={record.signature}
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
                  {`BS. ${record?.historyDoctor?.firstName || record?.doctor?.firstName || ''} ${
                    record?.historyDoctor?.lastName || record?.doctor?.lastName || ''
                  }`.trim()}
                </p>
                <p className="text-sm text-gray-700">
                  <span className="font-medium">Thời gian ký:</span>{' '}
                  {record?.createdAt
                    ? new Date(record.createdAt).toLocaleString('vi-VN')
                    : 'Chưa cập nhật'}
                </p>
              </div>
            ) : (
              <InfoBlock label="Chữ ký bác sĩ" value="Chưa có" />
            )}
          </section>
        </div>

        <div className="flex justify-end border-t border-gray-200 p-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-gray-200 px-5 py-2 text-gray-700 hover:bg-gray-300"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}

export default MedicalRecordViewModal;
