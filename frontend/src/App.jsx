import { useState } from "react";
import Dashboard from "./Dashboard";
import Auth from "./components/Auth";
import { logoutUser } from "./services/auth.service";

function App() {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");

    return savedUser ? JSON.parse(savedUser) : null;
  });

  // Handle successful login
  const handleLogin = (loggedInUser) => {
    setUser(loggedInUser);
  };

  // Handle logout
  const handleLogout = () => {
    logoutUser();
    setUser(null);
  };

  return (
    <>
      {user ? (
        <Dashboard
          user={user}
          onLogout={handleLogout}
        />
      ) : (
        <Auth onLogin={handleLogin} />
      )}
    </>
  );
}

export default App;
