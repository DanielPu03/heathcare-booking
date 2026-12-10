import { useState } from 'react';
import { Link } from 'react-router-dom';
import FeaturedDoctors from '../components/FeaturedDoctors';
import FeaturedClinics from '../components/FeaturedClinics';
import SpecialtySection from '../components/SpecialtySection';
import SecuritySection from '../components/SecuritySection';

function Home() {
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    // Implement search logic
  };

  return (
    <main>
      {/* Hero Section */}
      <section id="main" className="relative overflow-hidden bg-blue-600">
        <div className="relative z-20 max-w-7xl mx-auto px-4 py-16 lg:px-6 md:min-h-[520px] flex flex-col justify-center">
          <div className="max-w-4xl mx-auto">
            <div className="flex flex-col justify-center items-center text-center">
              <h1 className="text-white font-bold text-xl md:text-4xl">
               Healthcare Booking
              </h1>
              <p className="text-white text-sm md:text-lg mt-2">
                Đặt khám với website Healthcare Booking<br />
               Website đa dạng phòng khám, chuyên khoa, nhiều bác sĩ chuyên môn giúp bạn dễ dàng đặt khám bệnh.
              </p>
            </div>
            
            <div className="wrapper-search flex flex-col gap-3 pt-6">
              <form onSubmit={handleSearch} id="home-search" action=".">
                <div className="relative flex items-center">
                  <input
                    list="list-popular-keywords"
                    type="search"
                    className="form-control main-search w-full px-4 py-3 rounded-lg border-0 focus:outline-none focus:ring-2 focus:ring-blue-300 bg-white text-gray-800"
                    placeholder="Triệu chứng, bác sĩ, bệnh viện..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <button
                    type="submit"
                    aria-label="Tìm"
                    className="absolute bg-transparent flex border-0 right-0 p-4"
                  >
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="cursor-pointer">
                      <path
                        d="M9 17A8 8 0 10 9 1a8 8 0 000 16zM19 19l-4.35-4.35"
                        stroke="white"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
        
        <div className="absolute z-0 bottom-0 right-0">
          <img
            width="676"
            height="520"
            alt="Healthcare Booking"
            className="opacity-40 lg:opacity-100"
            src="https://youmed.vn/dat-kham/assets/images/your-medical-booking.webp?width=1352"
            srcSet="https://youmed.vn/dat-kham/assets/images/your-medical-booking.webp?width=676 1x, https://youmed.vn/dat-kham/assets/images/your-medical-booking.webp?width=1352 2x"
          />
        </div>
      </section>

      {/* Bookmark Services Section */}
      <section className="py-10 bg-gradient-to-b from-white to-blue-50">
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Dịch vụ đặt khám</h2>
            <p className="text-gray-600 text-base">Đặt lịch khám nhanh chóng và thuận tiện</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link to="/doctors" className="group bg-white rounded-xl p-6 shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100 text-center">
              <h3 className="text-lg font-bold text-gray-900 mb-2">Đặt khám bác sĩ</h3>
              <p className="text-gray-600 text-sm">Chọn bác sĩ theo chuyên môn và đặt lịch khám không cần chờ đợi</p>
            </Link>
            
            <Link to="/booking/clinics" className="group bg-white rounded-xl p-6 shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100 text-center">
              <h3 className="text-lg font-bold text-gray-900 mb-2">Đặt khám phòng khám</h3>
              <p className="text-gray-600 text-sm">Đa dạng phòng khám với nhiều chuyên khoa và dịch vụ y tế</p>
            </Link>
            
            <Link to="/booking/specialties" className="group bg-white rounded-xl p-6 shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100 text-center">
              <h3 className="text-lg font-bold text-gray-900 mb-2">Chuyên khoa</h3>
              <p className="text-gray-600 text-sm">Tìm kiếm và đặt lịch theo chuyên khoa phù hợp với nhu cầu</p>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Doctors Section */}
      <FeaturedDoctors />

      {/* Featured Clinics Section */}
      <FeaturedClinics />

      {/* Specialty Section */}
      <SpecialtySection />

      {/* Security Section */}
      <SecuritySection />
    </main>
  );
}

export default Home;
