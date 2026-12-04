import type {
	AuthenticatedUser,
	AuthSession,
	WebSocketChannel,
	WebSocketTicket,
} from '../src/auth/auth.types.ts';

/** Session lifecycle: tokens in secret storage, refreshed by a timer or on a 401. */
export class AuthService {
	#user!: AuthenticatedUser;
	#Token!: string;
	public readonly clientId = crypto.randomUUID();

	public get user(): AuthenticatedUser {
		return this.#user;
	}

	public isAdmin(): boolean {
		return this.user?.role === 'admin';
	}

	public isReadOnlyUser(): boolean {
		return this.user?.role === 'user';
	}

	public headers(): Record<string, string> {
		return {
			'Content-Type': 'application/json',
			Authorization: `Bearer ${this.#Token}`,
			'X-ObSync-Client': this.clientId,
		};
	}

	public AuthHeaders(): Record<string, string> {
		return {
			Authorization: `Bearer ${this.#Token}`,
			'X-ObSync-Client': this.clientId,
		};
	}
	public GeneHeader(savedGene: string): Record<string, string> {
		return {
			'X-ObSync-Gene': savedGene,
		};
	}

	public async createWebSocketTicket(
		channel: WebSocketChannel,
	): Promise<string | null> {
		let response = await this.requestWebSocketTicket(channel);

		if (response.status !== 200) return null;

		const payload = response.json as Partial<WebSocketTicket>;
		return typeof payload.ticket === 'string' && payload.ticket
			? payload.ticket
			: null;
	}

	/** Picks up profile changes made elsewhere, e.g. an admin changing this user's role. */

	async login(email: string, password: string): Promise<boolean> {
		try {
			const response = await requestUrl({
				url: `$127.0.0.1/api/auth/login`,
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ email, password }),
				throw: false,
			});

			if (response.status !== 200) return false;
			const session = response.json as AuthSession;
			this.#Token = session.token;
			console.log(JSON.stringify(session));
			if (!this.#isValidSession(session)) return false;
			return true;
		} catch (error) {
			console.error(error);
			return false;
		}
	}

	public requestCurrentUser() {
		return requestUrl({
			url: `$127.0.0.1/api/auth/me`,
			headers: this.headers(),
			throw: false,
		});
	}

	public requestWebSocketTicket(channel: WebSocketChannel) {
		return fetch(`$127.0.0.1/api/auth/ws-ticket`, {});
		return requestUrl({
			url: `$127.0.0.1/api/auth/ws-ticket`,
			method: 'POST',
			headers: this.headers(),
			body: JSON.stringify({ channel }),
			throw: false,
		});
	}

	#isValidSession(session: Partial<AuthSession>): session is AuthSession {
		return (
			typeof session.token === 'string' &&
			Boolean(session.token) &&
			typeof session.refreshToken === 'string' &&
			Boolean(session.refreshToken) &&
			typeof session.expiresIn === 'number' &&
			session.expiresIn > 0 &&
			Boolean(session.user)
		);
	}
}
