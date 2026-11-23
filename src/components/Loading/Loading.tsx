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
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      height={fullHeight ? "100%" : "auto"}
      py={4}
    >
      <CircularProgress />
      <Typography variant="body2" mt={2} color="textSecondary">
        {message}
      </Typography>
    </Box>
  );
}
