import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import { formatDate, formatFileSize } from "../utils/fileUtils";
import { getDocuments, deleteDocument } from "../services/documentService";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import DeleteIcon from "@mui/icons-material/Delete";

interface Document {
  filename: string;
  size: number;
  uploadedAt: string;
  status: string;
}
export default function Documents() {
  const [documents, setDocuments] = useState<Document[]>([]);

  useEffect(() => {
    loadDocuments();
  }, []);

  async function loadDocuments() {
    try {
      const data = await getDocuments();
      setDocuments(data.documents);
    } catch (error) {
      console.error(error);
    }
  }
  async function handleDelete(filename: string) {
    const confirmed = window.confirm(`Delete ${filename}?`);

    if (!confirmed) {
      return;
    }

    try {
      await deleteDocument(filename);

      loadDocuments();
    } catch (error) {
      console.error(error);

      alert("Delete failed.");
    }
  }
  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3 }}>
        Documents
      </Typography>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Filename</TableCell>
              <TableCell>Size (Bytes)</TableCell>
              <TableCell>Uploaded</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {documents.map((doc) => (
              <TableRow key={doc.filename}>
                <TableCell>{doc.filename}</TableCell>

                <TableCell>{formatFileSize(doc.size)}</TableCell>

                <TableCell>{formatDate(doc.uploadedAt)}</TableCell>

                <TableCell>
                  <Chip label={doc.status} color="success" size="small" />
                </TableCell>
                <TableCell align="center">
                  <IconButton
                    color="error"
                    onClick={() => handleDelete(doc.filename)}
                  >
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
