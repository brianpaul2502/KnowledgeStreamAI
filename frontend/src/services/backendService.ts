import api from "../api/api";

export const getBackendStatus = async () => {
    const response = await api.get("/");

    return response.data;
};

export const getHealth = async () => {
    const response = await api.get("/health");

    return response.data;
};