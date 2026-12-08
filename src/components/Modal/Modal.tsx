import { useId, type ReactNode } from "react";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
} from "@mui/material";

export type ModalProps = {
  open: boolean;
  title: string;
  children: ReactNode;
  onClose: () => void;
  confirmLabel: string;
  busyLabel?: string;
  busy?: boolean;
  confirmDisabled?: boolean;
  destructive?: boolean;
  descriptionId?: string;
  error?: string;
} & (
  | { onConfirm: () => void; onSubmit?: never }
  | { onSubmit: (form: HTMLFormElement) => void; onConfirm?: never }
);

export default function Modal({
  open,
  title,
  children,
  onClose,
  confirmLabel,
  busyLabel = "Submitting…",
  busy = false,
  confirmDisabled = false,
  destructive = false,
  descriptionId,
  error,
  onConfirm,
  onSubmit,
}: ModalProps) {
  const id = useId();
  const titleId = id + "-title";
  const formId = id + "-form";
  const disabled = busy || confirmDisabled;

  const content = (
    <Stack spacing={2} sx={{ overflowWrap: "anywhere" }}>
      {children}
      {error && <Alert severity="error">{error}</Alert>}
    </Stack>
  );

  return (
    <Dialog
      open={open}
      fullWidth
      maxWidth="sm"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onClose={() => {
        if (!busy) onClose();
      }}
    >
      <DialogTitle id={titleId}>{title}</DialogTitle>
      <DialogContent dividers>
        {onSubmit ? (
          <form
            id={formId}
            onSubmit={(event) => {
              event.preventDefault();
              if (!disabled) onSubmit(event.currentTarget);
            }}
          >
            {content}
          </form>
        ) : (
          content
        )}
      </DialogContent>
      <DialogActions>
        <Button
          type="button"
          variant="text"
          autoFocus={destructive}
          disabled={busy}
          onClick={onClose}
        >
          Cancel
        </Button>
        <Button
          type={onSubmit ? "submit" : "button"}
          form={onSubmit ? formId : undefined}
          variant="contained"
          color={destructive ? "error" : "primary"}
          disabled={disabled}
          onClick={onConfirm}
        >
          {busy ? busyLabel : confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
