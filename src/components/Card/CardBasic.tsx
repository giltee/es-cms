// src/components/TextArea.tsx
import React from "react";
import { Box, Typography, useTheme } from "@mui/material";
import { spacing } from "../../theme/spacing";

export interface CardBasicProps {
  /** optional title of the card */

  backgroundColor?: string;
  children?: React.ReactNode;
  /** optional title of the card */
  title?: string;
  rightTitle?: string | React.ReactNode;
}

const CardBasic: React.FC<CardBasicProps> = ({
  backgroundColor: color,
  title,
  children,
  rightTitle,
}) => {
  const theme = useTheme();

  return (
    <Box
      sx={{
        backgroundColor: color ?? theme.palette.background.card,
        padding: spacing.sm,
      }}
    >
      {title && (
        <Box
          style={{
            marginBottom: spacing.md,
            borderBottom: "2px white solid",
            display: "flex",
          }}
        >
          <Typography variant="h5">{title}</Typography>
          <Box sx={{ marginLeft: "auto" }}>{rightTitle && rightTitle}</Box>
        </Box>
      )}

      {children}
    </Box>
  );
};

export default CardBasic;
