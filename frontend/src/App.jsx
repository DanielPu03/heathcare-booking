import AppRoutes from './routes/AppRoutes';
import SessionExpiredModal from './components/SessionExpiredModal';

function App() {
  return (
    <div className="min-h-screen">
      <AppRoutes />
      <SessionExpiredModal />
    </div>
  );
}

export default App;
