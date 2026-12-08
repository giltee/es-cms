import { useState } from "react";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import InsertDriveFileOutlinedIcon from "@mui/icons-material/InsertDriveFileOutlined";

import type { File as FileRecord } from "../../lib/req.d";
import { DeleteForeverOutlined } from "@mui/icons-material";

type FileCardProps = {
  file: FileRecord;
  onDelete: (file: FileRecord) => void;
  onUpdate: (file: FileRecord) => void;
  onDownload: (file: FileRecord) => void;
};

export default function FileCard({
  file,
  onDelete,
  onUpdate,
  onDownload,
}: FileCardProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showImage = Boolean(file.url) && failedUrl !== file.url;

  return (
    <Card variant="outlined">
      <Box
        sx={{
          position: "relative",
          aspectRatio: "16 / 10",
          overflow: "hidden",
          bgcolor: "action.hover",
          display: "grid",
          placeItems: "center",
        }}
      >
        {showImage ? (
          <Box
            component="img"
            src={file.url}
            alt={file.name}
            loading="lazy"
            onError={() => setFailedUrl(file.url)}
            sx={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          <InsertDriveFileOutlinedIcon
            sx={{ fontSize: 48, color: "text.secondary" }}
          />
        )}

        <Stack
          direction="row"
          sx={{
            position: "absolute",
            top: 8,
            right: 8,
            p: 0.25,
            borderRadius: 2,
            bgcolor: "rgba(0, 0, 0, 0.78)",
            color: "#fff",
          }}
        >
          <Tooltip title="Download">
            <IconButton
              color="inherit"
              aria-label={`Download ${file.name}`}
              onClick={() => onDownload(file)}
            >
              <DownloadOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          <Tooltip title="Edit">
            <IconButton
              color="inherit"
              aria-label={`Edit ${file.name}`}
              onClick={() => onUpdate(file)}
            >
              <EditOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          <Tooltip title="Delete">
            <IconButton
              color="inherit"
              aria-label={`Delete ${file.name}`}
              onClick={() => onDelete(file)}
              sx={{ "&:hover": { color: "error.light" } }}
            >
              <DeleteForeverOutlined fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>
      </Box>

      <CardContent>
        <Typography variant="subtitle1" component="h3" noWrap title={file.name}>
          {file.name}
        </Typography>
        {file.tags && (
          <Typography variant="body2" color="text.secondary">
            {file.tags}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}
