import type { AuthSession } from "../../plugin/obSync/src/auth/auth.types.ts";

import { AuthService } from "./AuthService.ts";

const usersLogins = [
  {
    email: "thiago@gmail.com",
    password: "wL0ug3Kl9-bYol-4",
  },
  {
    email: "brunoestudos6@gmail.com",
    password: "eeVmf3jwKbixGo4E",
  },
];

const auth = new AuthService();
const users: AuthSession[] = [];
const numberOfUsers = usersLogins.length;
async function loginUsers() {
  for (let a = 0; a < numberOfUsers; a++) {
    const someSession = await auth.login(usersLogins[a].email, usersLogins[a].password);

    if (!someSession) return;
    else if (typeof someSession !== "boolean") users.push(someSession);
    console.log(someSession);
  }
}

loginUsers();
//bruno object
