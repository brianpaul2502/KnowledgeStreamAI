import {
    AppBar,
    Toolbar,
    Typography,
    Box,
} from "@mui/material";

import StatusChip from "../common/StatusChip";

export default function Navbar() {
    return (
        <AppBar position="static">
            <Toolbar>

                <Typography
                    variant="h6"
                    sx={{ fontWeight: "bold" }}
                >
                    KnowledgeStream AI
                </Typography>

                <Box sx={{ flexGrow: 1 }} />

                <StatusChip />

            </Toolbar>
        </AppBar>
    );
}