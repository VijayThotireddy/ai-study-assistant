import { useState } from "react";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";

export default function App() {
  const [authenticated, setAuthenticated] = useState(
    Boolean(sessionStorage.getItem("access"))
  );

  function logout() {
    sessionStorage.removeItem("access");
    sessionStorage.removeItem("username");

    setAuthenticated(false);
  }

  return authenticated ? (
    <Dashboard onLogout={logout} />
  ) : (
    <Auth onLogin={() => setAuthenticated(true)} />
  );
}