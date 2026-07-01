/**
 * PermissionService
 * 對應 Oracle Forms: SET_BLOCK_PRIV, SET_FUNC_PRIV (Stdlib70)
 *
 * 控制使用者對各表單/Block 的新增、修改、刪除、查詢權限
 */

import type { PgSchemaProvider } from "../providers/pg-schema.js";

export interface BlockPrivilege {
  blockName: string;
  canInsert: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  canQuery: boolean;
}

export interface FunctionPrivilege {
  funcId: string;
  funcName: string;
  canAccess: boolean;
}

export class PermissionService {
  constructor(private schema: PgSchemaProvider) {}

  async getUserBlockPrivileges(userId: string): Promise<BlockPrivilege[]> {
    const rows = await this.schema.query(
      `
      SELECT f."FUN_NAME" AS block_name, uf."PRIV_I", uf."PRIV_U", uf."PRIV_D", uf."PRIV_Q"
      FROM "SC_FUNS" f
      JOIN "SC_USER_FUNS" uf ON f."FUNID" = uf."FUNID"
      WHERE uf."USERID" = $1
      `,
      [userId]
    );

    return rows.map((r: any) => ({
      blockName: r.block_name,
      canInsert: r.PRIV_I === "Y",
      canUpdate: r.PRIV_U === "Y",
      canDelete: r.PRIV_D === "Y",
      canQuery:  r.PRIV_Q === "Y",
    }));
  }

  async getUserFunctionPrivileges(userId: string): Promise<FunctionPrivilege[]> {
    const rows = await this.schema.query(
      `
      SELECT f."FUNID"::text AS func_id, f."DESCRIPTION" AS func_name
      FROM "SC_FUNS" f
      JOIN "SC_USER_FUNS" uf ON f."FUNID" = uf."FUNID"
      WHERE uf."USERID" = $1 AND uf."PRIV_Q" = 'Y'
      `,
      [userId]
    );

    return rows.map((r: any) => ({
      funcId: r.func_id,
      funcName: r.func_name,
      canAccess: true,
    }));
  }

  async checkBlockAccess(
    userId: string,
    blockName: string,
    operation: "insert" | "update" | "delete" | "query"
  ): Promise<boolean> {
    const rows = await this.schema.query(
      `
      SELECT uf."PRIV_I", uf."PRIV_U", uf."PRIV_D", uf."PRIV_Q"
      FROM "SC_FUNS" f
      JOIN "SC_USER_FUNS" uf ON f."FUNID" = uf."FUNID"
      WHERE uf."USERID" = $1 AND f."FUN_NAME" = $2
      `,
      [userId, blockName]
    );

    if (rows.length === 0) return true; // 預設允許

    const r = rows[0] as any;
    const map = { insert: r.PRIV_I === "Y", update: r.PRIV_U === "Y", delete: r.PRIV_D === "Y", query: r.PRIV_Q === "Y" };
    return map[operation];
  }
}
