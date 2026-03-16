"use client";

import { useEffect, useState } from "react";
import { signInWithCustomToken } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter, useSearchParams } from "next/navigation";

export default function AuthCallbackPage() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const processMagicLink = async () => {
      const token = searchParams.get("token");

      if (!token) {
        setError("No token provided");
        setLoading(false);
        router.push("/login?error=No%20token%20provided");
        return;
      }

      try {
        // Call API to verify token and get Firebase custom token
        const response = await fetch(`/api/auth/verify?token=${token}`);

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData?.message || "Invalid or expired token");
        }

        const data = await response.json();

        if (!data.success || !data.customToken) {
          throw new Error("Invalid response from server");
        }

        // Sign in with custom token (passwordless)
        await signInWithCustomToken(auth, data.customToken);

        // Check invitation and redirect
        const invitationResponse = await fetch("/api/auth/check-invitation", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: data.email, uid: data.uid }),
        });

        const invitationData = await invitationResponse.json();

        if (!invitationResponse.ok || !invitationData.valid) {
          throw new Error(invitationData.error || "Invitation check failed");
        }

        // Success - redirect to home
        router.push("/");
      } catch (err: any) {
        console.error("Magic link error:", err);
        setError(err.message || "Failed to authenticate");
        setLoading(false);
        router.push(`/login?error=${encodeURIComponent(err.message)}`);
      }
    };

    processMagicLink();
  }, [searchParams, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-800">
      <div className="text-center">
        {loading ? (
          <>
            <h1 className="mb-4 text-2xl font-bold text-blue-900 dark:text-blue-100">
              Autentificare...
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Se autentifică automat cu magic link-ul tău.
            </p>
          </>
        ) : (
          <>
            <h1 className="mb-4 text-2xl font-bold text-red-900 dark:text-red-100">
              Autentificare eșuată
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              {error || "Something went wrong"}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
