import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
} from "@mui/material";

import DashboardIcon from "@mui/icons-material/Dashboard";
import ChatIcon from "@mui/icons-material/Chat";
import DescriptionIcon from "@mui/icons-material/Description";
import AnalyticsIcon from "@mui/icons-material/Analytics";
import SettingsIcon from "@mui/icons-material/Settings";

import { useLocation, useNavigate } from "react-router-dom";

const drawerWidth = 240;

const menuItems = [
  {
    title: "Dashboard",
    icon: <DashboardIcon />,
    path: "/",
  },
  {
    title: "Chat",
    icon: <ChatIcon />,
    path: "/chat",
  },
  {
    title: "Documents",
    icon: <DescriptionIcon />,
    path: "/documents",
  },
  {
    title: "Analytics",
    icon: <AnalyticsIcon />,
    path: "/analytics",
  },
  {
    title: "Settings",
    icon: <SettingsIcon />,
    path: "/settings",
  },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,

        "& .MuiDrawer-paper": {
          width: drawerWidth,
          boxSizing: "border-box",
        },
      }}
    >
      <Toolbar />

      <List>
        {menuItems.map((item) => {
          const isActive =
            location.pathname === item.path;

          return (
            <ListItemButton
              key={item.title}
              selected={isActive}
              onClick={() => navigate(item.path)}
              sx={{
                mb: 0.5,

                "&.Mui-selected": {
                  backgroundColor: "#e3f2fd",
                  color: "#1976d2",
                },

                "&.Mui-selected:hover": {
                  backgroundColor: "#bbdefb",
                },

                "&.Mui-selected .MuiListItemIcon-root": {
                  color: "#1976d2",
                },
              }}
            >
              <ListItemIcon>
                {item.icon}
              </ListItemIcon>

              <ListItemText
                primary={item.title}
              />
            </ListItemButton>
          );
        })}
      </List>
    </Drawer>
  );
}