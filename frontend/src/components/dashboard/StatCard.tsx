import { Card, CardContent, Typography } from "@mui/material";

type StatCardProps = {
    title: string;
    value: string | number;
};

export default function StatCard({
    title,
    value,
}: StatCardProps) {
    return (
        <Card elevation={3}>
            <CardContent>
                <Typography
                    variant="subtitle1"
                    color="text.secondary"
                >
                    {title}
                </Typography>

                <Typography
                    variant="h4"
                    fontWeight="bold"
                >
                    {value}
                </Typography>
            </CardContent>
        </Card>
    );
}