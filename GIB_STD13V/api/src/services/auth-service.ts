/**
 * AuthService
 * 對應 Oracle Forms: LOGIN_FORM (Stdlib70) + SC_PWD (package)
 *
 * 上線模式：直接查 PostgreSQL SC_USERS table
 */

import type { PgSchemaProvider } from "../providers/pg-schema.js";

export interface LoginRequest {
  userId: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: {
    userId: string;
    userName: string;
    role: string;
  };
}

export interface ChangePasswordRequest {
  userId: string;
  oldPassword: string;
  newPassword: string;
}

export class AuthService {
  constructor(private schema: PgSchemaProvider) {}

  async login(req: LoginRequest): Promise<LoginResponse> {
    const rows = await this.schema.query(
      `SELECT "USERID", "USERNAME", "ROLE" FROM "SC_USERS" WHERE "USERID" = $1 AND "PASSWORD" = $2`,
      [req.userId, req.password]
    );

    if (rows.length === 0) {
      throw new Error("帳號或密碼錯誤");
    }

    const user = rows[0] as { USERID: string; USERNAME: string; ROLE: string };
    return {
      token: `gib-token-${user.USERID}-${Date.now()}`,
      user: {
        userId: user.USERID,
        userName: user.USERNAME,
        role: user.ROLE,
      },
    };
  }

  async changePassword(req: ChangePasswordRequest): Promise<void> {
    const result = await this.schema.query(
      `UPDATE "SC_USERS" SET "PASSWORD" = $1 WHERE "USERID" = $2 AND "PASSWORD" = $3 RETURNING "USERID"`,
      [req.newPassword, req.userId, req.oldPassword]
    );

    if (result.length === 0) {
      throw new Error("舊密碼不正確");
    }
  }

  async verifyToken(token: string): Promise<boolean> {
    return token.startsWith("gib-token-");
  }
}
