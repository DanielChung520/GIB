import type { ReactNode } from "react";

interface SortableThProps {
  active: boolean;
  dir: "asc" | "desc";
  onClick: () => void;
  children: ReactNode;
}

export function SortableTh({ active, dir, onClick, children }: SortableThProps) {
  return (
    <th onClick={onClick} style={{ cursor: "pointer", userSelect: "none" }}>
      {children}
      {active && (
        <span style={{ marginLeft: 4, fontSize: 10 }}>
          {dir === "asc" ? "\u25B2" : "\u25BC"}
        </span>
      )}
    </th>
  );
}
