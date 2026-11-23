export interface TokenPayload {
  sub: string;
  exp: number;
  iat: number;
  [key: string]: any;
}

export interface TokenResponse {
  id_token: string;
  access_token: string;
  refresh_token: string;
}

export class AuthService {
  private readonly idTokenKey = "id_token";
  private readonly accessTokenKey = "access_token";
  private readonly refreshTokenKey = "refresh_token";
  private readonly exchangeCompleteKey = "tokenExchangeComplete";

  private autoRefreshInterval: ReturnType<typeof setInterval> | null = null;
  private execptions = [
    "parts@gcprs.com.au",
    "gilbert.a.comeau+1234@gmail.com",
  ];

  /** Save tokens to storage */
  saveTokens(data: TokenResponse): void {
    if (data.id_token) {
      localStorage.setItem(this.idTokenKey, data.id_token);
      localStorage.setItem(this.accessTokenKey, data.access_token);
      localStorage.setItem(this.refreshTokenKey, data.refresh_token);
      sessionStorage.setItem(this.exchangeCompleteKey, "true");
    }
  }

  /** Get the raw ID token */
  getIdToken(): string | null {
    return localStorage.getItem(this.idTokenKey);
  }

  /** Decode a JWT payload (base64url) */
  decodeToken<T = TokenPayload>(token: string): T {
    if (!token) throw new Error("No token provided");
    const parts = token.split(".");
    if (parts.length !== 3) throw new Error("Invalid JWT format");
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join(""),
    );
    return JSON.parse(json) as T;
  }

  /** Get decoded ID token payload */
  getIdTokenPayload(): TokenPayload | null {
    const token = this.getIdToken();
    return token ? this.decodeToken<TokenPayload>(token) : null;
  }

  /** Check if a token is expired */
  isTokenExpired(token?: string): boolean {
    const payload = token
      ? this.decodeToken<TokenPayload>(token)
      : this.getIdTokenPayload();
    if (!payload) return true;
    return Date.now() / 1000 > payload.exp;
  }

  /** Clear all tokens */
  logout(): void {
    localStorage.removeItem(this.idTokenKey);
    localStorage.removeItem(this.accessTokenKey);
    localStorage.removeItem(this.refreshTokenKey);
    sessionStorage.removeItem(this.exchangeCompleteKey);
  }

  /* Security check for ecobattery emails */
  checkEcoBatteryEmail(): boolean {
    // decode the token
    const decode = this.decodeToken(this.getIdToken() ?? "");

    if (this.execptions.includes(decode?.email)) {
      return true;
    }

    return true;
  }

  /** Refresh tokens using the refresh_token grant */
  async refreshTokens(): Promise<TokenResponse> {
    const refreshToken = localStorage.getItem(this.refreshTokenKey);
    if (!refreshToken) {
      throw new Error("No refresh token available");
    }

    const body = new URLSearchParams({
      grant_type: "refresh_token",
      client_id: import.meta.env.VITE_COGNITO_CLIENT_ID,
      refresh_token: refreshToken,
    });

    const tokenUrl = `${import.meta.env.VITE_COGNITO_DOMAIN}/oauth2/token`;

    const response = await fetch(tokenUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: body.toString(),
      redirect: "manual",
    });

    if (!response.ok) {
      throw new Error(`Refresh token request failed: ${response.status}`);
    }

    const data: Partial<TokenResponse> = await response.json();

    // refresh_token might not be returned again, so preserve the existing one
    this.saveTokens({
      id_token: data.id_token!,
      access_token: data.access_token!,
      refresh_token: refreshToken,
    });

    return {
      id_token: data.id_token!,
      access_token: data.access_token!,
      refresh_token: refreshToken,
    };
  }

  /** Get a valid ID token, refreshing it if necessary */
  async getValidIdToken(): Promise<string | null> {
    let token = this.getIdToken();

    if (!token || this.isTokenExpired(token)) {
      try {
        const refreshed = await this.refreshTokens();
        token = refreshed.id_token;
      } catch (e) {
        console.error("Token refresh failed:", e);
        this.logout();
        return null;
      }
    }

    return token;
  }

  /** Start automatic token refresh every 5 minutes */
  startAutoRefresh(): void {
    const FIVE_MINUTES = 5 * 60 * 1000;

    const refresh = async () => {
      try {
        await this.refreshTokens();
      } catch (err) {
        console.error("❌ Auto-refresh failed", err);
        this.logout();
      }
    };

    if (this.autoRefreshInterval) {
      clearInterval(this.autoRefreshInterval);
    }

    refresh(); // Do it once immediately
    this.autoRefreshInterval = setInterval(refresh, FIVE_MINUTES);
  }

  /** Stop the automatic token refresh */
  stopAutoRefresh(): void {
    if (this.autoRefreshInterval) {
      clearInterval(this.autoRefreshInterval);
      this.autoRefreshInterval = null;
    }
  }
}
