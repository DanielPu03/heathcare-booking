import { Outlet } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import PatientSidebar from './components/PatientSidebar';

function PatientLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="flex-1 flex flex-row">
        <aside className="w-64 bg-white border-r border-gray-200 flex-shrink-0">
          <PatientSidebar />
        </aside>
        <main className="flex-1 bg-gray-50 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
      <Footer />
    </div>
  );
}

export default PatientLayout;
