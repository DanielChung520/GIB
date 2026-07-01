import { useState, useMemo } from "react";

export function useSort<T>(data: T[], defaultField?: keyof T) {
  const [sortField, setSortField] = useState<keyof T | null>(defaultField ?? null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const sortedData = useMemo(() => {
    if (!sortField) return data;
    return [...data].sort((a, b) => {
      const va = a[sortField];
      const vb = b[sortField];
      if (va == null) return 1;
      if (vb == null) return -1;
      if (va < vb) return sortDir === "asc" ? -1 : 1;
      if (va > vb) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
  }, [data, sortField, sortDir]);

  function toggleSort(field: keyof T) {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  }

  return { sortedData, sortField, sortDir, toggleSort };
}
