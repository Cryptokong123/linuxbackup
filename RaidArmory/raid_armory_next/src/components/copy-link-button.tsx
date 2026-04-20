"use client";
import { useState } from "react";
import { Copy, Check } from "lucide-react";

interface Props {
  url: string;
  label?: string;
}

export function CopyLinkButton({ url, label = "Copy Link" }: Props) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button onClick={copy} className="btn-outline flex items-center gap-2 text-sm">
      {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
      {copied ? "Copied!" : label}
    </button>
  );
}
