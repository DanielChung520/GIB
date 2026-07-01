-- ============================================
-- init-multidb.sql — 共享 PostgreSQL 初始化
-- ============================================
-- 此脚本在 shared-postgres 容器第一次啟動時執行
-- 用途：預先創建常用的專案 database（可視需要擴充）

-- 建立 gibuser（若尚不存在）
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'gibuser') THEN
    CREATE USER gibuser WITH PASSWORD 'gibpass';
  END IF;
END
$$;

-- 預先創建專案 database（類似 Oracle SID 概念）
-- 每個專案一個獨立 database，完全隔離

CREATE DATABASE "gibsys_13v" WITH OWNER = gibuser ENCODING = 'UTF8';
CREATE DATABASE "gibsys_14v" WITH OWNER = gibuser ENCODING = 'UTF8';
CREATE DATABASE "gibsys_new" WITH OWNER = gibuser ENCODING = 'UTF8';

-- 備註：各專案實際的 CREATE TABLE 與 seed 資料，
--       由 docker-compose.app.yml 的 init-db 服務在首次部署時執行
