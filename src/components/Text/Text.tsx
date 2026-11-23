import Typography, { type TypographyProps } from "@mui/material/Typography";

type TextTone =
  | "primary"
  | "secondary"
  | "disabled"
  | "brand"
  | "success"
  | "warning"
  | "error"
  | "info";

export type TextProps = TypographyProps & {
  tone?: TextTone;
};

const toneColors: Record<TextTone, string> = {
  primary: "text.primary",
  secondary: "text.secondary",
  disabled: "text.disabled",
  brand: "primary.main",
  success: "success.main",
  warning: "warning.main",
  error: "error.main",
  info: "info.main",
};

export default function Text({
  tone = "primary",
  variant = "body1",
  color,
  ...props
}: TextProps) {
  return (
    <Typography
      {...props}
      variant={variant}
      color={color ?? toneColors[tone]}
    />
  );
}
