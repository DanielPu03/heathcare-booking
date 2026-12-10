import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../config/api';

function ClinicBookingPage() {
  const navigate = useNavigate();
  const [clinics, setClinics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchClinics();
  }, []);

  const fetchClinics = async () => {
    try {
      setLoading(true);
      const response = await api.get('/clinics');
      const data = response.data.data?.clinics || response.data.clinics || response.data || [];
      setClinics(data);
    } catch (error) {
      console.error('Error fetching clinics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClinicClick = (clinicId) => {
    console.log('Clicked clinic ID:', clinicId);
    console.log('Navigating to:', `/clinics/${clinicId}`);
    navigate(`/clinics/${clinicId}`);
  };

  const filteredClinics = clinics.filter(clinic =>
    clinic.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    clinic.address?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-gray-600">Đang tải...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto py-6">
        <div className="px-4 lg:px-6 mb-10">
          <h2 className="text-2xl font-bold">Đa dạng phòng khám</h2>
          <p className="text-sm font-medium text-gray-500 mb-4">Đặt khám dễ dàng và tiện lợi hơn với các phòng khám cùng nhiều chuyên khoa</p>
          <div className="relative">
            <input
              type="text"
              placeholder="Tìm kiếm phòng khám..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <svg className="absolute left-3 top-3 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        <div className="divide-y">
          {filteredClinics.length === 0 ? (
            <div className="text-center py-12 px-4">
              <p className="text-gray-500">Không tìm thấy phòng khám nào</p>
            </div>
          ) : (
            filteredClinics.map((clinic) => (
              <div key={clinic.id} className="flex flex-col lg:flex-row gap-2 flex-1 p-4">
                <div
                  onClick={() => handleClinicClick(clinic.id)}
                  className="flex flex-1 gap-4 flex-wrap group cursor-pointer"
                >
                  <div className={`relative aspect-square w-24 h-24 overflow-hidden mx-auto rounded-xl flex items-center justify-center ${clinic.image ? '' : 'bg-gray-200'}`}>
                    {clinic.image ? (
                      <img
                        src={clinic.image}
                        alt={clinic.name}
                        className="absolute inset-0 object-cover w-full h-full"
                      />
                    ) : (
                      <span className="text-gray-400 text-4xl">🏥</span>
                    )}
                  </div>
                  <div className="flex-1 text-gray-800">
                    <div className="flex items-center flex-wrap gap-2">
                      <h2 className="md:text-lg font-semibold group-hover:underline">
                        {clinic.name}
                      </h2>
                    </div>
                    <p className="opacity-80 font-medium line-clamp-2">
                      {clinic.address}
                    </p>
                    {clinic.description && (
                      <p className="text-gray-500 text-sm line-clamp-2 mt-1">{clinic.description}</p>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default ClinicBookingPage;
