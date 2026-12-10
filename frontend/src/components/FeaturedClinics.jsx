import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import api from '../config/api';

function FeaturedClinics() {
  const [clinics, setClinics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scrollPosition, setScrollPosition] = useState(0);
  const containerRef = useState(null)[0];

  useEffect(() => {
    fetchClinics();
  }, []);

  const fetchClinics = async () => {
    try {
      const response = await api.get('/clinics');
      const clinicsData = response.data.data?.clinics || response.data.clinics || [];
      setClinics(clinicsData.slice(0, 10));
    } catch (error) {
      console.error('Error fetching clinics:', error);
    } finally {
      setLoading(false);
    }
  };

  const scrollLeft = () => {
    if (containerRef) {
      containerRef.scrollBy({ left: -300, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    if (containerRef) {
      containerRef.scrollBy({ left: 300, behavior: 'smooth' });
    }
  };

  return (
    <section className="bg-white">
      <div className="max-w-7xl mx-auto pt-6 relative">
        <div className="flex justify-between items-center px-4 md:px-6 gap-4 pb-4">
          <div>
            <h2 className="text-lg md:text-xl font-bold mb-0">Đặt khám phòng khám</h2>
            <p className="hidden md:block text-sm">
              Đa dạng phòng khám với nhiều chuyên khoa khác nhau như Sản - Nhi, Tai Mũi họng, Da Liễu, Tiêu Hoá...
            </p>
          </div>
          <Link
            to="/clinics"
            className="bg-blue-600 px-3 group hover:text-white hover:bg-blue-900 transition-colors text-white py-1.5 rounded-full flex items-center"
          >
            <span className="font-semibold whitespace-nowrap text-sm">Xem thêm</span>
            <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" className="ml-2">
              <g fillRule="evenodd">
                <path strokeWidth="2" stroke="currentColor" fill="none" d="M0 5h8" className="opacity-0 group-hover:opacity-100 transition-opacity" />
                <path strokeWidth="2" stroke="currentColor" fill="none" d="M1 1l4 4-4 4" className="group-hover:translate-x-1 transition-transform" />
              </g>
            </svg>
          </Link>
        </div>

        <div className="relative">
          <button
            onClick={scrollLeft}
            aria-label="prev"
            className="hidden md:flex w-9 h-9 items-center justify-center z-20 absolute left-0 top-1/2 -translate-y-1/2 bg-white rounded-full shadow-md hover:bg-blue-600 hover:text-white"
          >
            <svg width="10" height="14" viewBox="0 0 10 14" className="rotate-180">
              <path d="M4.06 1.082 2.637 2.603l4.318 4.619-4.318 4.619 1.423 1.522 5.741-6.141z" fill="currentColor" />
            </svg>
          </button>
          <button
            onClick={scrollRight}
            aria-label="next"
            className="hidden md:flex w-9 h-9 items-center justify-center z-20 absolute right-0 top-1/2 -translate-y-1/2 bg-white rounded-full shadow-md hover:bg-blue-600 hover:text-white"
          >
            <svg width="10" height="14" viewBox="0 0 10 14">
              <path d="M4.06 1.082 2.637 2.603l4.318 4.619-4.318 4.619 1.423 1.522 5.741-6.141z" fill="currentColor" />
            </svg>
          </button>

          <div
            ref={containerRef}
            className="clinic-items relative flex pt-8 pb-4 mx-4 gap-4 overflow-x-auto"
          >
            {loading ? (
              <div className="flex items-center justify-center w-full py-8">
                <span className="text-gray-500">Đang tải...</span>
              </div>
            ) : clinics.length === 0 ? (
              <div className="flex items-center justify-center w-full py-8">
                <span className="text-gray-500">Không có phòng khám nào</span>
              </div>
            ) : (
              clinics.map((clinic) => (
                <Link
                  key={clinic.id}
                  to={`/clinics/${clinic.id}`}
                  className="select-none group relative snap-center shrink-0 last:mr-4 md:last:mr-6 w-[280px] flex flex-col rounded-xl border border-slate-200 overflow-hidden hover:shadow-md"
                >
                  <div className="flex flex-1 flex-col text-gray-800 p-4">
                    <div className="w-24 h-24 aspect-square relative rounded-md overflow-hidden flex-none mx-auto border border-slate-200">
                      {clinic.image ? (
                        <img
                          width="96"
                          height="96"
                          className="aspect-video w-full h-full object-contain absolute inset-0"
                          alt={clinic.name}
                          src={clinic.image}
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                          <span className="text-gray-400 text-xs">No img</span>
                        </div>
                      )}
                    </div>
                    <h3 className="text-base font-semibold mt-4 group-hover:underline group-hover:underline-offset-2 group-hover:text-blue-600">
                      {clinic.name}
                    </h3>
                    <h4 className="line-clamp-2 text-sm">{clinic.address}</h4>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default FeaturedClinics;
