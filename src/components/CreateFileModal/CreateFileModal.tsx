import { useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Typography,
} from "@mui/material";
import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";
import UploadFileOutlinedIcon from "@mui/icons-material/UploadFileOutlined";
import { req } from "../../lib/req";

type CreatedFile = Awaited<ReturnType<typeof req.fileCreate>>["data"][number];

type CreateFileModalProps = {
  onClose: () => void;
  onCreated: (files: CreatedFile[]) => void;
};

export default function CreateFileModal({
  onClose,
  onCreated,
}: CreateFileModalProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  function addFiles(incoming: FileList) {
    const additions = Array.from(incoming);
    if (!additions.length) return;

    setError("");
    setFiles((current) => {
      const next = [...current];

      for (const file of additions) {
        const alreadySelected = next.some(
          (item) =>
            item.name === file.name &&
            item.size === file.size &&
            item.lastModified === file.lastModified,
        );
        if (!alreadySelected) next.push(file);
      }

      return next;
    });
  }

  async function upload() {
    if (uploading || !files.length) return;

    setUploading(true);
    setError("");

    for (const file of files) {
      try {
        const result = await req.fileCreate(file);
        setFiles((current) => current.filter((item) => item !== file));
        onCreated(result.data);
      } catch (cause) {
        const detail =
          cause instanceof Error ? cause.message : "Upload failed.";
        setError(`${file.name}: ${detail}`);
        setUploading(false);
        return;
      }
    }

    setUploading(false);
    onClose();
  }

  return (
    <Dialog
      open
      fullWidth
      maxWidth="sm"
      aria-labelledby="create-files-title"
      onClose={() => {
        if (!uploading) onClose();
      }}
    >
      <DialogTitle id="create-files-title">Create files</DialogTitle>

      <DialogContent dividers>
        <input
          hidden
          multiple
          type="file"
          ref={inputRef}
          onChange={(event) => {
            if (event.target.files) addFiles(event.target.files);
            event.target.value = "";
          }}
        />

        <Box
          onDragOver={(event) => {
            event.preventDefault();
            if (!uploading) setDragging(true);
          }}
          onDragLeave={(event) => {
            if (
              !event.currentTarget.contains(event.relatedTarget as Node | null)
            ) {
              setDragging(false);
            }
          }}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            if (!uploading) addFiles(event.dataTransfer.files);
          }}
          sx={{
            p: 3,
            textAlign: "center",
            border: "2px dashed",
            borderColor: dragging ? "primary.main" : "divider",
            bgcolor: dragging ? "action.hover" : "background.paper",
            borderRadius: 2,
          }}
        >
          <Typography sx={{ mb: 1 }}>Drag and drop files here</Typography>
          <Button
            variant="outlined"
            startIcon={<UploadFileOutlinedIcon />}
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
          >
            Choose files
          </Button>
        </Box>

        {files.length > 0 && (
          <List dense aria-label="Selected files">
            {files.map((file, index) => (
              <ListItem
                key={JSON.stringify([file.name, file.size, file.lastModified])}
                secondaryAction={
                  <IconButton
                    edge="end"
                    disabled={uploading}
                    aria-label={`Remove ${file.name}`}
                    onClick={() =>
                      setFiles((current) =>
                        current.filter((item) => item !== file),
                      )
                    }
                  >
                    <CloseOutlinedIcon fontSize="small" />
                  </IconButton>
                }
              >
                <ListItemText
                  primary={file.name}
                  secondary={
                    uploading && index === 0 ? "Uploading…" : undefined
                  }
                  sx={{ overflowWrap: "anywhere" }}
                />
              </ListItem>
            ))}
          </List>
        )}

        {error && <Alert severity="error">{error}</Alert>}
      </DialogContent>

      <DialogActions>
        <Button disabled={uploading} onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="contained"
          disabled={uploading || !files.length}
          onClick={upload}
        >
          {uploading
            ? "Uploading…"
            : `Upload${files.length ? ` (${files.length})` : ""}`}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
