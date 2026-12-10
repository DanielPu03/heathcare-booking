import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../config/api';
import Pagination from '../../components/shared/Pagination';

function DoctorList() {
  const [doctors, setDoctors] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [prices, setPrices] = useState([]);
  const [clinics, setClinics] = useState([]);
  const [selectedSpecialty, setSelectedSpecialty] = useState('');
  const [selectedClinic, setSelectedClinic] = useState('');
  const [selectedPrice, setSelectedPrice] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(6);
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedSpecialty, selectedClinic, selectedPrice, searchTerm]);

  const fetchData = async () => {
    try {
      const [doctorsResponse, specialtiesResponse, pricesResponse, clinicsResponse] = await Promise.all([
        api.get('/users/doctors'),
        api.get('/specialties'),
        api.get('/allcodes?type=PRICE'),
        api.get('/clinics'),
      ]);
      const doctorsData = doctorsResponse.data.data?.doctors || doctorsResponse.data.doctors || [];
      const specialtiesData = specialtiesResponse.data.data?.specialties || specialtiesResponse.data.specialties || [];
      const pricesData = pricesResponse.data.data?.allcodes || pricesResponse.data.allcodes || pricesResponse.data.data || [];
      const clinicsData = clinicsResponse.data.data?.clinics || clinicsResponse.data.clinics || clinicsResponse.data || [];
      setDoctors(doctorsData);
      setSpecialties(specialtiesData);
      setPrices(pricesData);
      setClinics(clinicsData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPriceValue = (priceId) => {
    if (!priceId) return '-';
    const price = prices.find(p => p.keyMap === priceId);
    return price ? price.valueVi : priceId;
  };

  const filteredDoctors = doctors.filter(doctor => {
    const matchesSearch = doctor.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doctor.lastName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSpecialty = !selectedSpecialty || doctor.specialties?.some(s => s.id === parseInt(selectedSpecialty));
    const matchesClinic = !selectedClinic || doctor.clinics?.some(c => c.id === parseInt(selectedClinic));
    const matchesPrice = !selectedPrice || doctor.doctorInfor?.priceId === selectedPrice;
    const matchesStatus = doctor.status === 'ACTIVE';
    return matchesSearch && matchesSpecialty && matchesClinic && matchesPrice && matchesStatus;
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredDoctors.length / itemsPerPage);
  const indexOfLastDoctor = currentPage * itemsPerPage;
  const indexOfFirstDoctor = indexOfLastDoctor - itemsPerPage;
  const currentDoctors = filteredDoctors.slice(indexOfFirstDoctor, indexOfLastDoctor);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewDoctor = (doctorId) => {
    navigate(`/doctors/${doctorId}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-gray-500">Đang tải...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-900">Danh sách bác sĩ</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tìm kiếm</label>
              <input
                type="text"
                placeholder="Nhập tên bác sĩ..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Chuyên khoa</label>
              <select
                value={selectedSpecialty}
                onChange={(e) => setSelectedSpecialty(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Tất cả chuyên khoa</option>
                {specialties.map(specialty => (
                  <option key={specialty.id} value={specialty.id}>
                    {specialty.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phòng khám</label>
              <select
                value={selectedClinic}
                onChange={(e) => setSelectedClinic(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Tất cả phòng khám</option>
                {clinics.map(clinic => (
                  <option key={clinic.id} value={clinic.id}>
                    {clinic.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Giá khám</label>
              <select
                value={selectedPrice}
                onChange={(e) => setSelectedPrice(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Tất cả mức giá</option>
                {prices.map(price => (
                  <option key={price.keyMap} value={price.keyMap}>
                    {price.valueVi}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Doctor Grid */}
        <div className="grid grid-cols-1 gap-6">
          {currentDoctors.map(doctor => (
            <div
              key={doctor.id}
              className="bg-white rounded-lg shadow p-4 lg:p-6 flex flex-col lg:flex-row gap-4 group hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => handleViewDoctor(doctor.id)}
            >
              {/* Doctor Image */}
              <div className="flex-none relative aspect-square w-28 h-28 sm:w-32 sm:h-32 overflow-hidden border border-slate-100 mx-auto lg:mx-0 rounded-full bg-slate-100">
                {doctor.image ? (
                  <img
                    src={doctor.image}
                    alt={`${doctor.firstName} ${doctor.lastName}`}
                    className="absolute inset-0 object-contain w-full h-full"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-gray-400 text-xs">No img</span>
                  </div>
                )}
              </div>

              {/* Doctor Info */}
              <div className="flex-1 overflow-hidden">
                {/* Doctor Name with Title */}
                <div className="flex items-center flex-wrap gap-2 mb-2">
                  <h2 className="md:text-lg font-semibold text-gray-900 group-hover:underline">
                    {doctor.doctorInfor?.positionId && (
                      <span className="text-sm font-medium text-gray-600">
                        {getPriceValue(doctor.doctorInfor?.positionId)}
                      </span>
                    )}{' '}
                    {doctor.firstName} {doctor.lastName}
                  </h2>
                </div>

                {/* Specialty Tags */}
                {doctor.specialties && doctor.specialties.length > 0 && (
                  <ul className="flex gap-2 my-2 overflow-y-auto hide-scroll-bar">
                    {doctor.specialties.map((specialty) => (
                      <li key={specialty.id} className="font-medium text-sm bg-gray-100 rounded-full px-3 py-1 whitespace-nowrap">
                        {specialty.name}
                      </li>
                    ))}
                  </ul>
                )}

                {/* Location */}
                {doctor.clinics && doctor.clinics.length > 0 && (
                  <div className="flex gap-2 items-start">
                    <p className="text-sm line-clamp-2 text-gray-600" title={doctor.clinics[0].address}>
                      {doctor.clinics[0].address || doctor.clinics[0].name}
                    </p>
                  </div>
                )}

                {/* Price */}
                <div className="flex gap-1 mt-2">
                  <p className="text-sm text-gray-600">
                    Giá khám: <span className="font-medium text-gray-900">{getPriceValue(doctor.doctorInfor?.priceId)}</span>
                  </p>
                </div>
              </div>

              {/* Book Button */}
              <div className="flex justify-center lg:flex-col gap-2">
                <button
                  className="w-36 bg-blue-600 text-center hover:bg-blue-700 px-5 py-2.5 text-sm leading-5 rounded-md font-semibold text-white lg:flex-initial truncate ml-auto lg:ml-0"
                >
                  Đặt khám
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filteredDoctors.length}
          itemsPerPage={itemsPerPage}
          onPageChange={handlePageChange}
        />

        {filteredDoctors.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            Không tìm thấy bác sĩ nào
          </div>
        )}
      </div>
    </div>
  );
}

export default DoctorList;
