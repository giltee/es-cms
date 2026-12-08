import Modal from "../components/Modal/Modal";
import { useEffect, useState, type ReactNode } from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  FormControlLabel,
  IconButton,
  Snackbar,
  Stack,
  SvgIcon,
  TextField,
  Tooltip,
} from "@mui/material";
import { Loading, Page, Text } from "../components";
import CardBasic from "../components/Card/CardBasic";
import DataTable from "../components/DataTable/DataTable";
import { AuthService } from "../lib/auth";
import { RequestService } from "../lib/req";
import { spacing } from "../theme/spacing";
import { DeleteForeverOutlined, Edit } from "@mui/icons-material";

type UserRow = Awaited<ReturnType<RequestService["userList"]>>[number];
type AppRoles = NonNullable<UserRow["app_roles"]>;
type UserColumn = {
  key: (keyof UserRow & string) | "actions";
  label: string;
  render?: (value: unknown, user: UserRow) => ReactNode;
};

const options = [
  { app: "global", title: "All apps", roles: ["super", "admin", "user"] },
  { app: "es-cms", title: "CMS only", roles: ["admin", "user"] },
];

function userName(row: UserRow) {
  if ("name" in row && typeof row.name === "string" && row.name)
    return row.name;
  return "display_name" in row && typeof row.display_name === "string"
    ? row.display_name
    : "";
}

function hasRole(list: AppRoles, app: string, role: string) {
  return list.some((entry) => entry.app === app && entry.roles.includes(role));
}

function toggleRole(list: AppRoles, app: string, role: string): AppRoles {
  const roles = new Set(
    list.filter((entry) => entry.app === app).flatMap((entry) => entry.roles),
  );
  if (roles.has(role)) roles.delete(role);
  else roles.add(role);

  const others = list.filter((entry) => entry.app !== app);
  return roles.size ? [...others, { app, roles: [...roles] }] : others;
}

function formatTimestamp(value: unknown) {
  if (value == null || value === "") return "—";
  const date = new Date(Number(value) * 1000);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
}

function message(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}

export default function Users() {
  const [req] = useState(() => new RequestService());
  const [auth] = useState(() => new AuthService());
  const isSuper = auth.getRoles()?.includes("global:super") ?? false;
  const [users, setUsers] = useState<UserRow[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{
    text: string;
    severity: "success" | "error";
  } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UserRow | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [target, setTarget] = useState<UserRow | null>(null);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [draft, setDraft] = useState<AppRoles>([]);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const rows = await req.userList();
        if (active) setUsers(rows);
      } catch (e) {
        if (active) setError(message(e));
      } finally {
        if (active) setLoading(false);
      }
    }
    void init();
    return () => {
      active = false;
    };
  }, [req]);

  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [initialRoles, setInitialRoles] = useState<AppRoles>([]);
  const [createError, setCreateError] = useState("");
  const [createWarning, setCreateWarning] = useState("");

  async function submitCreate(form: HTMLFormElement) {
    if (!isSuper || creating) return;
    const fields = new FormData(form);
    const email = String(fields.get("email") ?? "")
      .trim()
      .toLowerCase();
    if (!/^[^@\s]+@[^@\s]+$/.test(email)) {
      setCreateError("Enter a valid email address.");
      return;
    }

    setCreating(true);
    setCreateError("");
    let created: UserRow | undefined;
    let createdId: string | undefined;
    try {
      const res = await req.userCreate({
        email,
        name: String(fields.get("name") ?? ""),
        phone_number: String(fields.get("phone_number") ?? ""),
        app_roles: initialRoles,
      });
      created = res?.data?.[0];
      setNotice({
        severity: "success",
        text: "User creation accepted. Invitation requested.",
      });
    } catch (e) {
      const detail = message(e);
      const partial = /^HTTP 502: User (\S+) was created, but invitation/i.exec(
        detail,
      );
      if (!partial) {
        setCreateError(detail);
        return;
      }
      createdId = partial[1];
      setCreateWarning(`${email} — ${detail.replace(/^HTTP 502: /, "")}`);
    } finally {
      setCreating(false);
    }
    setCreateOpen(false);

    // A 202 can arrive before the projection exists. Retry reads only.
    for (const delay of [0, 1000, 2500]) {
      if (created?.id) break;
      if (delay) await new Promise((resolve) => setTimeout(resolve, delay));
      try {
        created = createdId
          ? await req.userGet(createdId)
          : (await req.userList()).find(
              (row) =>
                row.email?.toLowerCase() === email &&
                !users.some((old) => old.id === row.id),
            );
      } catch {
        // The new projection may still be unavailable.
      }
    }
    const row = created;
    if (row?.id) {
      setUsers((prev) =>
        prev.some((item) => item.id === row.id) ? prev : [row, ...prev],
      );
    } else {
      setCreateWarning((prev) =>
        [prev, `Refresh the page shortly to see ${email}. Do not submit again.`]
          .filter(Boolean)
          .join(" "),
      );
    }
  }

  function copyButton(label: string, value: string) {
    return (
      <Tooltip title={`Copy ${label}`}>
        <IconButton
          size="small"
          aria-label={`Copy ${label} ${value}`}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(value);
              setNotice({ severity: "success", text: `Copied ${label}` });
            } catch {
              setNotice({
                severity: "error",
                text: `Couldn't copy ${label}. Select and copy the text manually.`,
              });
            }
          }}
        >
          <SvgIcon fontSize="small">
            <path d="M16 1H4a2 2 0 0 0-2 2v14h2V3h12V1zm3 4H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm0 16H8V7h11v14z" />
          </SvgIcon>
        </IconButton>
      </Tooltip>
    );
  }

  const original = target?.app_roles ?? [];
  const rolesChanged = options.some(({ app, roles }) =>
    roles.some(
      (role) => hasRole(original, app, role) !== hasRole(draft, app, role),
    ),
  );
  const nameChanged = !!target && editName.trim() !== userName(target).trim();
  const phoneChanged =
    !!target && editPhone.trim() !== (target.phone_number ?? "").trim();
  const changed = rolesChanged || nameChanged || phoneChanged;
  const wasSuper = hasRole(original, "global", "super");
  const willBeSuper = hasRole(draft, "global", "super");
  const retained = draft.flatMap(({ app, roles }) =>
    roles
      .filter(
        (role) => !options.some((o) => o.app === app && o.roles.includes(role)),
      )
      .map((role) => `${app}:${role}`),
  );

  async function saveUser() {
    if (
      !target?.id ||
      !changed ||
      saving ||
      !auth.getRoles()?.includes("global:super")
    )
      return;
    const id = target.id;
    setSaving(true);
    setSaveError("");
    try {
      const changes = {
        ...(nameChanged && { name: editName.trim() }),
        ...(phoneChanged && { phone_number: editPhone.trim() }),
      };
      await req.updateRolesandDemographics(id, draft, changes);
      setUsers((rows) =>
        rows.map((row) =>
          row.id === id
            ? {
                ...row,
                ...changes,
                ...(nameChanged && { display_name: editName.trim() }),
                ...(phoneChanged && { phone_number_verified: false }),
                app_roles: draft,
              }
            : row,
        ),
      );
      setTarget(null);
      setNotice({ severity: "success", text: "User update accepted" });
    } catch (e) {
      setSaveError(message(e));
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (
      !deleteTarget?.id ||
      deleting ||
      !auth.getRoles()?.includes("global:super")
    )
      return;

    const id = deleteTarget.id;
    setDeleting(true);
    setDeleteError("");
    try {
      await req.userDelete(id);
      setUsers((rows) => rows.filter((row) => row.id !== id));
      setDeleteTarget(null);
      setNotice({ severity: "success", text: "User deletion requested" });
    } catch (e) {
      setDeleteError(message(e));
    } finally {
      setDeleting(false);
    }
  }

  const userColumns: UserColumn[] = [
    {
      key: "id",
      label: "ID",
      render: (_, user) =>
        user.id ? (
          <Stack direction="row" sx={{ alignItems: "center", gap: 0.5 }}>
            {copyButton("ID", user.id)}
            <span>{user.id}</span>
          </Stack>
        ) : (
          "—"
        ),
    },
    {
      key: "name",
      label: "Name",
      render: (_, user) => user.name || "—",
    },
    {
      key: "email",
      label: "Email",
      render: (_, user) =>
        user.email ? (
          <Stack direction="row" sx={{ alignItems: "center", gap: 0.5 }}>
            {copyButton("email", user.email)}
            {user.email_verified != null && (
              <Chip
                size="small"
                variant="outlined"
                color={user.email_verified ? "success" : "warning"}
                label={user.email_verified ? "Verified" : "Unverified"}
                sx={{ marginRight: spacing.xxxs }}
              />
            )}
            <span>{user.email}</span>
          </Stack>
        ) : (
          "—"
        ),
    },
    {
      key: "phone_number",
      label: "Phone",
      render: (_, user) => user.phone_number || "—",
    },

    { key: "last_login_time", label: "Last login", render: formatTimestamp },
    { key: "account_creation", label: "Created", render: formatTimestamp },
    {
      key: "app_roles",
      label: "App roles",
      render: (_, user) => {
        const labels = (user.app_roles ?? []).flatMap(({ app, roles }) =>
          roles.map((role) => `${app}.${role}`),
        );
        return (
          <Stack
            direction="row"
            sx={{ alignItems: "center", flexWrap: "wrap", gap: 0.5 }}
          >
            {labels.length
              ? labels.map((label) => (
                  <Chip
                    key={label}
                    label={label}
                    size="small"
                    variant="outlined"
                    color={"success"}
                  />
                ))
              : "—"}
          </Stack>
        );
      },
    },
  ];

  if (isSuper) {
    userColumns.push({
      key: "actions",
      label: "Actions",
      render: (_, user) =>
        user.id ? (
          <Stack direction="row" spacing={0.5}>
            <Tooltip title="Edit user">
              <IconButton
                size="small"
                color="primary"
                aria-label={`Edit user ${user.email || user.id}`}
                onClick={() => {
                  setTarget(user);
                  setEditName(userName(user));
                  setEditPhone(user.phone_number ?? "");
                  setDraft(user.app_roles ?? []);
                  setSaveError("");
                }}
              >
                <Edit fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Delete user">
              <IconButton
                color="error"
                size="small"
                aria-label={`Delete ${user.email || user.id}`}
                onClick={() => {
                  setDeleteError("");
                  setDeleteTarget(user);
                }}
              >
                <DeleteForeverOutlined fontSize="small" />
              </IconButton>
            </Tooltip>
          </Stack>
        ) : null,
    });
  }

  return (
    <Page title="My Users" error={error}>
      {loading ? (
        <Loading />
      ) : (
        <>
          {isSuper && (
            <Box sx={{ mb: 2, justifyContent: "flex-end", display: "flex" }}>
              <Button
                variant="contained"
                onClick={() => {
                  setCreateError("");
                  setInitialRoles([]);
                  setCreateOpen(true);
                }}
              >
                Create User
              </Button>
            </Box>
          )}
          {createWarning && (
            <Alert
              severity="warning"
              sx={{ mb: 2 }}
              onClose={() => setCreateWarning("")}
            >
              {createWarning}
            </Alert>
          )}
          <CardBasic
            title="Members"
            rightTitle={
              <Chip
                color="success"
                label={`${users.length} found`}
                sx={{
                  minWidth: 200,
                  fontWeight: 600,
                  marginBottom: spacing.xxxs,
                }}
              />
            }
          >
            <DataTable
              rows={users}
              columns={userColumns}
              stickyHeader
              maxHeight="70vh"
            />
          </CardBasic>
        </>
      )}

      {isSuper && deleteTarget && (
        <Modal
          open
          title="Permanently delete this user?"
          descriptionId="delete-user-description"
          confirmLabel="Delete user"
          destructive
          busy={deleting}
          error={deleteError}
          onClose={() => setDeleteTarget(null)}
          onConfirm={() => void confirmDelete()}
        >
          <div>
            {deleteTarget.email && <Text>{deleteTarget.email}</Text>}
            <Text variant="body2" color="text.secondary">
              User ID · {deleteTarget.id}
            </Text>
          </div>
          <Alert id="delete-user-description" severity="warning">
            This removes the member and disables and deletes any linked Cognito
            account. This cannot be undone.
          </Alert>
        </Modal>
      )}

      {isSuper && target && (
        <Modal
          open
          title="Edit user"
          confirmLabel="Save changes"
          busyLabel="Saving…"
          busy={saving}
          confirmDisabled={!changed}
          error={saveError}
          onClose={() => setTarget(null)}
          onSubmit={() => void saveUser()}
        >
          <Text variant="body2" color="text.secondary">
            User ID · {target.id}
          </Text>
          <TextField
            label="Email"
            value={target.email ?? ""}
            slotProps={{ input: { readOnly: true } }}
            helperText="Email cannot be changed."
            disabled
          />
          <TextField
            autoFocus
            label="Name (optional)"
            value={editName}
            disabled={saving}
            onChange={(event) => {
              setEditName(event.target.value);
              setSaveError("");
            }}
          />
          <TextField
            label="Phone number (optional)"
            type="tel"
            value={editPhone}
            disabled={saving}
            helperText={
              phoneChanged
                ? "Changing the number clears its verification."
                : undefined
            }
            onChange={(event) => {
              setEditPhone(event.target.value);
              setSaveError("");
            }}
          />
          <Text variant="subtitle1">App roles</Text>
          {options.map(({ app, title, roles }) => (
            <Stack key={app} role="group" aria-label={title}>
              <Text variant="subtitle2" color="primary">
                {title}
              </Text>
              {roles.map((role) => (
                <FormControlLabel
                  key={role}
                  label={`${app}:${role}`}
                  control={
                    <Checkbox
                      size="small"
                      disabled={saving}
                      checked={hasRole(draft, app, role)}
                      onChange={() => {
                        setDraft((prev) => toggleRole(prev, app, role));
                        setSaveError("");
                      }}
                    />
                  }
                />
              ))}
            </Stack>
          ))}
          {retained.length > 0 && (
            <Text variant="body2">
              Other roles will stay unchanged ({retained.join(", ")}).
            </Text>
          )}
          {wasSuper !== willBeSuper && (
            <Alert severity="warning">
              {willBeSuper
                ? "This member will have access to all apps and can change anyone’s roles."
                : "This member will lose role management access. Make sure another super admin remains."}
            </Alert>
          )}
          {rolesChanged && !draft.some((entry) => entry.roles.length > 0) && (
            <Alert severity="warning">
              Saving will remove all roles from this member.
            </Alert>
          )}
        </Modal>
      )}

      {isSuper && createOpen && (
        <Modal
          open
          title="Create user"
          confirmLabel="Create and invite"
          busyLabel="Creating…"
          busy={creating}
          error={createError}
          onClose={() => setCreateOpen(false)}
          onSubmit={(form) => void submitCreate(form)}
        >
          <Text variant="body2">
            Cognito will email a temporary password to this address.
          </Text>
          <TextField
            required
            autoFocus
            name="email"
            label="Email"
            type="email"
            disabled={creating}
          />
          <TextField name="name" label="Name (optional)" disabled={creating} />
          <TextField
            name="phone_number"
            label="Phone number (optional)"
            type="tel"
            placeholder="+16045550123"
            disabled={creating}
          />
          <Text variant="subtitle1">Initial roles (optional)</Text>
          {options.map(({ app, title, roles }) => (
            <Stack key={app} role="group" aria-label={title}>
              <Text variant="subtitle2" color="primary">
                {title}
              </Text>
              {roles.map((role) => (
                <FormControlLabel
                  key={role}
                  label={`${app}:${role}`}
                  control={
                    <Checkbox
                      size="small"
                      disabled={creating}
                      checked={hasRole(initialRoles, app, role)}
                      onChange={() => {
                        setInitialRoles((prev) => toggleRole(prev, app, role));
                        setCreateError("");
                      }}
                    />
                  }
                />
              ))}
            </Stack>
          ))}
          {hasRole(initialRoles, "global", "super") && (
            <Alert severity="warning">
              This grants super admin access across all apps.
            </Alert>
          )}
        </Modal>
      )}

      <Snackbar
        open={!!notice}
        key={notice?.text}
        autoHideDuration={3000}
        onClose={() => setNotice(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity={notice?.severity} variant="filled">
          {notice?.text}
        </Alert>
      </Snackbar>
    </Page>
  );
}
