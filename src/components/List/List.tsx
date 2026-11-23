import React from "react";
import { Grid, Typography, Divider, Box } from "@mui/material";
import Text from "../Text/Text";
// types
import type { CognitoIdTokenPayload } from "./list.ts";

type KeyValueListProps = {
  data: Record<string, string | number> | CognitoIdTokenPayload | {};
  renderValue?: (key: string, value: unknown) => React.ReactNode;
};

const KeyValueList: React.FC<KeyValueListProps> = ({ data, renderValue }) => {
  return (
    <Box>
      {Object.entries(data).map(([key, value], index) => (
        <Box key={key}>
          <Grid
            container
            sx={{ justifyContent: "space-between", alignItems: "center" }}
          >
            <Grid>
              <Text variant="body2">{key}</Text>
            </Grid>
            <Grid>
              <Typography variant="body2" color="text.secondary">
                {renderValue?.(key, value) ??
                  (Array.isArray(value)
                    ? value.join(", ")
                    : String(value))}{" "}
              </Typography>
            </Grid>
          </Grid>
          {index < Object.entries(data).length - 1 && (
            <Divider sx={{ my: 0.5 }} />
          )}
        </Box>
      ))}
    </Box>
  );
};

export default KeyValueList;
