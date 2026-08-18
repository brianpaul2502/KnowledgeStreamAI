import { useEffect, useRef, useState } from "react";
import { askQuestion } from "../services/chatService";
import {
  getDocuments,
  deleteDocument,
} from "../services/documentService";

import {
  Avatar,
  Button,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  Paper,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";

import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import DeleteIcon from "@mui/icons-material/Delete";
import SendRoundedIcon from "@mui/icons-material/SendRounded";

type Message = {
  role: "user" | "assistant";
  text: string;
  time: string;
};

type Document = {
  filename: string;
  size: number;
  uploadedAt: string;
  status: string;
};

const getTime = () =>
  new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

const formatSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024)
    return `${(bytes / 1024).toFixed(1)} KB`;

  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
};

const welcomeMessage = (): Message => ({
  role: "assistant",
  text:
    "👋 Welcome to KnowledgeStream AI!\n\n" +
    "Ask me anything about this document.\n\n" +
    "Examples:\n\n" +
    "• Summarize this document\n" +
    "• What AWS services are mentioned?\n" +
    "• Explain Amazon Bedrock",
  time: getTime(),
});

export default function Chat() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [selectedDocument, setSelectedDocument] =
    useState<string | null>(null);

  const [messagesByDocument, setMessagesByDocument] =
    useState<Record<string, Message[]>>({});

  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);

  const [deleteFile, setDeleteFile] =
    useState<string | null>(null);

  const messagesEndRef =
    useRef<HTMLDivElement | null>(null);

  const messages = selectedDocument
    ? messagesByDocument[selectedDocument] || []
    : [];

  useEffect(() => {
    loadDocuments();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  async function loadDocuments() {
    try {
      const response = await getDocuments();
      const docs = response.documents || [];

      setDocuments(docs);

      if (docs.length === 0) {
        setSelectedDocument(null);
        return;
      }

      const current =
        selectedDocument &&
        docs.some(
          (doc: Document) =>
            doc.filename === selectedDocument
        )
          ? selectedDocument
          : docs[0].filename;

      setSelectedDocument(current);

      setMessagesByDocument((prev) => ({
        ...prev,
        [current]:
          prev[current] || [welcomeMessage()],
      }));
    } catch (error) {
      console.error(
        "Failed to load documents:",
        error
      );
    }
  }

  function selectDocument(filename: string) {
    setSelectedDocument(filename);
    setQuestion("");

    setMessagesByDocument((prev) => ({
      ...prev,
      [filename]:
        prev[filename] || [welcomeMessage()],
    }));
  }

  async function removeDocument() {
    if (!deleteFile) return;

    try {
      await deleteDocument(deleteFile);

      setMessagesByDocument((prev) => {
        const updated = { ...prev };
        delete updated[deleteFile];
        return updated;
      });

      setDeleteFile(null);

      await loadDocuments();
    } catch (error) {
      console.error(
        "Failed to delete document:",
        error
      );
    }
  }

  async function sendQuestion() {
    if (
      !question.trim() ||
      !selectedDocument ||
      loading
    ) {
      return;
    }

    const file = selectedDocument;
    const text = question.trim();

    setMessagesByDocument((prev) => ({
      ...prev,
      [file]: [
        ...(prev[file] || []),
        {
          role: "user",
          text,
          time: getTime(),
        },
      ],
    }));

    setQuestion("");
    setLoading(true);

    try {
      const response = await askQuestion(
        text,
        file
      );

      setMessagesByDocument((prev) => ({
        ...prev,
        [file]: [
          ...(prev[file] || []),
          {
            role: "assistant",
            text: response.answer,
            time: getTime(),
          },
        ],
      }));
    } catch (error) {
      console.error(error);

      setMessagesByDocument((prev) => ({
        ...prev,
        [file]: [
          ...(prev[file] || []),
          {
            role: "assistant",
            text:
              "Something went wrong. Please try again.",
            time: getTime(),
          },
        ],
      }));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Box sx={{ width: "100%" }}>

      {/* PAGE HEADER */}

      <Box sx={{ mb: 2 }}>
        <Typography
          variant="h4"
          fontWeight={700}
          sx={{
            fontSize: {
              xs: "1.7rem",
              md: "2.1rem",
            },
          }}
        >
          📚 KnowledgeStream AI
        </Typography>

        <Typography
          color="text.secondary"
          sx={{ mt: 0.25 }}
        >
          Enterprise Document Intelligence
          powered by Gemini + Kafka + Qdrant
        </Typography>
      </Box>

      {/* MAIN CONTENT */}

      <Grid
        container
        spacing={2}
        sx={{
          height: {
            xs: "auto",
            md: "calc(100vh - 180px)",
          },
          minHeight: {
            md: 560,
          },
        }}
      >

        {/* DOCUMENTS */}

        <Grid
          size={{ xs: 12, md: 3 }}
          sx={{
            height: {
              xs: 320,
              md: "100%",
            },
          }}
        >
          <Paper
            elevation={2}
            sx={{
              height: "100%",
              overflow: "hidden",
              borderRadius: 3,
              display: "flex",
              flexDirection: "column",
              border: "1px solid",
              borderColor: "divider",
            }}
          >

            {/* DOCUMENT HEADER */}

            <Box
              sx={{
                px: 2,
                py: 1.75,
                background:
                  "linear-gradient(135deg, #1976d2, #1565c0)",
                color: "white",
              }}
            >
              <Typography
                variant="h6"
                fontWeight={700}
              >
                Uploaded Documents
              </Typography>

              <Typography
                variant="body2"
                sx={{
                  opacity: 0.9,
                  mt: 0.25,
                }}
              >
                {documents.length}{" "}
                {documents.length === 1
                  ? "document"
                  : "documents"}
              </Typography>
            </Box>

            {/* DOCUMENT LIST */}

            <Box
              sx={{
                flex: 1,
                minHeight: 0,
                overflowY: "auto",
                p: 1.25,
              }}
            >
              {documents.length === 0 ? (
                <Box
                  sx={{
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    textAlign: "center",
                    color: "text.secondary",
                    p: 2,
                  }}
                >
                  <Box>
                    <DescriptionOutlinedIcon
                      sx={{
                        fontSize: 42,
                        opacity: 0.4,
                        mb: 1,
                      }}
                    />

                    <Typography
                      fontWeight={600}
                    >
                      No documents
                    </Typography>

                    <Typography
                      variant="body2"
                    >
                      Upload a PDF to get
                      started.
                    </Typography>
                  </Box>
                </Box>
              ) : (
                documents.map((doc) => {
                  const selected =
                    selectedDocument ===
                    doc.filename;

                  return (
                    <Card
                      key={doc.filename}
                      onClick={() =>
                        selectDocument(
                          doc.filename
                        )
                      }
                      elevation={selected ? 3 : 0}
                      sx={{
                        mb: 1.25,
                        cursor: "pointer",
                        borderRadius: 2.5,
                        border: "1px solid",
                        borderColor: selected
                          ? "primary.main"
                          : "divider",
                        bgcolor: selected
                          ? "#eef6ff"
                          : "white",
                        transition:
                          "all 0.2s ease",
                        "&:hover": {
                          borderColor:
                            "primary.main",
                          transform:
                            "translateY(-1px)",
                          boxShadow: 2,
                        },
                      }}
                    >
                      <CardContent
                        sx={{
                          p: 1.5,
                          "&:last-child": {
                            pb: 1.5,
                          },
                        }}
                      >

                        {/* FILE */}

                        <Box
                          display="flex"
                          alignItems="center"
                          gap={1}
                        >
                          <DescriptionOutlinedIcon
                            color="primary"
                            fontSize="small"
                          />

                          <Typography
                            fontWeight={600}
                            noWrap
                            title={doc.filename}
                            sx={{
                              minWidth: 0,
                            }}
                          >
                            {doc.filename}
                          </Typography>
                        </Box>

                        {/* INFO */}

                        <Typography
                          variant="caption"
                          color="text.secondary"
                          display="block"
                          sx={{ mt: 0.75 }}
                        >
                          {formatSize(doc.size)}
                          {" • "}
                          {new Date(
                            doc.uploadedAt
                          ).toLocaleDateString()}
                        </Typography>

                        {/* ACTIONS */}

                        <Box
                          display="flex"
                          alignItems="center"
                          justifyContent="space-between"
                          mt={1}
                        >
                          <Chip
                            label={
                              doc.status ||
                              "Uploaded"
                            }
                            color="success"
                            size="small"
                          />

                          <Tooltip title="Delete">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={(e) => {
                                e.stopPropagation();
                                setDeleteFile(
                                  doc.filename
                                );
                              }}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Box>

                      </CardContent>
                    </Card>
                  );
                })
              )}
            </Box>
          </Paper>
        </Grid>

        {/* CHAT */}

        <Grid
          size={{ xs: 12, md: 9 }}
          sx={{
            height: {
              xs: 620,
              md: "100%",
            },
          }}
        >
          <Paper
            elevation={2}
            sx={{
              height: "100%",
              overflow: "hidden",
              borderRadius: 3,
              display: "flex",
              flexDirection: "column",
              border: "1px solid",
              borderColor: "divider",
            }}
          >

            {/* CHAT HEADER */}

            <Box
              sx={{
                px: 2,
                py: 1.5,
                borderBottom: "1px solid",
                borderColor: "divider",
                bgcolor: "white",
              }}
            >
              <Box
                display="flex"
                alignItems="center"
                gap={1.25}
              >
                <Avatar
                  sx={{
                    width: 40,
                    height: 40,
                    bgcolor:
                      "secondary.main",
                  }}
                >
                  🤖
                </Avatar>

                <Box minWidth={0}>
                  <Typography
                    fontWeight={700}
                    variant="h6"
                  >
                    KnowledgeStream AI
                  </Typography>

                  <Box
                    display="flex"
                    alignItems="center"
                    gap={0.5}
                  >
                    <DescriptionOutlinedIcon
                      color="primary"
                      sx={{
                        fontSize: 17,
                      }}
                    />

                    <Typography
                      variant="body2"
                      color="text.secondary"
                      noWrap
                    >
                      {selectedDocument
                        ? `Chatting with ${selectedDocument}`
                        : "Select a document"}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </Box>

            {/* MESSAGES */}

            <Box
              sx={{
                flex: 1,
                minHeight: 0,
                overflowY: "auto",
                p: {
                  xs: 1.5,
                  md: 2.5,
                },
                bgcolor: "#f7f9fc",
              }}
            >
              {messages.map(
                (message, index) => {
                  const isUser =
                    message.role ===
                    "user";

                  return (
                    <Box
                      key={index}
                      display="flex"
                      justifyContent={
                        isUser
                          ? "flex-end"
                          : "flex-start"
                      }
                      mb={2}
                    >
                      <Box
                        display="flex"
                        flexDirection={
                          isUser
                            ? "row-reverse"
                            : "row"
                        }
                        gap={1}
                        maxWidth={{
                          xs: "92%",
                          md: "80%",
                        }}
                      >
                        <Avatar
                          sx={{
                            width: 34,
                            height: 34,
                            bgcolor: isUser
                              ? "primary.main"
                              : "secondary.main",
                            fontSize: 16,
                          }}
                        >
                          {isUser
                            ? "👤"
                            : "🤖"}
                        </Avatar>

                        <Box>
                          <Card
                            elevation={1}
                            sx={{
                              borderRadius: 2.5,
                              bgcolor: isUser
                                ? "primary.main"
                                : "white",
                              color: isUser
                                ? "white"
                                : "text.primary",
                            }}
                          >
                            <CardContent
                              sx={{
                                px: 2,
                                py: 1.5,
                                "&:last-child": {
                                  pb: 1.5,
                                },
                              }}
                            >
                              <Typography
                                variant="subtitle2"
                                fontWeight={700}
                                sx={{
                                  mb: 0.5,
                                }}
                              >
                                {isUser
                                  ? "You"
                                  : "KnowledgeStream AI"}
                              </Typography>

                              <Typography
                                sx={{
                                  whiteSpace:
                                    "pre-line",
                                  lineHeight: 1.6,
                                  overflowWrap:
                                    "anywhere",
                                }}
                              >
                                {message.text}
                              </Typography>
                            </CardContent>
                          </Card>

                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{
                              display: "block",
                              mt: 0.25,
                              textAlign: isUser
                                ? "right"
                                : "left",
                            }}
                          >
                            {message.time}
                          </Typography>
                        </Box>
                      </Box>
                    </Box>
                  );
                }
              )}

              {loading && (
                <Box
                  display="flex"
                  alignItems="center"
                  gap={1}
                  mb={2}
                >
                  <Avatar
                    sx={{
                      width: 34,
                      height: 34,
                      bgcolor:
                        "secondary.main",
                    }}
                  >
                    🤖
                  </Avatar>

                  <Paper
                    sx={{
                      px: 1.75,
                      py: 1,
                      borderRadius: 2,
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                    }}
                  >
                    <CircularProgress
                      size={17}
                    />

                    <Typography
                      variant="body2"
                      color="text.secondary"
                    >
                      Thinking...
                    </Typography>
                  </Paper>
                </Box>
              )}

              <div ref={messagesEndRef} />
            </Box>

            {/* INPUT */}

            <Box
              sx={{
                p: 1.25,
                borderTop: "1px solid",
                borderColor: "divider",
                bgcolor: "white",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  gap: 1,
                  alignItems: "flex-end",
                }}
              >
                <TextField
                  fullWidth
                  multiline
                  maxRows={3}
                  placeholder={
                    selectedDocument
                      ? "Ask anything about this document..."
                      : "Select a document first..."
                  }
                  value={question}
                  disabled={
                    !selectedDocument ||
                    loading
                  }
                  onChange={(e) =>
                    setQuestion(
                      e.target.value
                    )
                  }
                  onKeyDown={(e) => {
                    if (
                      e.key === "Enter" &&
                      !e.shiftKey
                    ) {
                      e.preventDefault();
                      sendQuestion();
                    }
                  }}
                  sx={{
                    "& .MuiOutlinedInput-root":
                      {
                        borderRadius: 2.5,
                        bgcolor: "#f8fafc",
                      },
                  }}
                />

                <IconButton
                  onClick={sendQuestion}
                  disabled={
                    !question.trim() ||
                    !selectedDocument ||
                    loading
                  }
                  sx={{
                    width: 46,
                    height: 46,
                    flexShrink: 0,
                    borderRadius: 2.5,
                    bgcolor:
                      "primary.main",
                    color: "white",
                    "&:hover": {
                      bgcolor:
                        "primary.dark",
                    },
                    "&.Mui-disabled": {
                      bgcolor: "#e2e8f0",
                      color: "#94a3b8",
                    },
                  }}
                >
                  {loading ? (
                    <CircularProgress
                      size={19}
                      color="inherit"
                    />
                  ) : (
                    <SendRoundedIcon />
                  )}
                </IconButton>
              </Box>

              <Typography
                variant="caption"
                color="text.secondary"
                display="block"
                textAlign="center"
                sx={{ mt: 0.25 }}
              >
                Enter to send • Shift + Enter
                for a new line
              </Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* DELETE DIALOG */}

      <Dialog
        open={Boolean(deleteFile)}
        onClose={() => setDeleteFile(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>
          Delete Document?
        </DialogTitle>

        <DialogContent>
          <DialogContentText>
            Are you sure you want to
            delete{" "}
            <strong>{deleteFile}</strong>?
          </DialogContentText>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() =>
              setDeleteFile(null)
            }
          >
            Cancel
          </Button>

          <Button
            color="error"
            variant="contained"
            onClick={removeDocument}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}