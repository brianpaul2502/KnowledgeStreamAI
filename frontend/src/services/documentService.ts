import api from "../api/api";

export async function getDocuments() {
    const response = await api.get("/documents");

    return response.data;
}

export async function deleteDocument(filename: string) {
    const response = await api.delete(
        `/documents/${filename}`
    );

    return response.data;
}