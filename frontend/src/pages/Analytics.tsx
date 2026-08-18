import { useEffect, useState } from "react";

import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Chip,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
} from "@mui/material";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import DescriptionIcon from "@mui/icons-material/Description";
import QuestionAnswerIcon from "@mui/icons-material/QuestionAnswer";
import StorageIcon from "@mui/icons-material/Storage";
import CloudDoneIcon from "@mui/icons-material/CloudDone";
import HubIcon from "@mui/icons-material/Hub";

import { getDocuments } from "../services/documentService";
import api from "../api/api";

type Document = {
  filename: string;
  size: number;
  uploadedAt: string;
  status: string;
};

type RecentQuestion = {
  question: string;
  document: string | null;
  timestamp: string;
};

function formatFileSize(bytes: number) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(2)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(date: string) {
  return new Date(date).toLocaleString();
}

export default function Analytics() {
  const [documents, setDocuments] = useState<Document[]>([]);

  const [questionsAsked, setQuestionsAsked] = useState(0);

  const [questionsOverTime, setQuestionsOverTime] = useState<
    {
      date: string;
      count: number;
    }[]
  >([]);

  const [vectorsCount, setVectorsCount] = useState(0);

  const [backendStatus, setBackendStatus] = useState("Checking...");

  const [qdrantStatus, setQdrantStatus] = useState("Checking...");

  const [kafkaStatus, setKafkaStatus] = useState("Checking...");

  const [recentQuestions, setRecentQuestions] = useState<RecentQuestion[]>([]);

  const [questionsByDocument, setQuestionsByDocument] = useState<
    Record<string, number>
  >({});

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  async function loadAnalytics() {
    setLoading(true);

    // Documents

    try {
      const response = await getDocuments();

      setDocuments(response.documents || []);
    } catch (error) {
      console.error("Failed to load documents:", error);
    }

    // Metrics

    try {
      const response = await api.get("/metrics");



      setQuestionsAsked(response.data.questionsAsked || 0);

      setRecentQuestions(response.data.recentQuestions || []);

      setQuestionsByDocument(response.data.questionsByDocument || {});

      setQuestionsOverTime(
    response.data.questionsOverTime || []
  );
    } catch (error) {
      console.error("Failed to load metrics:", error);
    }

    // Backend

    try {
      await api.get("/health");

      setBackendStatus("Online");
    } catch (error) {
      console.error("Backend health check failed:", error);

      setBackendStatus("Offline");
    }

    // Qdrant

    try {
      const response = await api.get("/qdrant/stats");

      setQdrantStatus(response.data.status || "Offline");

      setVectorsCount(response.data.vectorsCount || 0);
    } catch (error) {
      console.error("Qdrant stats failed:", error);

      setQdrantStatus("Offline");
      setVectorsCount(0);
    }

    // Kafka

    try {
      const response = await api.get("/kafka/health");

      setKafkaStatus(response.data.status || "Offline");
    } catch (error) {
      console.error("Kafka health check failed:", error);

      setKafkaStatus("Offline");
    }

    setLoading(false);
  }

  return (
    <Box>
      {/* HEADER */}

      <Typography variant="h4" fontWeight="bold" sx={{ mb: 1 }}>
        Analytics
      </Typography>

      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Monitor your KnowledgeStream AI knowledge base and activity.
      </Typography>

      {/* SUMMARY CARDS */}

      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* DOCUMENTS */}

        <Grid
          size={{
            xs: 12,
            sm: 6,
            md: 3,
          }}
        >
          <Card
            elevation={3}
            sx={{
              borderRadius: 3,
              height: "100%",
            }}
          >
            <CardContent>
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
              >
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    Documents
                  </Typography>

                  <Typography variant="h4" fontWeight="bold" mt={1}>
                    {documents.length}
                  </Typography>
                </Box>

                <DescriptionIcon color="primary" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* QUESTIONS */}

        <Grid
          size={{
            xs: 12,
            sm: 6,
            md: 3,
          }}
        >
          <Card
            elevation={3}
            sx={{
              borderRadius: 3,
              height: "100%",
            }}
          >
            <CardContent>
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
              >
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    Questions Asked
                  </Typography>

                  <Typography variant="h4" fontWeight="bold" mt={1}>
                    {questionsAsked}
                  </Typography>
                </Box>

                <QuestionAnswerIcon color="primary" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* VECTORS */}

        <Grid
          size={{
            xs: 12,
            sm: 6,
            md: 3,
          }}
        >
          <Card
            elevation={3}
            sx={{
              borderRadius: 3,
              height: "100%",
            }}
          >
            <CardContent>
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
              >
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    RAG Chunks
                  </Typography>

                  <Typography variant="h4" fontWeight="bold" mt={1}>
                    {vectorsCount}
                  </Typography>
                </Box>

                <StorageIcon color="primary" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* BACKEND */}

        <Grid
          size={{
            xs: 12,
            sm: 6,
            md: 3,
          }}
        >
          <Card
            elevation={3}
            sx={{
              borderRadius: 3,
              height: "100%",
            }}
          >
            <CardContent>
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
              >
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    Backend
                  </Typography>

                  <Typography variant="h5" fontWeight="bold" mt={1}>
                    {backendStatus}
                  </Typography>
                </Box>

                <CloudDoneIcon
                  color={backendStatus === "Online" ? "success" : "error"}
                  sx={{ fontSize: 40 }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card
        elevation={3}
        sx={{
          borderRadius: 3,
          mb: 4,
        }}
      >
        <CardContent>
          <Typography variant="h6" fontWeight="bold" mb={1}>
            Questions Asked Over Time
          </Typography>

          <Typography variant="body2" color="text.secondary" mb={3}>
            Daily question activity across the KnowledgeStream AI assistant.
          </Typography>

          <Box sx={{ width: "100%", height: 350 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={questionsOverTime}
                margin={{
                  top: 10,
                  right: 30,
                  left: 10,
                  bottom: 10,
                }}
              >
                <CartesianGrid strokeDasharray="3 3" />

                <XAxis dataKey="date" />

                <YAxis allowDecimals={false} />

                <Tooltip />

                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#1976d2"
                  strokeWidth={3}
                  dot={{ r: 5 }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </Box>
        </CardContent>
      </Card>

      {/* INFRASTRUCTURE STATUS */}

      <Card
        elevation={3}
        sx={{
          borderRadius: 3,
          mb: 4,
        }}
      >
        <CardContent>
          <Typography variant="h6" fontWeight="bold" mb={2}>
            Infrastructure Status
          </Typography>

          <Grid container spacing={2}>
            <Grid
              size={{
                xs: 12,
                md: 4,
              }}
            >
              <Box display="flex" alignItems="center" gap={2}>
                <HubIcon color="primary" />

                <Box>
                  <Typography fontWeight="bold">Kafka</Typography>

                  <Chip
                    label={kafkaStatus}
                    size="small"
                    color={kafkaStatus === "Running" ? "success" : "error"}
                  />
                </Box>
              </Box>
            </Grid>

            <Grid
              size={{
                xs: 12,
                md: 4,
              }}
            >
              <Box display="flex" alignItems="center" gap={2}>
                <StorageIcon color="primary" />

                <Box>
                  <Typography fontWeight="bold">Qdrant</Typography>

                  <Chip
                    label={qdrantStatus}
                    size="small"
                    color={qdrantStatus === "Running" ? "success" : "error"}
                  />
                </Box>
              </Box>
            </Grid>

            <Grid
              size={{
                xs: 12,
                md: 4,
              }}
            >
              <Box display="flex" alignItems="center" gap={2}>
                <CloudDoneIcon color="primary" />

                <Box>
                  <Typography fontWeight="bold">FastAPI</Typography>

                  <Chip
                    label={backendStatus}
                    size="small"
                    color={backendStatus === "Online" ? "success" : "error"}
                  />
                </Box>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* LOWER SECTION */}

      <Grid container spacing={3}>
        {/* DOCUMENT ACTIVITY */}

        <Grid
          size={{
            xs: 12,
            md: 7,
          }}
        >
          <Card
            elevation={3}
            sx={{
              borderRadius: 3,
              height: "100%",
            }}
          >
            <CardContent>
              <Typography variant="h6" fontWeight="bold">
                Document Activity
              </Typography>

              <Typography variant="body2" color="text.secondary" mb={2}>
                Documents currently available in the knowledge base.
              </Typography>

              <Divider sx={{ mb: 2 }} />

              {loading ? (
                <Box display="flex" justifyContent="center" p={4}>
                  <CircularProgress />
                </Box>
              ) : documents.length === 0 ? (
                <Typography color="text.secondary" textAlign="center" p={3}>
                  No documents uploaded yet.
                </Typography>
              ) : (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>
                          <strong>Document</strong>
                        </TableCell>

                        <TableCell>
                          <strong>Size</strong>
                        </TableCell>

                        <TableCell>
                          <strong>Status</strong>
                        </TableCell>
                      </TableRow>
                    </TableHead>

                    <TableBody>
                      {documents.map((document) => (
                        <TableRow key={document.filename} hover>
                          <TableCell>
                            <Box display="flex" alignItems="center" gap={1}>
                              <DescriptionIcon
                                color="primary"
                                fontSize="small"
                              />

                              <Typography noWrap>
                                {document.filename}
                              </Typography>
                            </Box>
                          </TableCell>

                          <TableCell>{formatFileSize(document.size)}</TableCell>

                          <TableCell>
                            <Chip
                              label={document.status}
                              color="success"
                              size="small"
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* RECENT QUESTIONS */}

        <Grid
          size={{
            xs: 12,
            md: 5,
          }}
        >
          <Card
            elevation={3}
            sx={{
              borderRadius: 3,
              height: "100%",
            }}
          >
            <CardContent>
              <Typography variant="h6" fontWeight="bold">
                Recent Questions
              </Typography>

              <Typography variant="body2" color="text.secondary" mb={2}>
                Latest questions asked through the RAG assistant.
              </Typography>

              <Divider />

              {recentQuestions.length === 0 ? (
                <Typography color="text.secondary" textAlign="center" p={3}>
                  No questions asked yet.
                </Typography>
              ) : (
                <List>
                  {[...recentQuestions].reverse().map((item, index) => (
                    <ListItem key={index} divider disableGutters>
                      <ListItemText
                        primary={item.question}
                        secondary={
                          <>
                            {item.document || "All documents"}
                            {" • "}
                            {formatDate(item.timestamp)}
                          </>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* QUESTIONS BY DOCUMENT */}

      <Card
        elevation={3}
        sx={{
          borderRadius: 3,
          mt: 3,
        }}
      >
        <CardContent>
          <Typography variant="h6" fontWeight="bold">
            Questions by Document
          </Typography>

          <Typography variant="body2" color="text.secondary" mb={2}>
            Which documents are being queried most frequently.
          </Typography>

          <Divider />

          {Object.keys(questionsByDocument).length === 0 ? (
            <Typography color="text.secondary" textAlign="center" p={3}>
              No document questions yet.
            </Typography>
          ) : (
            <List>
              {Object.entries(questionsByDocument)
                .sort(([, a], [, b]) => b - a)
                .map(([document, count]) => (
                  <ListItem key={document}>
                    <DescriptionIcon color="primary" sx={{ mr: 2 }} />

                    <ListItemText primary={document} />

                    <Chip
                      label={`${count} question${count === 1 ? "" : "s"}`}
                      color="primary"
                      variant="outlined"
                    />
                  </ListItem>
                ))}
            </List>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
