"use client";

import { useState } from "react";

const MAX_EDGE = 1800;

/** Downscale one image in the browser so phone photos upload quickly and fit host request limits. */
async function shrink(file: File): Promise<File> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size < 900_000) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.86));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return file; // The server still validates whatever arrives.
  }
}

export function ImageInput(props: Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "onChange">) {
  const [note, setNote] = useState("");
  return (
    <>
      <input
        {...props}
        type="file"
        onChange={async (e) => {
          const input = e.currentTarget;
          const files = Array.from(input.files ?? []);
          if (files.length === 0) return setNote("");
          setNote("Preparing photos…");
          const out = new DataTransfer();
          for (const f of await Promise.all(files.map(shrink))) out.items.add(f);
          input.files = out.files;
          const kb = Math.round(Array.from(out.files).reduce((n, f) => n + f.size, 0) / 1024);
          setNote(`${out.files.length} photo${out.files.length === 1 ? "" : "s"} ready (${kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`})`);
        }}
      />
      {note && <p className="text-xs text-muted" role="status">{note}</p>}
    </>
  );
}
