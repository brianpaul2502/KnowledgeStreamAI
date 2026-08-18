import { useState } from "react";
import { Box, Button, Card, CardContent, Typography } from "@mui/material";
import { uploadDocument } from "../../services/uploadService";

export default function UploadCard() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files?.length) {
      setSelectedFile(event.target.files[0]);
    }
  };
  const handleUpload = async () => {
    if (!selectedFile) {
      alert("Please choose a PDF first.");
      return;
    }

    try {
      const result = await uploadDocument(selectedFile);

      alert(result.message);

      setSelectedFile(null);
    } catch (error) {
      console.error(error);
      alert("Upload failed.");
    }
  };

  return (
    <Card sx={{ mt: 3 }}>
      <CardContent>
        <Typography variant="h6">Upload PDF</Typography>

        <Button variant="contained" component="label" sx={{ mt: 2 }}>
          Choose File
          <input hidden type="file" accept=".pdf" onChange={handleFileChange} />
        </Button>

        <Typography sx={{ mt: 2 }}>
          {selectedFile ? selectedFile.name : "No file selected"}
        </Typography>

        <Button
          variant="contained"
          color="success"
          sx={{ mt: 2 }}
          onClick={handleUpload}
        >
          Upload
        </Button>
      </CardContent>
    </Card>
  );
}
