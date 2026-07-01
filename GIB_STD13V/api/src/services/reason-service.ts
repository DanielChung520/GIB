/**
 * ReasonService — 原因代碼管理
 *
 * 對應: 10001SGIB_RSN.fmb / BND_REASON table
 * 對照: ReasonPage.tsx（前端頁面）
 */

import type { SchemaProvider } from "../types/schema";

export interface Reason {
  code: string;
  reasonDesc: string;
  userDesc: string;
  tranGroup: string;
  mappingValue: string;
  rlsTerm: number | null;
  rlsTermType: string;
  voidFlag: string;
  displayAmtFlag: string;
  outFlag: string;
}

export class ReasonService {
  constructor(private schema: SchemaProvider) {}

  async getTableSchema() {
    return this.schema.getTable("BND_REASON");
  }

  async list(): Promise<Reason[]> {
    const table = await this.schema.getTable("BND_REASON");
    if (!table) return [];

    // 上線模式:
    // SELECT CODE, REASON_DESC, USER_DESC, TRAN_GROUP, MAPPING_VALUE,
    //        RLS_TERM, RLS_TERM_TYPE, VOID_FLAG, DISPLAY_AMT_FLAG, OUT_FLAG
    // FROM BND_REASON ORDER BY CODE

    return [];
  }

  async getByCode(code: string): Promise<Reason | null> {
    const table = await this.schema.getTable("BND_REASON");
    if (!table) return null;
    // SELECT ... FROM BND_REASON WHERE CODE = :code
    return null;
  }

  async create(data: Reason): Promise<void> {
    const table = await this.schema.getTable("BND_REASON");
    if (!table) throw new Error("BND_REASON not found");
    // INSERT INTO BND_REASON (...) VALUES (...)
  }

  async update(code: string, data: Partial<Reason>): Promise<void> {
    const table = await this.schema.getTable("BND_REASON");
    if (!table) throw new Error("BND_REASON not found");
    // UPDATE BND_REASON SET ... WHERE CODE = :code
  }

  async delete(code: string): Promise<void> {
    const table = await this.schema.getTable("BND_REASON");
    if (!table) throw new Error("BND_REASON not found");
    // DELETE FROM BND_REASON WHERE CODE = :code
  }
}
