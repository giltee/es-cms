import { useEffect, useRef, useState, type ComponentProps } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Paper,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
import GridViewOutlinedIcon from "@mui/icons-material/GridViewOutlined";
import ViewListOutlinedIcon from "@mui/icons-material/ViewListOutlined";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteForeverOutlined";
import InsertDriveFileOutlinedIcon from "@mui/icons-material/InsertDriveFileOutlined";
import CloseIcon from "@mui/icons-material/Close";
import FileCard from "../FileCard/FileCard";
import { req } from "../../lib/req";

type FileCardProps = ComponentProps<typeof FileCard>;
type FileRecord = FileCardProps["file"];
type FileMediaProps = Omit<FileCardProps, "file"> & {
  files: readonly FileRecord[];
  onCreated?: (files: FileRecord[]) => void;
};

function selectionKey(file: File) {
  return JSON.stringify([file.name, file.size, file.lastModified]);
}

function CreateFileDialog({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (files: FileRecord[]) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [queue, setQueue] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");

  function addFiles(selection: FileList) {
    const additions = Array.from(selection);
    setQueue((current) => {
      const unique = new Map(current.map((file) => [selectionKey(file), file]));
      for (const file of additions) unique.set(selectionKey(file), file);
      return Array.from(unique.values());
    });
    setError("");
  }

  async function upload() {
    if (busy || !queue.length) return;
    setBusy(true);
    setError("");
    try {
      for (const file of queue) {
        let result;
        try {
          result = await req.fileCreate(file);
        } catch (cause) {
          setError(
            file.name +
              ": " +
              (cause instanceof Error ? cause.message : "Upload failed."),
          );
          return;
        }
        setQueue((current) => current.filter((item) => item !== file));
        onCreated(result.data);
      }
      onClose();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog
      open
      fullWidth
      maxWidth="sm"
      aria-labelledby="create-files-title"
      onClose={() => {
        if (!busy) onClose();
      }}
    >
      <DialogTitle id="create-files-title">Upload files</DialogTitle>
      <DialogContent dividers>
        <input
          ref={input}
          type="file"
          multiple
          hidden
          onChange={(event) => {
            if (event.target.files) addFiles(event.target.files);
            event.target.value = "";
          }}
        />
        <Box
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(!busy);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            if (!busy) addFiles(event.dataTransfer.files);
          }}
          sx={{
            p: 3,
            textAlign: "center",
            border: "2px dashed",
            borderRadius: 2,
            borderColor: dragging ? "primary.main" : "divider",
          }}
        >
          <Typography sx={{ mb: 1 }}>Drag and drop files here</Typography>
          <Button
            variant="outlined"
            disabled={busy}
            onClick={() => input.current?.click()}
          >
            Choose files
          </Button>
        </Box>
        <List dense aria-label="Selected files">
          {queue.map((file, index) => (
            <ListItem
              key={selectionKey(file)}
              secondaryAction={
                <IconButton
                  disabled={busy}
                  aria-label={`Remove ${file.name}`}
                  onClick={() =>
                    setQueue((current) =>
                      current.filter((item) => item !== file),
                    )
                  }
                >
                  <CloseIcon fontSize="small" />
                </IconButton>
              }
            >
              <ListItemText
                primary={file.name}
                sx={{ overflowWrap: "anywhere" }}
                secondary={busy && index === 0 ? "Uploading…" : undefined}
              />
            </ListItem>
          ))}
        </List>
        {error && <Alert severity="error">{error}</Alert>}
      </DialogContent>
      <DialogActions>
        <Button disabled={busy} onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="contained"
          disabled={busy || !queue.length}
          onClick={upload}
        >
          {busy ? "Uploading…" : "Upload"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default function FileMedia({
  files,
  onCreated,
  ...actions
}: FileMediaProps) {
  const [view, setView] = useState<"cards" | "list">("cards");
  const [open, setOpen] = useState(false);
  const [recent, setRecent] = useState<FileRecord[]>([]);

  // Show successful creates immediately until the parent receives the projection.
  useEffect(() => {
    const ids = new Set(files.map((file) => file.id));
    setRecent((current) =>
      current.some((file) => ids.has(file.id))
        ? current.filter((file) => !ids.has(file.id))
        : current,
    );
  }, [files]);

  const ids = new Set(files.map((file) => file.id));
  const visible = [...recent.filter((file) => !ids.has(file.id)), ...files];

  return (
    <Stack sx={{ width: "100%", minWidth: 0, gap: 2 }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
        }}
      >
        <ToggleButtonGroup
          exclusive
          size="small"
          value={view}
          aria-label="File view"
          onChange={(_, next: "cards" | "list" | null) => {
            if (next) setView(next);
          }}
        >
          <ToggleButton value="cards" aria-label="Card view" title="Card view">
            <GridViewOutlinedIcon />
          </ToggleButton>
          <ToggleButton value="list" aria-label="List view" title="List view">
            <ViewListOutlinedIcon />
          </ToggleButton>
        </ToggleButtonGroup>
        <Button variant="contained" onClick={() => setOpen(true)}>
          Upload files
        </Button>
      </Box>

      {open && (
        <CreateFileDialog
          onClose={() => setOpen(false)}
          onCreated={(created) => {
            setRecent((current) => [...created, ...current]);
            onCreated?.(created);
          }}
        />
      )}

      {!visible.length ? (
        <Typography color="text.secondary">No files to display.</Typography>
      ) : view === "cards" ? (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fill, minmax(min(100%, 240px), 1fr))",
            gap: 2,
          }}
        >
          {visible.map((file) => (
            <FileCard key={file.id} file={file} {...actions} />
          ))}
        </Box>
      ) : (
        <Paper variant="outlined">
          <List disablePadding aria-label="Files">
            {visible.map((file, index) => (
              <ListItem key={file.id} divider={index < visible.length - 1}>
                <ListItemAvatar>
                  <Avatar variant="rounded" src={file.url} alt="">
                    <InsertDriveFileOutlinedIcon />
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={file.name}
                  secondary={file.tags || undefined}
                  sx={{ minWidth: 0, overflowWrap: "anywhere" }}
                />
                <Stack sx={{ flexDirection: "row", ml: 1, flexShrink: 0 }}>
                  <Tooltip title="Download">
                    <IconButton
                      aria-label={`Download ${file.name}`}
                      onClick={() => actions.onDownload(file)}
                    >
                      <DownloadOutlinedIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Edit">
                    <IconButton
                      aria-label={`Edit ${file.name}`}
                      onClick={() => actions.onUpdate(file)}
                    >
                      <EditOutlinedIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <IconButton
                      aria-label={`Delete ${file.name}`}
                      onClick={() => actions.onDelete(file)}
                    >
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </ListItem>
            ))}
          </List>
        </Paper>
      )}
    </Stack>
  );
}
