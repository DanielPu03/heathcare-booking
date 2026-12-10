import { Routes, Route, Navigate } from 'react-router-dom';
import { ROUTES, ROLES } from '../config/constants';
import MainLayout from '../layouts/MainLayout';
import PatientLayout from '../layouts/PatientLayout';
import AdminLayout from '../layouts/AdminLayout';
import GuardRoute from './GuardRoutes';
import Home from '../pages/Home';
import SignInSignUp from '../pages/SignInSignUp';
import ForgotPassword from '../pages/ForgotPassword';
import ResetPassword from '../pages/ResetPassword';
import AdminDashboard from '../pages/admin/AdminDashboard';
import AdminDoctors from '../pages/admin/AdminDoctors';
import ClinicManagement from '../pages/admin/ClinicManagement';
import AdminSpecialties from '../pages/admin/AdminSpecialties';
import AdminSchedule from '../pages/admin/AdminSchedule';
import AdminDoctorClinicSpecialty from '../pages/admin/AdminDoctorClinicSpecialty';
import DoctorList from '../pages/doctor/DoctorList';
import DoctorDetail from '../pages/doctor/DoctorDetail';
import DoctorDashboard from '../pages/doctor/DoctorDashboard';
import DoctorOverview from '../pages/doctor/DoctorOverview';
import DoctorSchedule from '../pages/doctor/DoctorSchedule';
import DoctorAppointments from '../pages/doctor/DoctorAppointments';
import DoctorMedicalRecords from '../pages/doctor/DoctorMedicalRecords';
import DoctorReviews from '../pages/doctor/DoctorReviews';
import ExaminationPage from '../pages/doctor/ExaminationPage';
import DoctorProfile from '../pages/doctor/DoctorProfile';
import ReceptionistDashboard from '../pages/receptionist/ReceptionistDashboard';
import ReceptionistOverview from '../pages/receptionist/ReceptionistOverview';
import ReceptionistDoctors from '../pages/receptionist/ReceptionistDoctors';
import ReceptionistBookings from '../pages/receptionist/ReceptionistBookings';
import BookingPage from '../pages/booking/BookingPage';
import BookingConfirmation from '../pages/booking/BookingConfirmation';
import BookingSuccess from '../pages/booking/BookingSuccess';
import BookingFailed from '../pages/booking/BookingFailed';
import VNPaySimulation from '../pages/payment/VNPaySimulation';
import ClinicBookingPage from '../pages/booking/ClinicBookingPage';
import SpecialtyBookingPage from '../pages/booking/SpecialtyBookingPage';
import SpecialtyDetailPage from '../pages/booking/SpecialtyDetailPage';
import ClinicDetailPage from '../pages/booking/ClinicDetailPage';
import PatientProfile from '../pages/patient/PatientProfile';
import PatientAppointments from '../pages/patient/PatientAppointments';
import PatientBilling from '../pages/patient/PatientBilling';
import PatientAccount from '../pages/patient/PatientAccount';
import PatientPrescription from '../pages/patient/PatientPrescription';
const NotFound = () => <div>404 Not Found</div>;
const Unauthorized = () => <div>403 Unauthorized</div>;
const ServerError = () => <div>500 Server Error</div>;

import AdminUsers from '../pages/admin/AdminUsers';
import AdminBookings from '../pages/admin/AdminBookings';
import AdminPayments from '../pages/admin/AdminPayments';
import AdminReportsV2 from '../pages/admin/AdminReportsV2';
import AdminReviews from '../pages/admin/AdminReviews';
import AdminRescheduleRequests from '../pages/admin/AdminRescheduleRequests';
import AdminReceptionists from '../pages/admin/AdminReceptionists';

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path={ROUTES.PUBLIC.LOGIN} element={<SignInSignUp />} />
        <Route path={ROUTES.PUBLIC.REGISTER} element={<SignInSignUp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path={ROUTES.PUBLIC.DOCTORS} element={<DoctorList />} />
        <Route path={ROUTES.PUBLIC.DOCTOR_DETAIL} element={<DoctorDetail />} />
        <Route path={ROUTES.PUBLIC.CLINICS} element={<Navigate to="/booking/clinics" replace />} />
        <Route path={ROUTES.PUBLIC.CLINIC_DETAIL} element={<ClinicDetailPage />} />
        <Route path={ROUTES.PUBLIC.SPECIALTIES} element={<Navigate to="/booking/specialties" replace />} />
        <Route path={ROUTES.PUBLIC.SPECIALTY_DETAIL} element={<SpecialtyDetailPage />} />
        <Route path="/booking/success" element={<BookingSuccess />} />
        <Route path="/booking/failed" element={<BookingFailed />} />
        <Route path="/payment/vnpay/simulation" element={<VNPaySimulation />} />
        <Route path="/booking/:doctorId" element={<BookingPage />} />
        <Route path="/booking/clinic/:clinicId" element={<BookingPage />} />
        <Route path="/booking/specialty/:specialtyId" element={<SpecialtyDetailPage />} />
        <Route path="/booking/confirm" element={<BookingConfirmation />} />
        <Route path="/booking/clinics" element={<ClinicBookingPage />} />
        <Route path="/booking/clinics/:clinicId" element={<ClinicDetailPage />} />
        <Route path="/booking/specialties" element={<SpecialtyBookingPage />} />
        <Route path={ROUTES.PUBLIC.UNAUTHORIZED} element={<Unauthorized />} />
        <Route path={ROUTES.PUBLIC.SERVER_ERROR} element={<ServerError />} />
      </Route>

      {/* Patient Routes */}
      <Route element={<GuardRoute allowedRoles={[ROLES.PATIENT]} />}>
        <Route path="/patient" element={<PatientLayout />}>
          <Route index element={<PatientAppointments />} />
          <Route path="appointments" element={<PatientAppointments />} />
          <Route path="profile" element={<PatientProfile />} />
          <Route path="billing" element={<PatientBilling />} />
          <Route path="account" element={<PatientAccount />} />
          <Route path="prescriptions/:id" element={<PatientPrescription />} />
        </Route>
      </Route>

      {/* Doctor Routes */}
      <Route element={<GuardRoute allowedRoles={[ROLES.DOCTOR]} />}>
        <Route path={ROUTES.DOCTOR.DASHBOARD} element={<DoctorDashboard />}>
          <Route index element={<DoctorOverview />} />
          <Route path="schedule" element={<DoctorSchedule />} />
          <Route path="appointments" element={<DoctorAppointments />} />
          <Route path="appointments/:bookingId" element={<ExaminationPage />} />
          <Route path="medical-records" element={<DoctorMedicalRecords />} />
          <Route path="reviews" element={<DoctorReviews />} />
          <Route path="profile" element={<DoctorProfile />} />
        </Route>
      </Route>

      {/* Receptionist Routes */}
      <Route element={<GuardRoute allowedRoles={[ROLES.RECEPTIONIST]} />}>
        <Route path={ROUTES.RECEPTION.DASHBOARD} element={<ReceptionistDashboard />}>
          <Route index element={<ReceptionistOverview />} />
          <Route path="doctors" element={<ReceptionistDoctors />} />
          <Route path="bookings" element={<ReceptionistBookings />} />
        </Route>
      </Route>

      {/* Admin Routes */}
      <Route element={<GuardRoute allowedRoles={[ROLES.ADMIN]} />}>
        <Route path={ROUTES.ADMIN.DASHBOARD} element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="receptionists" element={<AdminReceptionists />} />
          <Route path="doctors" element={<AdminDoctors />} />
          <Route path="clinics" element={<ClinicManagement />} />
          <Route path="specialties" element={<AdminSpecialties />} />
          <Route path="schedules" element={<AdminSchedule />} />
          <Route path="doctor-clinic-specialties" element={<AdminDoctorClinicSpecialty />} />
          <Route path="bookings" element={<AdminBookings />} />
          <Route path="reschedule-requests" element={<AdminRescheduleRequests />} />
          <Route path="payments" element={<AdminPayments />} />
          <Route path="reports" element={<AdminReportsV2 />} />
          <Route path="reviews" element={<AdminReviews />} />
        </Route>
      </Route>

      {/* 404 */}
      <Route path="*" element={<MainLayout><NotFound /></MainLayout>} />
    </Routes>
  );
}

export default AppRoutes;
