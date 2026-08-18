import { Chip, CircularProgress } from "@mui/material";
import { useEffect, useState } from "react";
import { getHealth } from "../../services/backendService";

export default function StatusChip() {
    const [status, setStatus] = useState<
        "loading" | "online" | "offline"
    >("loading");

    useEffect(() => {
        async function checkBackend() {
            try {
                const response = await getHealth();

                if (response.status === "healthy") {
                    setStatus("online");
                } else {
                    setStatus("offline");
                }
            } catch {
                setStatus("offline");
            }
        }

        checkBackend();
    }, []);

    if (status === "loading") {
        return <CircularProgress size={20} />;
    }

    return (
        <Chip
            label={
                status === "online"
                    ? "Backend Online"
                    : "Backend Offline"
            }
            color={status === "online" ? "success" : "error"}
        />
    );
}