"use client";

import { useState } from "react";
import { rich } from "@/lib/richtext";

// A textarea for a rich field (*italic* / **bold** / [label](href)) with a live
// preview rendered through the same parser the public site uses.
export default function RichField({
  id,
  name,
  defaultValue,
  rows = 2,
}: {
  id?: string;
  name: string;
  defaultValue: string;
  rows?: number;
}) {
  const [value, setValue] = useState(defaultValue ?? "");
  return (
    <div>
      <textarea
        id={id}
        name={name}
        rows={rows}
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <div className="hint">*italic* · **bold** · [label](href)</div>
      <div className="preview">{rich(value)}</div>
    </div>
  );
}
