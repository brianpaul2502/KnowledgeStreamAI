import { Box } from "@mui/material";
import { ReactNode } from "react";

import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

type DashboardLayoutProps = {
  children: ReactNode;
};

export default function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  return (
    <Box>
      <Navbar />

      <Sidebar />

      <Box
        sx={{
          marginLeft: "240px",
          padding: "16px 24px",
        }}
      >
        {children}
      </Box>
    </Box>
  );
}