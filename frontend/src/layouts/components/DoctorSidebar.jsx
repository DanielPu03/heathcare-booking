import { Link } from 'react-router-dom';
import { ROUTES } from '../../config/constants';

function DoctorSidebar() {
  return (
    <aside className="w-64 bg-gray-800 text-white min-h-screen">
      <div className="p-4">
        <h2 className="text-xl font-bold mb-6">Bác sĩ</h2>
        <nav className="space-y-2">
          <Link to={ROUTES.DOCTOR.DASHBOARD} className="block py-2 px-4 rounded hover:bg-gray-700">
            Dashboard
          </Link>
          <Link to={ROUTES.DOCTOR.SCHEDULE} className="block py-2 px-4 rounded hover:bg-gray-700">
            Lịch làm việc
          </Link>
          <Link to={ROUTES.DOCTOR.APPOINTMENTS} className="block py-2 px-4 rounded hover:bg-gray-700">
            Lịch hẹn khám
          </Link>
          <Link to={ROUTES.DOCTOR.PATIENTS} className="block py-2 px-4 rounded hover:bg-gray-700">
            Bệnh nhân
          </Link>
          <Link to={ROUTES.DOCTOR.REVIEWS} className="block py-2 px-4 rounded hover:bg-gray-700">
            Phản hồi
          </Link>
          <Link to={ROUTES.DOCTOR.PROFILE} className="block py-2 px-4 rounded hover:bg-gray-700">
            Hồ sơ
          </Link>
        </nav>
      </div>
    </aside>
  );
}

export default DoctorSidebar;
