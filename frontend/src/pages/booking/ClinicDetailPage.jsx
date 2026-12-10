import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import api from '../../config/api';
import { useAuth } from '../../hooks/useAuth';

function ClinicDetailPage() {
  const { id, clinicId } = useParams();
  const currentClinicId = clinicId || id;
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const [clinic, setClinic] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('info');

  useEffect(() => {
    if (currentClinicId) {
      fetchClinicDetails();
    }
  }, [currentClinicId]);

  const fetchClinicDetails = async () => {
    try {
      setLoading(true);
      console.log('Fetching clinic details for ID:', currentClinicId);
      
      const [clinicResponse, doctorsResponse, schedulesResponse] = await Promise.all([
        api.get(`/clinics/${currentClinicId}`),
        api.get(`/users/doctors/clinic/${currentClinicId}`),
        api.get(`/clinic-schedules/clinic/${currentClinicId}`)
      ]);
      
      console.log('Clinic response:', clinicResponse.data);
      console.log('Doctors response:', doctorsResponse.data);
      console.log('Schedules response:', schedulesResponse.data);
      
      const clinicData = clinicResponse.data.data?.clinic || clinicResponse.data.clinic || clinicResponse.data;
      const doctorsData = doctorsResponse.data.data?.doctors || doctorsResponse.data.doctors || doctorsResponse.data || [];
      const schedulesData = schedulesResponse.data.data?.schedules || schedulesResponse.data.schedules || [];
      
      setClinic(clinicData);
      setDoctors(doctorsData);
      setSchedules(schedulesData);
    } catch (error) {
      console.error('Error fetching clinic details:', error);
      console.error('Error response:', error.response?.data);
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

  const handleBookNow = () => {
    setActiveTab('doctors');
    setTimeout(() => {
      document.getElementById('doctors')?.scrollIntoView({ behavior: 'smooth' });
    }, 0);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-gray-600">Đang tải...</div>
      </div>
    );
  }

  if (!clinic) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-gray-600">Không tìm thấy phòng khám</div>
      </div>
    );
  }

  return (
    <section className="bg-white">
      {/* Breadcrumb */}
      <nav aria-label="breadcrumb" className="max-w-5xl mx-auto block">
        <ol role="list" className="flex flex-wrap space-x-2 px-4 py-2 text-sm">
          <li>
            <button onClick={() => navigate('/')} className="text-blue-600 hover:underline">Trang chủ</button>
          </li>
          <li><span className="text-gray-300">/</span></li>
          <li>
            <button onClick={() => navigate('/booking/clinics')} className="text-blue-600 hover:underline">Phòng khám</button>
          </li>
        </ol>
      </nav>

      <main className="flex flex-col mx-auto">
        {/* Info Section */}
        <div className="lg:order-1">
          <div id="about" className="bg-white">
            <div className="relative flex flex-col md:flex-row max-w-5xl mx-auto">
              <div className="relative flex-none p-4 lg:px-6">
                <div className="rounded w-32 h-32 md:w-40 md:h-40 object-contain mx-auto bg-gray-200 flex items-center justify-center overflow-hidden">
                  {clinic.image ? (
                    <img
                      src={clinic.image}
                      alt={clinic.name}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <span className="text-gray-400 text-5xl">🏥</span>
                  )}
                </div>
              </div>
              <div className="flex-1 text-center md:text-left">
                <div className="px-4 md:px-0 md:py-4">
                  <h1 className="text-lg md:text-2xl max-w-3/4 md:pr-32">{clinic.name}</h1>
                  <p className="text-sm md:text-base font-medium opacity-80">{clinic.address}</p>
                </div>
                <div className="flex py-2 px-4 md:px-0 sm:justify-center md:justify-start gap-3 font-medium text-left">
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(clinic.address)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 border rounded-full py-1 px-2 hover:bg-gray-100"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span>Địa chỉ</span>
                  </a>
                  <p className="text-sm text-gray-600 self-center">{clinic.address}</p>
                </div>
              </div>
             
            </div>
            
            {/* Tab Navigation */}
            <div className="border-y border-b-slate-200 border-t-slate-100">
              <div className="max-w-5xl mx-auto flex  py-2">
                <ul className="flex flex-1 flex-nowrap mx-4">
                  <li className="inline-flex">
                    <button 
                      onClick={() => setActiveTab('info')}
                      className={`font-semibold px-4 py-2 whitespace-nowrap rounded-lg ${activeTab === 'info' ? 'bg-slate-100' : 'hover:bg-slate-100'}`}
                    >
                      Thông tin
                    </button>
                  </li>
                  <li className="inline-flex">
                    <button 
                      onClick={() => setActiveTab('doctors')}
                      className={`font-semibold px-4 py-2 whitespace-nowrap rounded-lg ${activeTab === 'doctors' ? 'bg-slate-100' : 'hover:bg-slate-100'}`}
                    >
                      Bác sĩ
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="order-3">
          <div className="bg-white">
            <div className="max-w-5xl mx-auto p-4 lg:px-6 grid grid-cols-1 md:grid-cols-5 md:gap-4">
              <div className="bg-white p-4 md:p-0 flex items-center flex-1 fixed md:static bottom-0 left-0 right-0 z-50 md:col-span-2">
                <button
                  onClick={handleBookNow}
                  className="bg-blue-600 w-full hover:bg-blue-700 px-5 py-2.5 text-sm rounded-md font-semibold text-white"
                >
                  Đặt khám ngay
                </button>
              </div>
            </div>
          </div>
        </div>

        {activeTab === 'info' && (
          <div className="order-4">
            <div id="intro" className="bg-white">
              <div className="max-w-5xl mx-auto p-4 md:p-6">
                <h2 className="text-lg font-semibold mb-4">Giới thiệu</h2>
                <div className="text-base mb-6">
                  {(() => {
                    const hasMarkdowns = clinic.markdowns && Array.isArray(clinic.markdowns) && clinic.markdowns.length > 0;
                    const markdown = hasMarkdowns ? clinic.markdowns[0] : null;
                    
                    if (markdown && markdown.contentHTML) {
                      return (
                        <div 
                          className="prose prose-sm max-w-none"
                          dangerouslySetInnerHTML={{ __html: markdown.contentHTML }}
                        />
                      );
                    } else if (markdown && markdown.description) {
                      return <p>{markdown.description}</p>;
                    } else if (clinic.description) {
                      return <p>{clinic.description}</p>;
                    } else {
                      return <p className="text-gray-500">Chưa có thông tin giới thiệu</p>;
                    }
                  })()}
                </div>

            <div>    <h2 className="text-lg font-semibold mb-4">Thông tin liên hệ</h2>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-gray-500 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <div>
                      <p className="font-medium text-gray-900">Địa chỉ</p>
                      <p className="text-gray-600">{clinic.address || 'Chưa cập nhật'}</p>
                    </div>
                  </div>
                  {/* Giờ hoạt động */}
                  {schedules.length > 0 && (
                    <div className="mt-4">
                      <p className="font-medium text-gray-900 mb-3">Giờ hoạt động</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {schedules
                          .sort((a, b) => {
                            const getSortValue = (day) => day === 0 ? 7 : day;
                            return getSortValue(a.dayOfWeek) - getSortValue(b.dayOfWeek);
                          })
                          .map((schedule) => {
                            const dayNames = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'];
                            const dayName = dayNames[schedule.dayOfWeek === 0 ? 6 : schedule.dayOfWeek - 1] || `Ngày ${schedule.dayOfWeek}`;
                            
                            const formatTime = (time) => {
                              if (!time) return '--:--';
                              return time.substring(0, 5);
                            };
                            
                            return (
                              <div key={schedule.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                <span className="font-medium text-gray-700">{dayName}</span>
                                {schedule.isClosed ? (
                                  <span className="text-red-500 font-medium">Đóng cửa</span>
                                ) : (
                                  <span className="text-gray-600">
                                    {formatTime(schedule.openTime)} - {formatTime(schedule.closeTime)}
                                  </span>
                                )}
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  )}
                </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'doctors' && (
          <div className="order-6">
            <div id="doctors" className="bg-white">
              <div className="max-w-5xl mx-auto p-4 md:p-6">
                <h2 className="text-lg font-semibold mb-4">Bác sĩ tại phòng khám</h2>
                {doctors.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-gray-500">Chưa có bác sĩ nào</p>
                  </div>
                ) : (
                  <>
                    {/* Specialties from doctors */}
                    <div className="mb-6">
                      <h3 className="text-md font-semibold mb-3">Chuyên khoa đang có</h3>
                      <div className="flex flex-wrap gap-2">
                        {(() => {
                          const specialties = new Set();
                          doctors.forEach(doctor => {
                            if (doctor.specialties && doctor.specialties.length > 0) {
                              doctor.specialties.forEach(spec => {
                                if (spec.name) specialties.add(spec.name);
                              });
                            }
                          });
                          return Array.from(specialties).length > 0 ? (
                            Array.from(specialties).map((specialty, index) => (
                              <span key={index} className="bg-slate-100 text-gray-700 px-3 py-1 rounded-full text-sm">
                                {specialty}
                              </span>
                            ))
                          ) : (
                            <p className="text-gray-500 text-sm">Chưa có thông tin chuyên khoa</p>
                          );
                        })()}
                      </div>
                    </div>

                    {/* Doctors list */}
                    <h3 className="text-md font-semibold mb-3">Danh sách bác sĩ</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {doctors.map((doctor) => (
                        <div key={doctor.id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6">
                          <div className="flex flex-col items-center text-center">
                            <div className="w-24 h-24 rounded-full bg-gray-200 overflow-hidden mb-4">
                              {doctor.image ? (
                                <img
                                  src={doctor.image}
                                  alt={doctor.firstName}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <span className="text-gray-400 text-3xl">👨‍⚕️</span>
                                </div>
                              )}
                            </div>
                            
                            <h3 className="text-lg font-semibold text-gray-900 mb-1">
                              BS. {doctor.firstName} {doctor.lastName}
                            </h3>
                            
                            {doctor.specialties && doctor.specialties.length > 0 && (
                              <p className="text-sm text-blue-600 mb-2">
                                {doctor.specialties.map(s => s.name).join(', ')}
                              </p>
                            )}
                            
                            {doctor.doctorInfor && (
                              <p className="text-sm text-gray-600 mb-4">
                                Giá khám: {doctor.doctorInfor.priceData?.valueVi || doctor.doctorInfor.priceId || 'Liên hệ'}
                              </p>
                            )}
                            
                            <button
                              onClick={() => handleBookDoctor(doctor.id)}
                              className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                            >
                              Đặt khám
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </section>
  );
}

export default ClinicDetailPage;
