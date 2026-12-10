import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import api from '../config/api';

function SpecialtySection() {
  const [specialties, setSpecialties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSpecialties();
  }, []);

  const fetchSpecialties = async () => {
    try {
      const response = await api.get('/specialties');
      const specialtiesData = response.data.data?.specialties || response.data.specialties || [];
      setSpecialties(specialtiesData);
    } catch (error) {
      console.error('Error fetching specialties:', error);
    } finally {
      setLoading(false);
    }
  };

  const visibleSpecialties = specialties.slice(0, 6);
  const hiddenSpecialties = specialties.slice(6);

  return (
    <section id="spec" className="bg-white">
      <div className="max-w-7xl mx-auto pt-10">
        <div className="flex justify-between items-center px-4 md:px-6 gap-4">
          <div>
            <h2 className="text-lg md:text-xl font-bold mb-0">Đặt lịch theo Chuyên khoa</h2>
            <p className="text-sm">Thuận tiện, an toàn và nhanh chóng trong việc đặt lịch và nhận kết quả</p>
          </div>
        </div>

        <div className="px-4 md:px-6">
          {loading ? (
            <div className="flex items-center justify-center py-10">
              <span className="text-gray-500">Đang tải...</span>
            </div>
          ) : specialties.length === 0 ? (
            <div className="flex items-center justify-center py-10">
              <span className="text-gray-500">Không có chuyên khoa nào</span>
            </div>
          ) : (
            <details className="group my-10">
              <summary className="grid grid-cols-3 lg:grid-cols-6 w-full cursor-pointer list-none">
                {visibleSpecialties.map((specialty) => (
                  <div key={specialty.id} className="col-span-1">
                    <Link
                      to={`/specialties/${specialty.id}`}
                      className="flex flex-col items-center p-4 font-medium text-center text-xs md:text-sm hover:shadow-lg rounded-xl transition"
                    >
                      <div className="rounded-full mb-2 w-16 h-16">
                        {specialty.image ? (
                          <img
                            loading="lazy"
                            height="64"
                            width="64"
                            src={specialty.image}
                            alt={specialty.name}
                          />
                        ) : (
                          <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                            <span className="text-gray-400 text-xs">No img</span>
                          </div>
                        )}
                      </div>
                      <h3>{specialty.name}</h3>
                    </Link>
                  </div>
                ))}

              <div className="col-span-3 lg:col-span-6 flex flex-1 justify-center pt-4 group-open:hidden">
                <div className="bg-white cursor-pointer rounded-full px-3 py-1.5 shadow flex items-center group hover:bg-blue-600 hover:text-white transition-all">
                  <span className="text-sm font-medium mr-2">Xem thêm</span>
                  <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                    <g fillRule="evenodd">
                      <path strokeWidth="2" stroke="currentColor" fill="none" d="M1 1l4 4-4 4" />
                    </g>
                  </svg>
                </div>
              </div>
            </summary>

            <div className="grid grid-cols-3 lg:grid-cols-6">
              {hiddenSpecialties.map((specialty) => (
                <div key={specialty.id} className="col-span-1">
                  <Link
                    to={`/specialties/${specialty.id}`}
                    className="flex flex-col items-center p-4 font-medium text-center text-xs md:text-sm hover:shadow-lg rounded-xl transition"
                  >
                    <div className="rounded-full mb-2 w-16 h-16">
                        {specialty.image ? (
                          <img
                            loading="lazy"
                            height="64"
                            width="64"
                            src={specialty.image}
                            alt={specialty.name}
                          />
                        ) : (
                          <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                            <span className="text-gray-400 text-xs">No img</span>
                          </div>
                        )}
                      </div>
                      <h3>{specialty.name}</h3>
                    </Link>
                  </div>
                ))}
              </div>
            </details>
          )}
        </div>
      </div>
    </section>
  );
}

export default SpecialtySection;
