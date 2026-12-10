import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import api from '../config/api';

function FeaturedDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scrollPosition, setScrollPosition] = useState(0);
  const containerRef = useState(null)[0];

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      const response = await api.get('/users/doctors');
      const doctorsData = response.data.data?.doctors || response.data.doctors || [];
      const activeDoctors = doctorsData.filter(d => d.status === 'ACTIVE').slice(0, 10);
      setDoctors(activeDoctors);
    } catch (error) {
      console.error('Error fetching doctors:', error);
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
      <div className="max-w-7xl mx-auto pt-10 relative">
      <div className="flex justify-between items-center px-4 gap-4">
        <div>
          <h2 className="text-lg md:text-xl font-bold mb-0">Đặt khám bác sĩ</h2>
          <p className="hidden md:block text-sm">
            Phiếu khám kèm số thứ tự và thời gian của bạn được xác nhận.
          </p>
        </div>
        <Link
          to="/doctors"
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
          className="doctor-items relative flex pt-8 pb-4 mx-4 gap-4 overflow-x-auto"
        >
          {loading ? (
            <div className="flex items-center justify-center w-full py-8">
              <span className="text-gray-500">Đang tải...</span>
            </div>
          ) : doctors.length === 0 ? (
            <div className="flex items-center justify-center w-full py-8">
              <span className="text-gray-500">Không có bác sĩ nào</span>
            </div>
          ) : (
            doctors.map((doctor) => (
              <div
                key={doctor.id}
                className="select-none snap-start group flex flex-col shrink-0 last:mr-4 md:last:mr-6 w-[280px] max-w-[80%] border border-slate-200 rounded-xl overflow-hidden hover:shadow-md"
              >
                <div className="p-4 gap-4 flex flex-col flex-1 items-stretch">
                  <Link
                    to={`/doctors/${doctor.id}`}
                    className="w-24 h-24 rounded-full overflow-hidden border border-slate-200 mx-auto"
                    title={`Đặt khám với ${doctor.firstName} ${doctor.lastName}`}
                  >
                    {doctor.image ? (
                      <img
                        width="96"
                        height="96"
                        className="w-24 h-24 object-cover"
                        alt={`${doctor.firstName} ${doctor.lastName}`}
                        src={doctor.image}
                      />
                    ) : (
                      <div className="w-24 h-24 bg-gray-200 flex items-center justify-center">
                        <span className="text-gray-400 text-xs">No img</span>
                      </div>
                    )}
                  </Link>
                  <div className="text-center flex flex-col items-center text-gray-800">
                    <Link
                      to={`/doctors/${doctor.id}`}
                      title={`Đặt khám với ${doctor.firstName} ${doctor.lastName}`}
                    >
                      <h3 className="text-base font-semibold group-hover:underline underline-offset-2 group-hover:text-blue-600">
                        {doctor.firstName} {doctor.lastName}
                      </h3>
                    </Link>
                    <ul className="flex items-center my-1 overflow-hidden">
                      <li className="text-sm font-medium text-gray-600 relative specialties line-clamp-1">
                        <h4>{doctor.specialties?.[0]?.name || '-'}</h4>
                      </li>
                    </ul>
                    <h4 className="text-sm line-clamp-1">{doctor.clinics?.[0]?.name || '-'}</h4>
                  </div>
                </div>
                <Link
                  to={`/doctors/${doctor.id}`}
                  className="px-4 py-2 flex items-center border-t justify-between group-hover:text-blue-600"
                  title={`Đặt khám với ${doctor.firstName} ${doctor.lastName}`}
                >
                  <span className="font-semibold whitespace-nowrap text-sm">Đặt lịch khám</span>
                  <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" className="ml-2">
                    <g fillRule="evenodd">
                      <path strokeWidth="2" stroke="currentColor" fill="none" d="M0 5h8" className="opacity-0 group-hover:opacity-100 transition-opacity" />
                      <path strokeWidth="2" stroke="currentColor" fill="none" d="M1 1l4 4-4 4" className="group-hover:translate-x-1 transition-transform" />
                    </g>
                  </svg>
                </Link>
              </div>
            ))
          )}
        </div>
      </div>
      </div>
    </section>
  );
}

export default FeaturedDoctors;
