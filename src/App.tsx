import { Routes, Route, useNavigate } from "react-router-dom";
import { Callback, Home, Login } from "./pages";
import { useEffect } from "react";
import HomeIcon from "@mui/icons-material/Home";

import "./App.css";
import MyAccount from "./pages/MyAccount";
import {
  AccountCircleOutlined,
  FileCopyOutlined,
  Groups2Outlined,
} from "@mui/icons-material";
import Users from "./pages/Users";
import Files from "./pages/Files";

const domain = import.meta.env.VITE_COGNITO_DOMAIN;
const clientId = import.meta.env.VITE_COGNITO_CLIENT_ID;
const redirectUri = import.meta.env.VITE_COGNITO_REDIRECT_URI;

const loginUrl = `${domain}/login?client_id=${clientId}&response_type=code&scope=email+openid+phone&redirect_uri=${encodeURIComponent(
  redirectUri,
)}`;

export const routes = [
  {
    path: "/callback",
    label: "Callback",
    component: <Callback />,
    type: "auth",
  },
  {
    path: "/login",
    label: "Login",
    component: <Login />,
    type: "auth",
    icon: <HomeIcon />,
  },
  {
    path: "/home",
    label: "Home",
    component: <Home />,
    type: "admin",
    icon: <HomeIcon />,
    id: "step-1",
  },
  {
    path: "/myaccount",
    label: "My Account",
    component: <MyAccount />,
    type: "admin",
    icon: <AccountCircleOutlined />,
    id: "step-2",
  },
  {
    path: "/files",
    label: "Files",
    component: <Files />,
    type: "admin",
    icon: <FileCopyOutlined />,
    id: "step-3",
  },
  {
    path: "/users",
    label: "Users",
    component: <Users />,
    type: "admin",
    icon: <Groups2Outlined />,
    id: "step-3",
  },
];

export default function App() {
  const navigate = useNavigate();

  useEffect(() => {
    const pathname = location.pathname;
    const isLoggedIn = !!localStorage.getItem("id_token");
    // Redirect only if we're on "/" and not logged in
    if (pathname === "/" && !isLoggedIn) {
      window.location.href = loginUrl;
    }
    if (pathname === "/" && isLoggedIn) {
      navigate("/home");
    }
  }, []);

  return (
    <Routes>
      {routes.map((route) => (
        <Route key={route.path} path={route.path} element={route.component} />
      ))}
    </Routes>
  );
}
