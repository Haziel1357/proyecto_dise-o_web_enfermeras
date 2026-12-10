
import { BrowserRouter, Route, Routes, Navigate } from "react-router";

import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Confirm from "./pages/Confirm.jsx";
import Notificacion from "./pages/Notificacion.jsx";
import Dashboard from "./layout/Dashboard.jsx";
import ProtectedRoute from "./routes/ProtectedRoutes.jsx";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/notificacion" element={<Notificacion />} />
        <Route path="/confirm/:token" element={<Confirm />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
