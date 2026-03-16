"use client";

import { useState, useEffect, Suspense } from "react";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithCustomToken } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter, useSearchParams } from "next/navigation";
import { getBrowserInfo, getIpAddress } from "@/lib/browser";

interface InvitationResponse {
  valid: boolean;
  error?: string;
  email?: string;
  uid?: string;
}

function LoginContent() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [magicLinkLoading, setMagicLinkLoading] = useState(false);
  const [browserInfo, setBrowserInfo] = useState<any>(null);
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    // Capture browser info on mount
    const captureBrowserInfo = async () => {
      const info = getBrowserInfo();
      const ip = await getIpAddress();
      setBrowserInfo({
        ...info,
        ip,
        url: window.location.href,
      });
    };
    captureBrowserInfo();

    // Check for URL params
    const errorParam = searchParams.get("error");
    const successParam = searchParams.get("success");
    const emailParam = searchParams.get("email");

    if (errorParam) setError(decodeURIComponent(errorParam));
    if (successParam === "verified" && emailParam) {
      setSuccess("Email verificat! Completează parola pentru a continua.");
      setEmail(decodeURIComponent(emailParam));
    }
  }, [searchParams]);

  const handleAuth = async (isLogin: boolean) => {
    setError(null);
    setLoading(true);

    try {
      let userCredential;

      if (isLogin) {
        userCredential = await signInWithEmailAndPassword(auth, email, password);
      } else {
        userCredential = await createUserWithEmailAndPassword(auth, email, password);
      }

      const user = userCredential.user;

      // Check invitation using server-side API
      const invitationResponse = await fetch("/api/auth/check-invitation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, uid: user.uid }),
      });

      const invitationData: InvitationResponse = await invitationResponse.json();

      if (!invitationResponse.ok || !invitationData.valid) {
        setError(invitationData.error || "Invitation check failed");
        await auth.signOut();
        setLoading(false);
        return;
      }

      // Success - redirect to home
      router.push("/");
    } catch (err: any) {
      const errorMessage = getFirebaseAuthErrorMessage(err.code);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const requestMagicLink = async () => {
    if (!email) {
      setError("Please enter your email first");
      return;
    }

    setError(null);
    setSuccess(null);
    setMagicLinkLoading(true);

    try {
      const response = await fetch("/api/request-magic-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, browserData: browserInfo }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to send magic link");
      }

      setSuccess(`Magic link sent to ${email}! Check your inbox.`);
    } catch (err: any) {
      setError(err.message || "Failed to send magic link");
    } finally {
      setMagicLinkLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="rounded-lg bg-white p-8 shadow-lg dark:bg-gray-800">
        <h1 className="mb-6 text-2xl font-bold text-center text-blue-900 dark:text-blue-100">
          Lista Zone
        </h1>
        <p className="mb-6 text-center text-gray-600 dark:text-gray-400">
          Autentificare
        </p>

        {error && (
          <div className="mb-4 rounded bg-red-100 p-4 text-red-700 dark:bg-red-900 dark:text-red-100">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 rounded bg-green-100 p-4 text-green-700 dark:bg-green-900 dark:text-green-100">
            {success}
          </div>
        )}

        {/* Magic Link Section */}
        <div className="mb-6 rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-900/20">
          <h2 className="mb-3 text-sm font-semibold text-blue-900 dark:text-blue-100">
            🔐 Autentificare prin Magic Link
          </h2>
          <p className="mb-3 text-xs text-blue-700 dark:text-blue-300">
            Primești un link pe email care te autentifică automat, fără parolă.
          </p>
          <div className="flex gap-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 rounded border border-blue-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none dark:border-blue-600 dark:bg-gray-700 dark:text-white"
              placeholder="email@example.com"
              disabled={loading}
            />
            <button
              onClick={requestMagicLink}
              disabled={magicLinkLoading}
              className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
            >
              {magicLinkLoading ? "Se trimite..." : "Trimite Link"}
            </button>
          </div>
        </div>

        {/* Traditional Login */}
        <div className="relative mb-4">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300 dark:border-gray-600"></div>
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-2 text-gray-500 dark:bg-gray-800 dark:text-gray-400">
              Sau autentifică cu parolă
            </span>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Email
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              placeholder="your@email.com"
              disabled={loading}
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Password
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              placeholder="Enter your password"
              disabled={loading}
            />
          </div>

          <button
            onClick={() => handleAuth(true)}
            disabled={loading}
            className="w-full rounded bg-blue-600 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </div>

        <div className="mt-4 text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Nu ai cont?{" "}
            <button
              onClick={() => handleAuth(false)}
              disabled={loading}
              className="text-blue-600 hover:underline dark:text-blue-400"
            >
              Înregistrează-te
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * Maps Firebase auth error codes to user-friendly Romanian messages
 */
function getFirebaseAuthErrorMessage(code: string): string {
  const errorMessages: Record<string, string> = {
    "auth/invalid-email": "Adresa de email nu este validă.",
    "auth/user-not-found": "Adresa de email nu există în baza noastră de date.",
    "auth/wrong-password": "Parola este incorectă.",
    "auth/invalid-credentials": "Email sau parolă incorecte.",
    "auth/too-many-requests": "Prea multe încercări. Încearcă mai târziu.",
    "auth/email-already-in-use": "Acest email este deja înregistrat.",
    "auth/weak-password": "Parola trebuie să aibă minim 6 caractere.",
    "auth/operation-not-allowed": "Autentificarea nu este activată.",
  };

  return errorMessages[code] || "Autentificare eșuată. Încearcă din nou.";
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-800 px-4">
      <Suspense fallback={
        <div className="text-center text-gray-500">Loading...</div>
      }>
        <LoginContent />
      </Suspense>
    </div>
  );
}
