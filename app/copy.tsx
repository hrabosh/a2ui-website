"use client";
import { Copy as Icon, Check } from "lucide-react";
import { useState } from "react";
export default function Copy({ value }: { value: string }) {
  const [state, change] = useState("Copy");
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          if (value.startsWith("composer require ")) {
            document.dispatchEvent(new Event("a2ui:copy_install_command"));
          }
          change("Copied");
        } catch {
          change("Select the text to copy");
        }
        setTimeout(() => change("Copy"), 2300);
      }}
    >
      {state === "Copied" ? <Check size={16} /> : <Icon size={16} />} {state}
    </button>
  );
}
