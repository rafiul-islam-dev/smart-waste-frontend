"use client";

import { useEffect, useState } from "react";
import { checkApiHealth } from "@/lib/api";

type ApiStatus = "checking" | "connected" | "error";

export default function ApiStatus() {
  const [status, setStatus] = useState<ApiStatus>(
    "checking"
  );

  useEffect(() => {
    let active = true;

    checkApiHealth()
      .then(() => {
        if (active) setStatus("connected");
      })
      .catch(() => {
        if (active) setStatus("error");
      });

    return () => {
      active = false;
    };
  }, []);

  const messages = {
    checking: "Checking backend connection...",
    connected: "Backend API connected successfully",
    error: "Backend API connection failed",
  };

  return (
    <div className="rounded-xl border p-4">
      <div className="flex items-center gap-3">
        <span
          className={`h-3 w-3 rounded-full ${
            status === "connected"
              ? "bg-green-500"
              : status === "error"
              ? "bg-red-500"
              : "bg-yellow-500"
          }`}
        />

        <p className="text-sm font-medium">
          {messages[status]}
        </p>
      </div>
    </div>
  );
}