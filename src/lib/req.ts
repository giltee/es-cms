import { AuthService } from "./auth";
import type {
  CMSCreateUserRequest,
  FileOutput,
  QueryParams,
  TokenKey,
  UserAppRoles,
  UserOutput,
} from "./req.d";

export class RequestService {
  private readonly auth = new AuthService();
  private readonly baseUrl = import.meta.env.VITE_API_URL.replace(/\/+$/, "");
  private readonly routes = {
    file: {
      create: "file/create",
      get: "file/get",
      delete: "file/delete",
      list: "file/list",
      updateMetaData: "file/update-meta-data",
    },
    user: {
      create: "user/create",
      get: "user/get",
      delete: "user/delete",
      list: "user/list",
      updateAppRoles: "user/update-app-roles",
    },
  };

  get<T>(path: string, tokenKey?: TokenKey): Promise<T>;
  get<T>(path: string, params: QueryParams, tokenKey?: TokenKey): Promise<T>;
  get<T>(
    path: string,
    params: QueryParams | TokenKey = {},
    tokenKey: TokenKey = "access_token",
  ): Promise<T> {
    if (typeof params === "string") {
      return this.request<T>("GET", path, params);
    }
    return this.request<T>("GET", path, tokenKey, undefined, params);
  }

  post<T>(path: string, body: unknown, tokenKey: TokenKey = "access_token") {
    return this.request<T>("POST", path, tokenKey, body);
  }

  private async request<T>(
    method: "GET" | "POST",
    path: string,
    tokenKey: TokenKey,
    body?: unknown,
    params: QueryParams = {},
  ): Promise<T> {
    const token =
      tokenKey === "id_token"
        ? this.auth.getIdToken()
        : localStorage.getItem(tokenKey);
    if (!token) throw new Error(`Missing ${tokenKey}`);

    const url = new URL(`${this.baseUrl}/${path.replace(/^\/+/, "")}`);
    for (const [key, value] of Object.entries(params)) {
      if (value != null) url.searchParams.set(key, String(value));
    }

    const headers = new Headers({
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    });
    let requestBody: BodyInit | undefined;

    if (body instanceof FormData) {
      requestBody = body;
    } else if (body !== undefined) {
      headers.set("Content-Type", "application/json");
      requestBody = JSON.stringify(body);
    }

    const response = await fetch(url, {
      method,
      headers,
      body: requestBody,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => null);
      const detail = error?.detail ?? error?.msg ?? response.statusText;
      const message =
        typeof detail === "string" ? detail : JSON.stringify(detail);
      throw new Error(`HTTP ${response.status}: ${message}`);
    }

    if (response.status === 204) return undefined as T;
    return response.json();
  }

  /* Files */

  fileCreate(file: File): Promise<FileOutput> {
    const form = new FormData();
    form.append("metadata", JSON.stringify({ name: file.name }));
    form.append("file", file);

    return this.post<FileOutput>(this.routes.file.create, form, "id_token");
  }

  async fileDelete(id: string): Promise<void> {
    await this.post<void>(this.routes.file.delete, { id }, "id_token");
  }

  async fileGet(id: string, tokenKey: TokenKey = "id_token") {
    const res = await this.get<FileOutput>(
      this.routes.file.get,
      { id },
      tokenKey,
    );
    const file = res.data[0];
    if (!file) throw new Error("File not found");
    return file;
  }

  async fileList() {
    const res = await this.get<FileOutput>(this.routes.file.list, "id_token");
    return res.data;
  }

  fileUpdateMetaData(
    id: string,
    changes: { name: string; tags?: string } | { name?: string; tags: string },
  ): Promise<FileOutput> {
    return this.post<FileOutput>(
      this.routes.file.updateMetaData,
      { id, ...changes },
      "id_token",
    );
  }

  /* Users */

  userCreate(body: CMSCreateUserRequest): Promise<UserOutput> {
    return this.post<UserOutput>(
      this.routes.user.create,
      {
        email: body.email.trim().toLowerCase(),
        name: body.name?.trim() || undefined,
        phone_number: body.phone_number?.trim() || undefined,
        phone_number_verified: "false",
        app_roles: body.app_roles ?? [],
      },
      "id_token",
    );
  }

  async userGet(id: string, tokenKey: TokenKey = "id_token") {
    const res = await this.get<UserOutput>(
      this.routes.user.get,
      { id },
      tokenKey,
    );
    const user = res.data[0];
    if (!user) throw new Error("User not found");
    return user;
  }

  async userDelete(id: string): Promise<void> {
    await this.post<void>(this.routes.user.delete, { id }, "id_token");
  }

  async userList() {
    const res = await this.get<UserOutput>(this.routes.user.list, "id_token");
    return res.data;
  }

  async updateRolesandDemographics(
    id: string,
    roles: UserAppRoles[],
    changes: { name?: string; phone_number?: string } = {},
  ): Promise<void> {
    await this.post(
      this.routes.user.updateAppRoles,
      {
        id,
        app_roles: roles,
        name: changes.name?.trim(),
        phone_number: changes.phone_number?.trim(),
        phone_number_verified:
          changes.phone_number === undefined ? undefined : "false",
      },
      "id_token",
    );
  }
}

export const req = new RequestService();
