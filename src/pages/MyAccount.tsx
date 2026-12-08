import { KeyValueList, Page } from "../components";
import { Alert, Box, Button, Snackbar } from "@mui/material";
import { AuthService } from "../lib/auth";
import { useState } from "react";
import CardBasic from "../components/Card/CardBasic";
import type { CognitoIdTokenPayload } from "../components/List/list";

export default function MyAccount() {
  const auth = new AuthService();
  const [user] = useState<CognitoIdTokenPayload>(
    auth.decodeToken(auth.getIdToken() ?? ""),
  );

  const [isCopied, setIsCopied] = useState(false);
  console.log(isCopied);
  const [snackbarOpen, setSnackbarOpen] = useState(false);

  const copyTextToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(auth.getIdToken() ?? "");
      setIsCopied(true);
      // Reset the "isCopied" status after 2 seconds
      setSnackbarOpen(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy text: ", err);
    }
  };

  return (
    <Page title={`Welcome ${user.email}`} error="">
      <Box sx={{ display: "flex", justifyContent: "right", margin: "6px 0" }}>
        <Button onClick={copyTextToClipboard} variant="outlined">
          copy token
        </Button>
      </Box>
      <CardBasic title="Token">
        <KeyValueList data={user} />
      </CardBasic>
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={2000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity="success" variant="filled">
          Copied
        </Alert>
      </Snackbar>
    </Page>
  );
}
