import type {
  AuthenticatedUser,
  AuthSession,
  WebSocketChannel,
  WebSocketTicket,
} from "../../plugin/obSync/src/auth/auth.types.ts";

const PORT = 3000;
/** Session lifecycle: tokens in secret storage, refreshed by a timer or on a 401. */
export class AuthService {
  #user!: AuthenticatedUser;
  #Token!: string;
  public readonly clientId = crypto.randomUUID();

  public get user(): AuthenticatedUser {
    return this.#user;
  }
  public isAdmin(): boolean {
    return this.user?.role === "admin";
  }
  public isReadOnlyUser(): boolean {
    return this.user?.role === "user";
  }
  public headers(): Record<string, string> {
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${this.#Token}`,
      "X-ObSync-Client": this.clientId,
    };
  }

  public AuthHeaders(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.#Token}`,
      "X-ObSync-Client": this.clientId,
    };
  }
  public GeneHeader(savedGene: string): Record<string, string> {
    return {
      "X-ObSync-Gene": savedGene,
    };
  }

  public async createWebSocketTicket(channel: WebSocketChannel): Promise<string | null> {
    let response = await this.requestWebSocketTicket(channel);

    if (response.status !== 200) return null;

    const payload = response.json as Partial<WebSocketTicket>;
    return typeof payload.ticket === "string" && payload.ticket ? payload.ticket : null;
  }

  /** Picks up profile changes made elsewhere, e.g. an admin changing this user's role. */
  async login(email: string, password: string): Promise<boolean | AuthSession> {
    try {
      const response = await fetch(`http://127.0.0.1:${PORT}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      response.status;

      if (response.status !== 200) return false;

      const session = (await response.json()) as AuthSession;
      this.#Token = session.token;
      if (!this.#isValidSession(session)) return false;
      return session as AuthSession;
    } catch (error) {
      console.error(error);
      return false;
    }
  }

  public requestCurrentUser() {
    return fetch(`$127.0.0.1:${PORT}/api/auth/me`, { headers: this.headers() });
  }

  public requestWebSocketTicket(channel: WebSocketChannel) {
    return fetch(`$127.0.0.1:${PORT}/api/auth/ws-ticket`, {
      method: "POST",
      headers: this.headers(),
      body: JSON.stringify({ channel }),
    });
  }

  #isValidSession(session: Partial<AuthSession>): session is AuthSession {
    return (
      typeof session.token === "string" &&
      Boolean(session.token) &&
      typeof session.refreshToken === "string" &&
      Boolean(session.refreshToken) &&
      typeof session.expiresIn === "number" &&
      session.expiresIn > 0 &&
      Boolean(session.user)
    );
  }
}
