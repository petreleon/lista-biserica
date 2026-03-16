import {
  getAuthErrorMessage,
  extractFirebaseErrorCode,
  formatAuthError,
  FIREBASE_AUTH_ERRORS,
} from '@/lib/auth-errors';

describe('auth-errors.ts', () => {
  describe('FIREBASE_AUTH_ERRORS', () => {
    it('should contain sign-in error messages', () => {
      expect(FIREBASE_AUTH_ERRORS['auth/invalid-email']).toBeDefined();
      expect(FIREBASE_AUTH_ERRORS['auth/user-not-found']).toBeDefined();
      expect(FIREBASE_AUTH_ERRORS['auth/wrong-password']).toBeDefined();
      expect(FIREBASE_AUTH_ERRORS['auth/invalid-credentials']).toBeDefined();
      expect(FIREBASE_AUTH_ERRORS['auth/too-many-requests']).toBeDefined();
    });

    it('should contain registration error messages', () => {
      expect(FIREBASE_AUTH_ERRORS['auth/email-already-in-use']).toBeDefined();
      expect(FIREBASE_AUTH_ERRORS['auth/weak-password']).toBeDefined();
    });

    it('should contain token/session error messages', () => {
      expect(FIREBASE_AUTH_ERRORS['auth/invalid-verification-code']).toBeDefined();
      expect(FIREBASE_AUTH_ERRORS['auth/expired-action-code']).toBeDefined();
      expect(FIREBASE_AUTH_ERRORS['auth/invalid-action-code']).toBeDefined();
    });

    it('should contain network error messages', () => {
      expect(FIREBASE_AUTH_ERRORS['auth/network-request-failed']).toBeDefined();
      expect(FIREBASE_AUTH_ERRORS['auth/internal-error']).toBeDefined();
    });
  });

  describe('getAuthErrorMessage', () => {
    it('should return Romanian message for invalid-email', () => {
      const result = getAuthErrorMessage('auth/invalid-email');
      expect(result).toBe('Adresa de email nu este validă. Verifică formatul.');
    });

    it('should return Romanian message for user-not-found', () => {
      const result = getAuthErrorMessage('auth/user-not-found');
      expect(result).toBe('Nu există cont cu acest email. Solicită un magic link sau înregistrează-te.');
    });

    it('should return Romanian message for wrong-password', () => {
      const result = getAuthErrorMessage('auth/wrong-password');
      expect(result).toBe('Parola este incorectă. Încearcă din nou sau folosește magic link.');
    });

    it('should return Romanian message for too-many-requests', () => {
      const result = getAuthErrorMessage('auth/too-many-requests');
      expect(result).toContain('Prea multe încercări');
    });

    it('should return Romanian message for weak-password', () => {
      const result = getAuthErrorMessage('auth/weak-password');
      expect(result).toBe('Parola trebuie să aibă minim 6 caractere.');
    });

    it('should return Romanian message for email-already-in-use', () => {
      const result = getAuthErrorMessage('auth/email-already-in-use');
      expect(result).toContain('Acest email este deja înregistrat');
    });

    it('should return generic message for unknown error codes', () => {
      const result = getAuthErrorMessage('auth/unknown-error');
      expect(result).toBe('Autentificare eșuată. Încearcă din nou.');
    });

    it('should return generic message for empty string', () => {
      const result = getAuthErrorMessage('');
      expect(result).toBe('Autentificare eșuată. Încearcă din nou.');
    });
  });

  describe('extractFirebaseErrorCode', () => {
    it('should extract code from Firebase error object', () => {
      const error = { code: 'auth/invalid-email', message: 'Invalid email' };
      expect(extractFirebaseErrorCode(error)).toBe('auth/invalid-email');
    });

    it('should extract code from errorInfo', () => {
      const error = {
        errorInfo: { code: 'auth/user-not-found', message: 'User not found' },
      };
      expect(extractFirebaseErrorCode(error)).toBe('auth/user-not-found');
    });

    it('should extract code from message pattern', () => {
      const error = { message: 'FirebaseError: auth/wrong-password' };
      expect(extractFirebaseErrorCode(error)).toBe('auth/wrong-password');
    });

    it('should return null for null input', () => {
      expect(extractFirebaseErrorCode(null)).toBe(null);
    });

    it('should return null for undefined input', () => {
      expect(extractFirebaseErrorCode(undefined)).toBe(null);
    });

    it('should return null for object without error info', () => {
      const error = { message: 'Something went wrong' };
      expect(extractFirebaseErrorCode(error)).toBe(null);
    });
  });

  describe('formatAuthError', () => {
    it('should format Firebase error with code and Romanian message', () => {
      const error = { code: 'auth/invalid-email', message: 'Invalid email' };
      const result = formatAuthError(error);

      expect(result.code).toBe('auth/invalid-email');
      expect(result.message).toBe('Adresa de email nu este validă. Verifică formatul.');
    });

    it('should format error with fallback message', () => {
      const error = { message: 'Unknown error' };
      const result = formatAuthError(error);

      expect(result.code).toBe(null);
      expect(result.message).toBe('Unknown error');
    });

    it('should handle null error gracefully', () => {
      const result = formatAuthError(null);

      expect(result.code).toBe(null);
      expect(result.message).toBe('Autentificare eșuată.');
    });

    it('should handle undefined error gracefully', () => {
      const result = formatAuthError(undefined);

      expect(result.code).toBe(null);
      expect(result.message).toBe('Autentificare eșuată.');
    });
  });
});
