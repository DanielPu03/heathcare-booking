import { Outlet } from 'react-router-dom';
import AdminSidebar from './components/AdminSidebar';

function AdminLayout() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        <div className="print:hidden">
          <AdminSidebar />
        </div>

        <main className="flex-1 print:w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;