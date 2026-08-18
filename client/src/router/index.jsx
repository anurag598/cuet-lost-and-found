import { Routes, Route } from 'react-router-dom';
import Home from '../pages/Home.jsx';
import NotFound from '../pages/NotFound.jsx';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      {/* Phase 1  /login, /register, /verify-email, /profile */}
      {/* Phase 2  /items/new, /items/:id, /my-reports */}
      {/* Phase 3  /items (search + filters), /returned */}
      {/* Phase 5  /messages, /notifications */}
      {/* Phase 6  /admin/* behind RoleRoute */}

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
