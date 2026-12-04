import { AuthService } from './AuthService.ts';
const email = 'thiago@gmail.com';
const password = 'U5CK5m8qaaXAqWyY';
const auth = new AuthService();
await auth.login(email, password);
