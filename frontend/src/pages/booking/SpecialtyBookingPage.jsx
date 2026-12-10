import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../config/api';

function SpecialtyBookingPage() {
  const navigate = useNavigate();
  const [specialties, setSpecialties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchSpecialties();
  }, []);

  const fetchSpecialties = async () => {
    try {
      setLoading(true);
      const response = await api.get('/specialties');
      const data = response.data.data?.specialties || response.data.specialties || response.data || [];
      setSpecialties(data);
    } catch (error) {
      console.error('Error fetching specialties:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSpecialtyClick = (specialtyId) => {
    navigate(`/booking/specialty/${specialtyId}`);
  };

  const filteredSpecialties = specialties.filter(specialty =>
    specialty.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    specialty.description?.toLowerCase().includes(searchTerm.toLowerCase())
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
          <h2 className="text-2xl font-bold">Đa dạng chuyên khoa</h2>
          <p className="text-sm font-medium text-gray-500 mb-4">Đặt khám dễ dàng và tiện lợi hơn với các chuyên khoa đa dạng</p>
          <div className="relative">
            <input
              type="text"
              placeholder="Tìm kiếm chuyên khoa..."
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
          {filteredSpecialties.length === 0 ? (
            <div className="text-center py-12 px-4">
              <p className="text-gray-500">Không tìm thấy chuyên khoa nào</p>
            </div>
          ) : (
            filteredSpecialties.map((specialty) => (
              <div key={specialty.id} className="flex flex-col lg:flex-row gap-2 flex-1 p-4">
                <a
                  onClick={() => handleSpecialtyClick(specialty.id)}
                  className="flex flex-1 gap-4 flex-wrap group cursor-pointer"
                >
                  <div className={`relative aspect-square w-24 h-24 overflow-hidden mx-auto rounded-xl flex items-center justify-center ${specialty.image ? '' : 'bg-gray-200'}`}>
                    {specialty.image ? (
                      <img
                        src={specialty.image}
                        alt={specialty.name}
                        className="absolute inset-0 object-cover w-full h-full"
                      />
                    ) : (
                      <span className="text-gray-400 text-4xl">🩺</span>
                    )}
                  </div>
                  <div className="flex-1 text-gray-800">
                    <div className="flex items-center flex-wrap gap-2">
                      <h2 className="md:text-lg font-semibold group-hover:underline">
                        {specialty.name}
                      </h2>
                    </div>
                    {specialty.description && (
                      <p className="opacity-80 font-medium line-clamp-2">
                        {specialty.description}
                      </p>
                    )}
                  </div>
                </a>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default SpecialtyBookingPage;
