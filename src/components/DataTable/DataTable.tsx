import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  useTheme,
} from "@mui/material";
import React from "react";

type Column = {
  id?: string;
  label: string;
  key: string;
  render?: (value: any, row: any) => React.ReactNode;
};

type DataTableProps = {
  rows: any[];
  columns: Column[];
  stickyHeader?: boolean;
  maxHeight?: number | string;
  backgroundColor?: string;
};

export default function DataTable({
  rows,
  columns,
  backgroundColor,
  stickyHeader = false,
  maxHeight = "unset",
}: DataTableProps) {
  const theme = useTheme();

  return (
    <Paper>
      <TableContainer
        style={{
          maxHeight: maxHeight,
          backgroundColor: backgroundColor ?? theme.palette.background.card,
          borderRadius: 4,
        }}
      >
        <Table size="small" stickyHeader={stickyHeader}>
          <TableHead style={{ padding: 12 }}>
            <TableRow
              style={{
                background: backgroundColor ?? theme.palette.background.default,
              }}
            >
              {columns.map((col) => (
                <TableCell
                  id={col?.id ?? ""}
                  key={col.key}
                  style={{ fontWeight: 600 }}
                >
                  {col.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row, i) => (
              <TableRow key={i}>
                {columns.map((col) => (
                  <TableCell key={col.key}>
                    {col.render
                      ? col.render(row[col.key], row)
                      : String(row[col.key] ?? "")}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}
