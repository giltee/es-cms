import { useEffect, useState } from "react";
import { Alert, Button, Snackbar, TextField } from "@mui/material";
import { Loading, Page, Text } from "../components";
import FileMedia from "../components/FileMedia/FileMedia";
import Modal from "../components/Modal/Modal";
import { RequestService } from "../lib/req";
import type { File as FileRecord } from "../lib/req.d";

type Action = { kind: "edit" | "delete"; file: FileRecord };
const message = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

export default function Files() {
  const [req] = useState(() => new RequestService());
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [action, setAction] = useState<Action | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");
  const [downloadLink, setDownloadLink] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const rows = await req.fileList();
        if (active) setFiles(rows);
      } catch (e) {
        if (active) setError(message(e));
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [req]);

  function open(kind: Action["kind"], file: FileRecord) {
    setActionError("");
    setAction({ kind, file });
  }

  async function save(form?: HTMLFormElement) {
    if (!action || busy) return;
    const { file, kind } = action;
    setBusy(true);
    setActionError("");
    try {
      if (kind === "delete") {
        await req.fileDelete(file.id);
        setFiles((rows) => rows.filter((row) => row.id !== file.id));
        setNotice("File deletion accepted.");
      } else {
        if (!form) return;
        const fields = new FormData(form);
        const name = String(fields.get("name") ?? "").trim();
        if (!name) throw new Error("Enter a file name.");
        const tags = String(fields.get("tags") ?? "").trim() || null;
        await req.fileUpdateMetaData(file.id, { name, tags });
        setFiles((rows) =>
          rows.map((row) =>
            row.id === file.id ? { ...row, name, tags } : row,
          ),
        );
        setNotice("File update accepted.");
      }
      setAction(null);
    } catch (e) {
      setActionError(message(e));
    } finally {
      setBusy(false);
    }
  }

  async function download(file: FileRecord) {
    setError("");

    try {
      const fresh = await req.fileGet(file.id);
      if (!fresh?.url) throw new Error("No download URL was returned.");

      const url = new URL(fresh.url);
      if (!["https:", "http:"].includes(url.protocol)) {
        throw new Error("Invalid download URL.");
      }

      const anchor = document.createElement("a");
      anchor.href = url.href;
      anchor.download = fresh.name || "download";
      document.body.appendChild(anchor);
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
      anchor.click();
      anchor.remove();
    } catch (e) {
      setError(message(e));
    }
  }

  return (
    <Page title="Files" error={error}>
      {loading ? (
        <Loading />
      ) : (
        <FileMedia
          files={files}
          onUpdate={(file) => open("edit", file)}
          onDelete={(file) => open("delete", file)}
          onDownload={download}
        />
      )}

      {action?.kind === "edit" && (
        <Modal
          open
          title="Edit file"
          confirmLabel="Save changes"
          busy={busy}
          error={actionError}
          onClose={() => !busy && setAction(null)}
          onSubmit={(form) => void save(form)}
        >
          <TextField
            name="name"
            label="Name"
            defaultValue={action.file.name}
            autoFocus
            required
            disabled={busy}
          />
          <TextField
            name="tags"
            label="Tags"
            defaultValue={action.file.tags ?? ""}
            disabled={busy}
          />
        </Modal>
      )}

      {action?.kind === "delete" && (
        <Modal
          open
          title="Delete file?"
          confirmLabel="Delete file"
          destructive
          busy={busy}
          error={actionError}
          onClose={() => !busy && setAction(null)}
          onConfirm={() => void save()}
        >
          <Text>Remove {action.file.name} from the media library?</Text>
        </Modal>
      )}

      {downloadLink && (
        <Alert
          severity="info"
          onClose={() => setDownloadLink("")}
          action={
            <Button
              href={downloadLink}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open file
            </Button>
          }
        >
          Open the file directly to save it from your browser.
        </Alert>
      )}

      <Snackbar
        open={!!notice}
        key={notice}
        autoHideDuration={3000}
        onClose={() => setNotice(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity={"success"} variant="filled">
          {notice}
        </Alert>
      </Snackbar>
    </Page>
  );
}
