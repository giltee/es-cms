import { Box, CircularProgress, Typography } from "@mui/material";

type LoadingProps = {
  message?: string;
  fullHeight?: boolean;
};

export default function Loading({
  message = "Loading...",
  fullHeight = true,
}: LoadingProps) {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: fullHeight ? "100%" : "auto",
        py: 4,
      }}
    >
      <CircularProgress />
      <Typography sx={{ variant: "body2", mt: 2, color: "textSecondary" }}>
        {message}
      </Typography>
    </Box>
  );
}
