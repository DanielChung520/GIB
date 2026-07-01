#!/usr/bin/env python3
"""
fmb_struct_extractor.py
PoC: Batch extract structural information from Oracle Forms .fmb binary files
using 'strings' command, to prove feasibility of semi-automated React TS conversion.

Usage:
    python fmb_struct_extractor.py <fmb_directory> <output_dir>
"""

import os
import sys
import re
import json
import subprocess
from pathlib import Path
from collections import defaultdict


class FmbStructExtractor:
    """Extracts structural metadata from Oracle Forms .fmb binary files."""

    # Regex patterns for extracting structural elements
    PATTERNS = {
        # Block references from PL/SQL (e.g., :BND_DEPOSIT_APP.FIELD)
        'block_item_refs': re.compile(r':([A-Z][A-Z_0-9]*)\.([A-Z][A-Z_0-9$%]*)', re.IGNORECASE),

        # SQL statements
        'select_statements': re.compile(r'SELECT\s+.+?\s+FROM\s+([A-Z][A-Z_0-9_]*)', re.IGNORECASE | re.DOTALL),
        'insert_statements': re.compile(r'INSERT\s+INTO\s+([A-Z][A-Z_0-9_]*)', re.IGNORECASE),
        'update_statements': re.compile(r'UPDATE\s+([A-Z][A-Z_0-9_]*)', re.IGNORECASE),
        'delete_statements': re.compile(r'DELETE\s+FROM\s+([A-Z][A-Z_0-9_]*)', re.IGNORECASE),

        # Trigger names
        'triggers': re.compile(r'^(WHEN-|ON-|PRE-|POST-|KEY-)[A-Z_]+', re.MULTILINE | re.IGNORECASE),

        # Procedure/Function declarations inside PL/SQL
        'procedures': re.compile(r'PROCEDURE\s+([A-Z][A-Z_0-9]*)', re.IGNORECASE),
        'functions': re.compile(r'FUNCTION\s+([A-Z][A-Z_0-9]*)', re.IGNORECASE),

        # Table names (heuristic: all-caps words that look like table names)
        'table_names': re.compile(r'\b(BND_[A-Z_]+|GIB_[A-Z_]+|MAC_[A-Z_]+|RLS_[A-Z_]+|SC_[A-Z_]+|TXN_[A-Z_]+|MSG_[A-Z_]+|STD_[A-Z_]+)\b'),

        # Canvas/Window names from property settings
        'canvas_refs': re.compile(r"'([A-Z][A-Z_0-9]*)'", re.IGNORECASE),

        # LOV references
        'lov_refs': re.compile(r'LOV_NAME|LIST_VALUES|lov', re.IGNORECASE),

        # Block relation hints
        'block_relations': re.compile(r'GO_BLOCK\s*\(\s*[\'"]?(\w+)[\'"]?\s*\)', re.IGNORECASE),

        # Menu item references
        'menu_items': re.compile(r"SET_MENU_ITEM_PROPERTY\s*\(\s*[\'\"]([\w.]+)[\'\"]", re.IGNORECASE),

        # Parameter references
        'parameters': re.compile(r':PARAMETER\.([A-Z][A-Z_0-9$]*)', re.IGNORECASE),

        # Global variable references
        'globals': re.compile(r':GLOBAL\.([A-Z][A-Z_0-9]*)', re.IGNORECASE),
    }

    def __init__(self, fmb_directory: str, output_dir: str):
        self.fmb_directory = Path(fmb_directory)
        self.output_dir = Path(output_dir)
        self.output_dir.mkdir(parents=True, exist_ok=True)

    def extract_strings(self, fmb_path: Path) -> str:
        """Run 'strings' command on .fmb file."""
        try:
            result = subprocess.run(
                ['strings', str(fmb_path)],
                capture_output=True,
                text=True,
                timeout=30
            )
            return result.stdout
        except Exception as e:
            print(f"  Error running strings on {fmb_path}: {e}")
            return ""

    def analyze_content(self, content: str, fmb_name: str) -> dict:
        """Analyze strings content and extract structural metadata."""
        analysis = {
            'form_name': fmb_name,
            'blocks': set(),
            'items': defaultdict(set),  # block -> items
            'tables': set(),
            'sql_selects': [],
            'sql_inserts': [],
            'sql_updates': [],
            'sql_deletes': [],
            'triggers': set(),
            'procedures': set(),
            'functions': set(),
            'parameters': set(),
            'globals': set(),
            'block_relations': set(),
            'menu_items': set(),
            'canvas_names': set(),
            'lov_references': 0,
            'estimated_complexity': 'unknown',
        }

        # Extract block.item references
        for match in self.PATTERNS['block_item_refs'].finditer(content):
            block, item = match.groups()
            # Filter out SQL keywords and false positives
            if block.upper() not in ('SELECT', 'INSERT', 'UPDATE', 'DELETE', 'FROM', 'WHERE', 'AND', 'OR', 'NVL', 'TO_CHAR', 'DECODE', 'SYSDATE', 'USER', 'NULL'):
                analysis['blocks'].add(block.upper())
                analysis['items'][block.upper()].add(item.upper())

        # Extract table names
        for match in self.PATTERNS['table_names'].finditer(content):
            analysis['tables'].add(match.group(1).upper())

        # Extract SQL
        for match in self.PATTERNS['select_statements'].finditer(content):
            analysis['sql_selects'].append(self._clean_sql(match.group(0)))
        for match in self.PATTERNS['insert_statements'].finditer(content):
            analysis['sql_inserts'].append(self._clean_sql(match.group(0)))
        for match in self.PATTERNS['update_statements'].finditer(content):
            analysis['sql_updates'].append(self._clean_sql(match.group(0)))
        for match in self.PATTERNS['delete_statements'].finditer(content):
            analysis['sql_deletes'].append(self._clean_sql(match.group(0)))

        # Extract triggers
        for match in self.PATTERNS['triggers'].finditer(content):
            trigger = match.group(0).strip()
            if len(trigger) < 60:  # Filter out false positives
                analysis['triggers'].add(trigger)

        # Extract procedures/functions
        for match in self.PATTERNS['procedures'].finditer(content):
            analysis['procedures'].add(match.group(1).upper())
        for match in self.PATTERNS['functions'].finditer(content):
            analysis['functions'].add(match.group(1).upper())

        # Extract parameters and globals
        for match in self.PATTERNS['parameters'].finditer(content):
            analysis['parameters'].add(match.group(1).upper())
        for match in self.PATTERNS['globals'].finditer(content):
            analysis['globals'].add(match.group(1).upper())

        # Extract block relations (GO_BLOCK calls)
        for match in self.PATTERNS['block_relations'].finditer(content):
            analysis['block_relations'].add(match.group(1).upper())

        # Extract menu items
        for match in self.PATTERNS['menu_items'].finditer(content):
            analysis['menu_items'].add(match.group(1))

        # Count LOV references
        analysis['lov_references'] = len(self.PATTERNS['lov_refs'].findall(content))

        # Estimate complexity
        analysis['estimated_complexity'] = self._estimate_complexity(analysis)

        return analysis

    def _clean_sql(self, sql: str) -> str:
        """Clean up SQL statement for readability."""
        # Remove excessive whitespace and newlines
        sql = ' '.join(sql.split())
        # Truncate if too long
        if len(sql) > 300:
            sql = sql[:300] + '...'
        return sql

    def _estimate_complexity(self, analysis: dict) -> str:
        """Estimate form complexity based on extracted metadata."""
        score = 0
        score += len(analysis['blocks']) * 3
        score += sum(len(items) for items in analysis['items'].values()) * 1
        score += len(analysis['triggers']) * 2
        score += len(analysis['procedures']) * 3
        score += len(analysis['functions']) * 3
        score += len(analysis['sql_selects']) * 2
        score += len(analysis['block_relations']) * 2

        if score < 30:
            return 'simple'
        elif score < 80:
            return 'medium'
        elif score < 150:
            return 'complex'
        else:
            return 'very_complex'

    def process_all(self):
        """Process all .fmb files in the directory."""
        fmb_files = sorted(self.fmb_directory.rglob('*.fmb'))
        print(f"Found {len(fmb_files)} .fmb files")
        print("=" * 60)

        all_results = []
        complexity_counts = defaultdict(int)

        for i, fmb_path in enumerate(fmb_files, 1):
            rel_path = fmb_path.relative_to(self.fmb_directory)
            print(f"[{i}/{len(fmb_files)}] Processing: {rel_path}")

            content = self.extract_strings(fmb_path)
            if not content:
                continue

            analysis = self.analyze_content(content, fmb_path.stem)
            complexity_counts[analysis['estimated_complexity']] += 1

            # Convert sets to lists for JSON serialization
            result = self._serialize_for_json(analysis)
            all_results.append(result)

            # Save individual file analysis
            individual_file = self.output_dir / f"{fmb_path.stem}.json"
            with open(individual_file, 'w', encoding='utf-8') as f:
                json.dump(result, f, ensure_ascii=False, indent=2)

        # Save aggregate report
        aggregate = {
            'summary': {
                'total_forms': len(all_results),
                'complexity_distribution': dict(complexity_counts),
                'all_blocks': sorted(set(
                    block for r in all_results for block in r['blocks']
                )),
                'all_tables': sorted(set(
                    table for r in all_results for table in r['tables']
                )),
                'forms_by_module': self._group_by_module(all_results),
            },
            'forms': all_results,
        }

        aggregate_file = self.output_dir / '_aggregate_report.json'
        with open(aggregate_file, 'w', encoding='utf-8') as f:
            json.dump(aggregate, f, ensure_ascii=False, indent=2)

        # Generate markdown summary
        self._generate_markdown_summary(aggregate)

        print("\n" + "=" * 60)
        print("Extraction complete!")
        print(f"  Individual analyses: {self.output_dir}")
        print(f"  Aggregate report: {aggregate_file}")
        print(f"  Markdown summary: {self.output_dir / '_summary.md'}")
        print(f"\nComplexity distribution:")
        for level, count in sorted(complexity_counts.items()):
            print(f"  {level}: {count}")

    def _serialize_for_json(self, analysis: dict) -> dict:
        """Convert analysis dict to JSON-serializable format."""
        result = {}
        for key, value in analysis.items():
            if isinstance(value, set):
                result[key] = sorted(value)
            elif isinstance(value, defaultdict):
                result[key] = {k: sorted(v) for k, v in value.items()}
            else:
                result[key] = value
        return result

    def _group_by_module(self, results: list) -> dict:
        """Group forms by their directory/module."""
        modules = defaultdict(list)
        for r in results:
            name = r['form_name']
            # Determine module from naming convention
            if 'DIS' in name:
                modules['DIS'].append(name)
            elif 'GIB' in name:
                modules['GIB'].append(name)
            elif 'MAC' in name:
                modules['MAC'].append(name)
            elif 'IEP' in name:
                modules['IEP'].append(name)
            elif 'RLS' in name:
                modules['RLS'].append(name)
            elif 'OUT' in name:
                modules['OUT'].append(name)
            elif 'SC' in name or 'LOGIN' in name or 'SMAIN' in name:
                modules['SC'].append(name)
            elif 'STD' in name:
                modules['STD'].append(name)
            else:
                modules['OTHER'].append(name)
        return {k: sorted(v) for k, v in modules.items()}

    def _generate_markdown_summary(self, aggregate: dict):
        """Generate a human-readable markdown summary."""
        summary = aggregate['summary']
        lines = [
            "# GIB_STD13V 保稅系統 - .fmb 結構提取報告",
            "",
            "## 概覽",
            "",
            f"- **總表單數**: {summary['total_forms']}",
            "- **提取方式**: strings + 正規表達式 (PoC 階段)",
            "- **用途**: 評估 .fmb → React TS 半自動轉換的可行性",
            "",
            "## 複雜度分布",
            "",
            "| 複雜度 | 表單數 | 說明 |",
            "|--------|--------|------|",
        ]

        complexity_desc = {
            'simple': '簡單（<30分）：少於3個Block，基礎CRUD',
            'medium': '中等（30-80分）：3-5個Block，含查詢邏輯與基本Trigger',
            'complex': '複雜（80-150分）：多Block關聯，大量Trigger與業務邏輯',
            'very_complex': '極複雜（>150分）：Master-Detail多層，大量Procedure/Function',
        }

        for level, count in sorted(summary['complexity_distribution'].items()):
            desc = complexity_desc.get(level, '')
            lines.append(f"| {level} | {count} | {desc} |")

        lines.extend([
            "",
            "## 模組分布",
            "",
        ])

        for module, forms in sorted(summary['forms_by_module'].items()):
            lines.append(f"### {module} ({len(forms)} 個表單)")
            lines.append("")
            for form in forms:
                lines.append(f"- `{form}`")
            lines.append("")

        lines.extend([
            "## 資料表使用統計",
            "",
            "提取到的所有資料表名稱（依字母排序）：",
            "",
        ])
        for table in summary['all_tables']:
            lines.append(f"- `{table}`")

        lines.extend([
            "",
            "## Block 名稱統計",
            "",
            "提取到的所有 Block 名稱（依字母排序）：",
            "",
        ])
        for block in summary['all_blocks']:
            lines.append(f"- `{block}`")

        lines.extend([
            "",
            "## React TS 遷移可行性結論",
            "",
            "### ✅ 可自動提取的資訊",
            "",
            "1. **Block/Item 結構**：從 PL/SQL 中的 `:BLOCK.ITEM` 引用可推導出",
            "2. **SQL 語句**：所有 SELECT/INSERT/UPDATE/DELETE 均為明文",
            "3. **Trigger 清單**：WHEN-/ON-/PRE-/POST-/KEY- 等觸發器名稱",
            "4. **Procedure/Function**：內建程式單元名稱",
            "5. **Block 關聯**：從 `GO_BLOCK()`、`SET_BLOCK_PROPERTY()` 推導",
            "6. **參數與全域變數**：`:PARAMETER.xxx`、`:GLOBAL.xxx`",
            "",
            "### ⚠️ 無法從 strings 提取的資訊",
            "",
            "1. **精確座標與版面**：Item 的 x/y、寬高、顏色、字型（二進位編碼）",
            "2. **Canvas/Tab 層級結構**：需 JDAPI 才能完整解析",
            "3. **LOV 的 SQL 定義**：僅能知道有 LOV，無法定義內容",
            "4. **Radio Group/Checkbox 的選項值**：屬性級資訊",
            "",
            "### 📋 建議的半自動轉換流程",
            "",
            "```",
            "Step 1: 執行本提取器 → 產出每個 Form 的 JSON/YAML 規格",
            "Step 2: 人工補充 UI 結構（參考 D2K Designer 畫面）",
            "Step 3: 執行 React TS 產生器 → 產出基礎頁面骨架",
            "Step 4: 人工調整版面、RWD、業務邏輯",
            "```",
            "",
            "### 📊 工時預估（95個表單）",
            "",
            "| 任務 | 天數 | 說明 |",
            "|------|------|------|",
            "| 自動提取 + 規格產出 | 3-5 | 執行腳本，人工檢查 |",
            "| 人工補充 UI 結構 | 15-20 | 每個表單 10-15 分鐘 |",
            "| React TS 骨架產生 | 2-3 | 自動化腳本 |",
            "| 人工調整與測試 | 60-80 | 簡單:0.5天, 中等:1天, 複雜:2天 |",
            "| **總計** | **80-108** | **約 2人 × 2個月** |",
            "",
        ])

        md_file = self.output_dir / '_summary.md'
        with open(md_file, 'w', encoding='utf-8') as f:
            f.write('\n'.join(lines))


def main():
    if len(sys.argv) < 3:
        print("Usage: python fmb_struct_extractor.py <fmb_directory> <output_dir>")
        print("")
        print("Example:")
        print("  python fmb_struct_extractor.py \\")
        print("    '/Users/Daniel/Documents/专案/保稅/GIB_STD13V/01【保稅程式】/Bond_ap_P16' \\")
        print("    ./fmb_extracted")
        sys.exit(1)

    fmb_dir = sys.argv[1]
    output_dir = sys.argv[2]

    extractor = FmbStructExtractor(fmb_dir, output_dir)
    extractor.process_all()


if __name__ == '__main__':
    main()
