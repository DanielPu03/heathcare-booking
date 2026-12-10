import { Outlet } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';

function MainLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
        <div id="booking-bar-portal" className="sticky bottom-0 bg-white border-t border-gray-200 shadow-lg z-50"></div>
      </main>
      <Footer />
    </div>
  );
}

export default MainLayout;
