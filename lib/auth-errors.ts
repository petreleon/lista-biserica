/**
 * Firebase Authentication Error Code Mapping
 * Provides user-friendly error messages in Romanian
 */

export const FIREBASE_AUTH_ERRORS: Record<string, string> = {
  // Sign-in errors
  'auth/invalid-email': 'Adresa de email nu este validă. Verifică formatul.',
  'auth/user-not-found': 'Nu există cont cu acest email. Solicită un magic link sau înregistrează-te.',
  'auth/wrong-password': 'Parola este incorectă. Încearcă din nou sau folosește magic link.',
  'auth/invalid-credentials': 'Email sau parolă incorecte.',
  'auth/too-many-requests': 'Prea multe încercări. Încearcă din nou într-un minut sau folosește magic link.',
  'auth/operation-not-allowed': 'Autentificarea cu email/parolă nu este activată.',

  // Registration errors
  'auth/email-already-in-use': 'Acest email este deja înregistrat. Folosește login sau magic link.',
  'auth/weak-password': 'Parola trebuie să aibă minim 6 caractere.',

  // Account linking errors
  'auth/account-exists-with-different-credential': 'Acest email există deja cu o altă metodă de autentificare.',
  'auth/requires-recent-login': 'Această acțiune necesită reautentificare.',

  // Token/Session errors
  'auth/invalid-verification-code': 'Codul de verificare nu este valid.',
  'auth/expired-action-code': 'Link-ul a expirat. Solicită unul nou.',
  'auth/invalid-action-code': 'Link-ul nu este valid. Solicită unul nou.',

  // Generic fallback
  'auth/network-request-failed': 'Eroare de rețea. Verifică conexiunea.',
  'auth/internal-error': 'Eroare internă. Încearcă din nou mai târziu.',
};

/**
 * Get user-friendly error message from Firebase error code
 */
export function getAuthErrorMessage(errorCode: string): string {
  return FIREBASE_AUTH_ERRORS[errorCode] || 'Autentificare eșuată. Încearcă din nou.';
}

/**
 * Extract Firebase error code from error object
 */
export function extractFirebaseErrorCode(error: any): string | null {
  if (!error) return null;

  // Check for code property (Firebase v9+)
  if (error.code) return error.code;

  // Check for errorInfo (Firebase v8)
  if (error.errorInfo?.code) return error.errorInfo.code;

  // Check message for error code pattern
  if (error.message) {
    const match = error.message.match(/auth\/[\w-]+/);
    if (match) return match[0];
  }

  return null;
}

/**
 * Format auth error for display
 */
export function formatAuthError(error: any): { code: string | null; message: string } {
  const code = extractFirebaseErrorCode(error);
  const message = code ? getAuthErrorMessage(code) : (error?.message || 'Autentificare eșuată.');

  return { code, message };
}
