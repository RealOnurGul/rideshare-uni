"use client";

import { signOut } from "next-auth/react";
import { useState } from "react";
import { showError } from "@/lib/show-error";

export function DeleteAccount() {
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm("Delete your account? Your rides, cars, bookings, messages and reviews go with it. This can't be undone.")) return;

    setDeleting(true);
    try {
      const res = await fetch("/api/user", { method: "DELETE" });
      if (res.ok) {
        await signOut({ callbackUrl: "/" });
        return;
      }
      await showError(res);
    } catch {
      alert("Something went wrong. Please try again.");
    }
    setDeleting(false);
  };

  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <div className="font-medium text-gray-900">Delete Account</div>
        <div className="text-sm text-gray-500">Permanently delete your account and everything in it</div>
      </div>
      <button
        onClick={handleDelete}
        disabled={deleting}
        className="px-4 py-2 border border-red-600 text-red-600 hover:bg-red-50 text-sm font-medium rounded-lg transition-colors cursor-pointer disabled:opacity-50"
      >
        {deleting ? "Deleting..." : "Delete Account"}
      </button>
    </div>
  );
}
