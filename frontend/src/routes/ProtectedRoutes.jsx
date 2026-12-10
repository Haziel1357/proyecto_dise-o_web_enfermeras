//Impedir acceso sin autenticación
import { Navigate, Outlet, useLocation } from "react-router";
import useAuth from "../hooks/useAuth.js";

const ProtectedRoute = () => {
  const { autenticado } = useAuth();
  const location = useLocation(); //
  if (!autenticado) {
    return (
      <Navigate
      to="/login"
      replace
      state={{ from: location.pathname}}
      />
    )
  }
  return <Outlet /> 
}

export default ProtectedRoute;