import { useEffect, useState } from "react";
import { Box, Typography } from "@mui/material";

import StatCard from "../components/dashboard/StatCard";
import UploadCard from "../components/upload/UploadCard";

import { getDocuments } from "../services/documentService";
import api from "../api/api";

export default function Dashboard() {
  const [documentCount, setDocumentCount] = useState(0);

  const [questionsAsked, setQuestionsAsked] = useState(0);

  const [backendStatus, setBackendStatus] = useState("Checking...");
  const [kafkaStatus, setKafkaStatus] = useState("Checking...");

  useEffect(() => {
    loadDashboardData();
  }, []);

  async function loadDashboardData() {
    /*
     * Get document count
     */
    try {
      const response = await getDocuments();

      setDocumentCount(response.documents?.length || 0);
    } catch (error) {
      console.error("Failed to load documents:", error);
    }

    /*
     * Get question count
     */
    try {
      const response = await api.get("/metrics");

      setQuestionsAsked(response.data.questionsAsked || 0);
    } catch (error) {
      console.error("Failed to load metrics:", error);
    }

    /*
     * Check backend health
     */
    try {
      await api.get("/health");

      setBackendStatus("Online");
    } catch (error) {
      console.error("Backend health check failed:", error);

      setBackendStatus("Offline");
    }

    try {
      const response = await api.get("/kafka/health");

      setKafkaStatus(response.data.status || "Offline");
    } catch (error) {
      console.error("Kafka health check failed:", error);

      setKafkaStatus("Offline");
    }
  }

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3 }}>
        Dashboard
      </Typography>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
          gap: 2,
        }}
      >
        {/* DOCUMENT COUNT */}

        <StatCard title="Documents Indexed" value={documentCount} />

        {/* QUESTIONS ASKED */}

        <StatCard title="Questions Asked" value={questionsAsked} />

        {/* BACKEND */}

        <StatCard title="Backend Status" value={backendStatus} />

        {/* KAFKA */}

        <StatCard title="Kafka" value={kafkaStatus} />

        {/* UPLOAD */}

        <UploadCard />
      </Box>
    </Box>
  );
}
