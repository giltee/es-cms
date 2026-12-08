import {
  AppBar,
  Box,
  CssBaseline,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Tooltip,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import useMediaQuery from "@mui/material/useMediaQuery";
import logo from "../../assets/logo.svg";
import { useTheme } from "@mui/material/styles";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import { AuthService } from "../../lib/auth";
import { routes } from "../../App";
import { Text } from "../../components/";
import AlertMessage from "../AlertMessage/AlertMessage";
const drawerWidth = 240;

const domain = import.meta.env.VITE_COGNITO_DOMAIN;
const clientId = import.meta.env.VITE_COGNITO_CLIENT_ID;
const logoutUri = import.meta.env.VITE_COGNITO_LOGOUT_URI;

const AdminLayout = ({
  title,
  children,
  tutorial,
  error,
}: {
  title?: string;
  children: React.ReactNode;
  tutorial?: React.ReactNode;
  error: string;
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const theme = useTheme();
  const isWideScreen = useMediaQuery("(min-width:1026px)");

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const logout = () => {
    const url = `${domain}/logout?client_id=${clientId}&response_type=code&redirect_uri=${encodeURIComponent(
      logoutUri,
    )}`;
    localStorage.setItem("id_token", "");
    localStorage.setItem("access_token", "");
    localStorage.setItem("refresh_token", "");
    window.location.href = url;
  };

  // log the person out if no token
  useEffect(() => {
    const auth = new AuthService();

    // If no token, bounce
    if (!localStorage.getItem("access_token")) {
      window.location.href = logoutUri;
      return;
    }

    // Start auto refresh
    auth.startAutoRefresh();

    // Clean up on unmount
    return () => {
      auth.stopAutoRefresh();
    };
  }, []);

  const drawer = (
    <div>
      <Toolbar>
        <img height={40} src={logo} alt="logo" />
      </Toolbar>
      <Divider />
      <List>
        {routes
          .filter((route) => route.type === "admin")
          .map((route) => (
            <ListItem disablePadding key={route.path} id={route.id}>
              <ListItemButton onClick={() => navigate(route.path)}>
                <ListItemIcon>{route.icon}</ListItemIcon>
                <ListItemText primary={route.label} />
              </ListItemButton>
            </ListItem>
          ))}
      </List>
    </div>
  );

  return (
    <Box sx={{ display: "flex" }}>
      <CssBaseline />
      <AppBar
        position="fixed"
        sx={{
          width: isWideScreen ? `calc(100% - ${drawerWidth}px)` : "100%",
          ml: isWideScreen ? `${drawerWidth}px` : 0,
          backgroundColor: theme.palette.background.default,
        }}
      >
        <Toolbar>
          {!isWideScreen && (
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ mr: 2 }}
            >
              <MenuIcon />
            </IconButton>
          )}
          <Text style={{ color: theme.palette.primary.main }} variant="h4">
            {title}
          </Text>
          <Toolbar style={{ marginLeft: "auto" }}>
            {tutorial}
            <Tooltip title="Logout">
              <IconButton onClick={logout}>
                <LogoutOutlinedIcon id="step-9" />
              </IconButton>
            </Tooltip>
          </Toolbar>
        </Toolbar>
      </AppBar>

      {isWideScreen ? (
        <Box component="nav" sx={{ width: drawerWidth, flexShrink: 0 }}>
          <Drawer
            variant="permanent"
            open
            sx={{
              "& .MuiDrawer-paper": { width: drawerWidth },
            }}
          >
            {drawer}
          </Drawer>
        </Box>
      ) : (
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            "& .MuiDrawer-paper": { width: drawerWidth },
          }}
        >
          {drawer}
        </Drawer>
      )}

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: isWideScreen ? `calc(100% - ${drawerWidth}px)` : "100%",
        }}
      >
        <Toolbar />
        {error && (
          <AlertMessage title="Error" message={error} severity="error" />
        )}

        {children}
      </Box>
    </Box>
  );
};

export default AdminLayout;
