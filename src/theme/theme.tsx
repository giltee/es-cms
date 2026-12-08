import { createTheme } from "@mui/material/styles";
import { fonts } from "./fonts";
import { spacing } from "./spacing";

declare module "@mui/material/styles" {
  interface TypeBackground {
    card?: string;
    fileUpload?: string;
  }
}

const theme = createTheme({
  // MUI numeric spacing: sx={{ p: 2 }} becomes 16px.
  spacing: spacing.sm,

  palette: {
    mode: "dark",
    primary: {
      main: "#FFEB3B",
      light: "#C5EAA9",
      dark: "#79B34D",
      contrastText: "#15220E",
    },
    secondary: {
      main: "#A8BFFF",
      light: "#CDD9FF",
      dark: "#7B98DE",
      contrastText: "#101B36",
    },
    background: {
      default: "#14181E",
      paper: "#1C222B",
      card: "#232B36",
      fileUpload: "#19232D",
    },
    text: {
      primary: "#EDF1F7",
      secondary: "#B0BBCB",
      disabled: "#7F8A9A",
    },
    divider: "#35404F",
    error: {
      main: "#FF929B",
      contrastText: "#350D14",
    },
    warning: {
      main: "#F0C674",
      contrastText: "#2D2006",
    },
    success: {
      main: "#82D6A6",
      contrastText: "#0B291A",
    },
    info: {
      main: "#86C7F3",
      contrastText: "#0C2638",
    },
    action: {
      hover: "rgba(237, 241, 247, 0.06)",
      selected: "rgba(163, 217, 119, 0.12)",
      focus: "rgba(163, 217, 119, 0.20)",
    },
  },

  typography: {
    fontFamily: "Roboto, sans-serif",

    h1: {
      fontSize: fonts.xxxl,
      fontWeight: 700,
      lineHeight: 1.25,
    },
    h2: {
      fontSize: fonts.xxl,
      fontWeight: 700,
      lineHeight: 1.3,
    },
    h3: {
      fontSize: fonts.xl,
      fontWeight: 600,
      lineHeight: 1.35,
    },
    h4: {
      fontSize: fonts.lg,
      fontWeight: 600,
      lineHeight: 1.4,
    },
    h5: {
      fontSize: fonts.md,
      fontWeight: 600,
      lineHeight: 1.4,
    },
    h6: {
      fontSize: fonts.sm,
      fontWeight: 600,
      lineHeight: 1.5,
    },
    subtitle1: {
      fontSize: fonts.md,
      lineHeight: 1.5,
    },
    subtitle2: {
      fontSize: fonts.xs,
      fontWeight: 600,
      lineHeight: 1.5,
    },
    body1: {
      fontSize: fonts.sm,
      lineHeight: 1.6,
    },
    body2: {
      fontSize: fonts.xs,
      lineHeight: 1.6,
    },
    caption: {
      fontSize: fonts.xxs,
      lineHeight: 1.5,
    },
    overline: {
      fontSize: fonts.xxs,
      fontWeight: 600,
      letterSpacing: "0.08em",
      lineHeight: 1.5,
    },
    button: {
      fontSize: fonts.xs,
      fontWeight: 600,
      textTransform: "none",
    },
  },

  shape: {
    borderRadius: spacing.sm,
  },

  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          colorScheme: "dark",
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
          boxShadow: "none",
          borderBottom: "1px solid #35404F",
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: ({ theme }) => ({
          backgroundColor: theme.palette.background.card,
          border: `1px solid ${theme.palette.divider}`,
          boxShadow: "none",
        }),
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          minHeight: 40,
          padding: `${spacing.sm}px ${spacing.lg}px`,
        },
      },
    },
    MuiTooltip: {
      defaultProps: {
        arrow: true,
      },
      styleOverrides: {
        tooltip: ({ theme }) => ({
          backgroundColor: theme.palette.grey[800],
          color: theme.palette.common.white,
          fontSize: 14,
          padding: `${spacing.sm}px ${spacing.lg}px`,
          borderRadius: 8,
        }),
        arrow: ({ theme }) => ({
          color: theme.palette.grey[800],
        }),
      },
    },

    MuiDialog: {
      styleOverrides: {
        paper: ({ theme }) => ({
          backgroundColor: theme.palette.background.paper,
          backgroundImage: "none", // Removes the dark-mode elevation overlay
          border: `1px solid ${theme.palette.divider}`,
          borderRadius: 12,
        }),
      },
    },

    MuiDialogTitle: {
      styleOverrides: {
        root: ({ theme }) => ({
          color: theme.palette.primary.main, // Your yellow header color
          fontWeight: 600,
          padding: spacing.lg,
          transformText: "uppercase",
        }),
      },
    },

    MuiDialogContent: {
      styleOverrides: {
        root: {
          padding: spacing.lg,
        },
      },
    },

    MuiDialogActions: {
      styleOverrides: {
        root: {
          padding: `${spacing.sm}px ${spacing.lg}px`,
        },
      },
    },
  },
});

export default theme;
