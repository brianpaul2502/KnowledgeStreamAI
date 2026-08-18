import { useEffect, useState } from "react";
import { getBackendStatus, getHealth } from "../services/backendService";

export default function Home() {
    const [backend, setBackend] = useState<any>(null);
    const [health, setHealth] = useState<any>(null);

    useEffect(() => {
        async function loadData() {
            try {
                const backendResponse = await getBackendStatus();
                const healthResponse = await getHealth();

                setBackend(backendResponse);
                setHealth(healthResponse);
            } catch (error) {
                console.error(error);
            }
        }

        loadData();
    }, []);

    return (
        <div
            style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                flexDirection: "column",
                height: "100vh",
                gap: "20px",
            }}
        >
            <h1>KnowledgeStream AI</h1>

            <h3>Real-Time Enterprise Knowledge Assistant</h3>

            <div
                style={{
                    padding: "20px",
                    border: "1px solid #ddd",
                    borderRadius: "10px",
                    minWidth: "350px",
                }}
            >
                <p>
                    <strong>Project:</strong>{" "}
                    {backend?.project}
                </p>

                <p>
                    <strong>Version:</strong>{" "}
                    {backend?.version}
                </p>

                <p>
                    <strong>Status:</strong>{" "}
                    {backend?.status}
                </p>

                <p>
                    <strong>Health:</strong>{" "}
                    {health?.status}
                </p>
            </div>
        </div>
    );
}