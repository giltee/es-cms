export type UserAppRoles = {
  app: string;
  roles: string[];
};

export type User = {
  id: string;
  external_id: string;
  external_idp: string;

  name?: string | null;
  phone_number?: string | null;
  email?: string | null;
  email_verified?: boolean | null;
  app_roles?: UserAppRoles[] | null;
  account_creation?: string | null;
  last_login_time?: string | null;
};

export type UserOutput = {
  data: User[];
  msg: string;
};

export type CMSCreateUserRequest = {
  email: string;
  name?: string;
  phone_number?: string;
  phone_number_verified?: "false";
  app_roles?: UserAppRoles[];
};

export type TokenKey = "access_token" | "id_token";
export type QueryParams = Record<
  string,
  string | number | boolean | null | undefined
>;

export type File = {
  id: string;
  name: string;
  url: string;
  created_at: string;
  updated_at?: string | null;
  tags?: string | null;
};

export type FileOutput = {
  data: File[];
  msg: string;
};
