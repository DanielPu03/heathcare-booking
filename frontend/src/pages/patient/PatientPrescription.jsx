import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../config/api';

function PatientPrescription() {
  const { id } = useParams();
  const [prescription, setPrescription] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPrescription();
  }, [id]);

  const fetchPrescription = async () => {
    try {
      const response = await api.get(`/prescriptions/${id}`);
      const data = response.data.data?.prescription || response.data.data || response.data;
      setPrescription(data);
    } catch (error) {
      console.error('Error fetching prescription:', error);
      setPrescription(null);
    } finally {
      setLoading(false);
    }
  };

  const parseMedications = (medications) => {
    if (!medications) return [];
    if (typeof medications === 'string') {
      try {
        return JSON.parse(medications);
      } catch (e) {
        return [medications];
      }
    }
    return medications;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">Đang tải đơn thuốc...</p>
      </div>
    );
  }

  if (!prescription) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <p className="text-gray-500">Không tìm thấy đơn thuốc</p>
        </div>
      </div>
    );
  }

  const medications = parseMedications(prescription.medications);
  const doctor = prescription.prescriptionDoctor || {};
  const patient = prescription.prescriptionPatient || {};
  const history = prescription.history || {};
  const createdAt = prescription.createdAt
    ? new Date(prescription.createdAt).toLocaleString('vi-VN')
    : 'Chưa cập nhật';

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-md mx-auto bg-white rounded-lg shadow p-6 space-y-4">
        <div className="text-center border-b pb-4">
          <h1 className="text-xl font-bold text-gray-900">ĐƠN THUỐC</h1>
          <p className="text-sm text-gray-500">Healthcare Booking</p>
        </div>

        <div className="space-y-2 text-sm">
          <p>
            <span className="font-medium text-gray-700">Bệnh nhân:</span>{' '}
            {`${patient.firstName || ''} ${patient.lastName || ''}`.trim()}
          </p>
          <p>
            <span className="font-medium text-gray-700">Bác sĩ:</span>{' '}
            {`BS. ${doctor.firstName || ''} ${doctor.lastName || ''}`.trim()}
          </p>
          <p>
            <span className="font-medium text-gray-700">Ngày kê:</span> {createdAt}
          </p>
          {history?.booking?.date && (
            <p>
              <span className="font-medium text-gray-700">Ngày khám:</span>{' '}
              {new Date(history.booking.date).toLocaleDateString('vi-VN')}
            </p>
          )}
        </div>

        <div>
          <h2 className="font-semibold text-gray-900 mb-2">Danh sách thuốc</h2>
          {medications.length > 0 ? (
            <div className="space-y-3">
              {medications.map((med, index) => (
                <div
                  key={index}
                  className="border border-gray-200 rounded-lg p-3 bg-gray-50"
                >
                  <p className="font-medium text-gray-900">{index + 1}. {med.name}</p>
                  <div className="text-sm text-gray-600 mt-1 space-y-1">
                    {med.dosage && <p>Liều dùng: {med.dosage}</p>}
                    {med.quantity && <p>Số lượng: {med.quantity}</p>}
                    {med.timeOfDay && (
                      <p>Thời điểm: {Array.isArray(med.timeOfDay) ? med.timeOfDay.join(', ') : med.timeOfDay}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">Không có thuốc trong đơn</p>
          )}
        </div>

        {prescription.notes && (
          <div>
            <h2 className="font-semibold text-gray-900 mb-2">Ghi chú</h2>
            <p className="text-sm text-gray-700 whitespace-pre-line">{prescription.notes}</p>
          </div>
        )}

        <div className="border-t pt-4 text-center">
          <p className="text-xs text-gray-400">
            Vui lòng mang đơn thuốc khi đến nhà thuốc hoặc liên hệ bác sĩ nếu cần tư vấn thêm.
          </p>
        </div>
      </div>
    </div>
  );
}

export default PatientPrescription;