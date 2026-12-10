import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import api from '../../config/api';
import { useAuth } from '../../hooks/useAuth';

function SpecialtyDetailPage() {
  const { id, specialtyId } = useParams();
  const currentSpecialtyId = specialtyId || id;
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const [specialty, setSpecialty] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentSpecialtyId) {
      fetchSpecialtyDetails();
    }
  }, [currentSpecialtyId]);

  const fetchSpecialtyDetails = async () => {
    try {
      setLoading(true);
      const [specialtyResponse, doctorsResponse] = await Promise.all([
        api.get(`/specialties/${currentSpecialtyId}`),
        api.get('/users/doctors'),
      ]);

      const specialtyData =
        specialtyResponse.data.data?.specialty ||
        specialtyResponse.data.specialty ||
        specialtyResponse.data;

      const doctorsData =
        doctorsResponse.data.data?.doctors ||
        doctorsResponse.data.doctors ||
        doctorsResponse.data ||
        [];

      // Lọc bác sĩ có chuyên khoa này
      const filteredDoctors = doctorsData.filter((doctor) =>
        doctor.specialties?.some(
          (s) => String(s.id) === String(currentSpecialtyId)
        )
      );

      setSpecialty(specialtyData);
      setDoctors(filteredDoctors);
    } catch (error) {
      console.error('Error fetching specialty details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookDoctor = (doctorId) => {
    if (!isAuthenticated) {
      alert('Bạn cần đăng nhập để đặt lịch khám.');
      navigate('/login?redirect=' + encodeURIComponent(location.pathname + location.search));
      return;
    }
    navigate(`/booking/${doctorId}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-gray-600">Đang tải...</div>
      </div>
    );
  }

  if (!specialty) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-gray-600">Không tìm thấy chuyên khoa</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-6">
      <div className="max-w-5xl mx-auto px-4 lg:px-6">
        {/* Specialty header */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-6 items-start">
            <div className="w-32 h-32 flex-shrink-0 rounded-xl overflow-hidden bg-gray-200 flex items-center justify-center">
              {specialty.image ? (
                <img
                  src={specialty.image}
                    alt={specialty.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-gray-400 text-4xl">🩺</span>
                )}
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                {specialty.name}
              </h1>
              {specialty.description && (
                <p className="text-gray-600 leading-relaxed">
                  {specialty.description}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Doctors list */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Bác sĩ {specialty.name}
          </h2>

          {doctors.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              Hiện chưa có bác sĩ nào trong chuyên khoa này.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {doctors.map((doctor) => (
                <div
                  key={doctor.id}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center flex-shrink-0">
                      {doctor.image ? (
                        <img
                          src={doctor.image}
                          alt={doctor.firstName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-gray-400 text-xl">👨‍⚕️</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900">
                        BS. {doctor.firstName} {doctor.lastName}
                      </h3>
                      <p className="text-sm text-gray-500 line-clamp-2">
                        {doctor.address || 'Chưa có địa chỉ'}
                      </p>
                      <div className="mt-3">
                        <button
                          onClick={() => handleBookDoctor(doctor.id)}
                          className="px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors"
                        >
                          Đặt lịch khám
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default SpecialtyDetailPage;
