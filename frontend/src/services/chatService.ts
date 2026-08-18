import api from "../api/api";

export async function askQuestion(
    question: string,
    document?: string | null
) {
    const response = await api.post("/chat", {
        question,
        document,
    });

    return response.data;
}