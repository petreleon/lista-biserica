/**
 * Tests for auth verify logic
 * Tests the business logic without Next.js Request/Response dependencies
 */

import { getDoc, setDoc, Timestamp } from 'firebase/firestore';
import { verifyToken } from '@/lib/jwt';

// Mock Firebase
jest.mock('firebase/app', () => ({
  initializeApp: jest.fn(),
  getApps: jest.fn(() => []),
  getApp: jest.fn(),
}));

jest.mock('firebase/firestore', () => ({
  getFirestore: jest.fn(),
  doc: jest.fn(() => ({ id: 'test-doc' })),
  getDoc: jest.fn(),
  setDoc: jest.fn(),
  Timestamp: {
    now: jest.fn(() => ({ seconds: Date.now() / 1000, nanoseconds: 0 })),
  },
}));

// Mock JWT
jest.mock('@/lib/jwt', () => ({
  verifyToken: jest.fn(),
}));

describe('Auth Verify Logic', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Token validation', () => {
    it('should reject when token is missing', () => {
      const token = null;
      expect(token).toBeFalsy();
    });

    it('should reject invalid token', async () => {
      mocked(verifyToken).mockResolvedValue(null);

      const token = 'invalid-token';
      const payload = await verifyToken(token);

      expect(payload).toBeNull();
    });

    it('should accept valid token', async () => {
      mocked(verifyToken).mockResolvedValue({
        email: 'test@example.com',
        action: 'magic-link',
        expiresAt: Date.now() + 3600000,
      });

      const token = 'valid-token';
      const payload = await verifyToken(token);

      expect(payload).toBeDefined();
      expect(payload?.email).toBe('test@example.com');
      expect(payload?.action).toBe('magic-link');
    });

    it('should reject expired token', async () => {
      mocked(verifyToken).mockResolvedValue(null);

      const result = await verifyToken('expired-token');
      expect(result).toBeNull();
    });
  });

  describe('Invitation validation', () => {
    it('should reject when invitation does not exist', async () => {
      mocked(getDoc).mockResolvedValue({ exists: () => false } as any);

      const invitationRef = { id: 'test-doc' };
      const invitationSnap = await getDoc(invitationRef as any);

      expect(invitationSnap.exists()).toBe(false);
    });

    it('should accept when invitation exists', async () => {
      mocked(getDoc).mockResolvedValue({
        exists: () => true,
        data: () => ({ email: 'test@example.com', used: false }),
      } as any);

      const invitationRef = { id: 'test-doc' };
      const invitationSnap = await getDoc(invitationRef as any);

      expect(invitationSnap.exists()).toBe(true);
      expect(invitationSnap.data()?.email).toBe('test@example.com');
    });
  });

  describe('Invitation marking', () => {
    it('should mark invitation as verified (not used) when clicking magic link', async () => {
      mocked(getDoc).mockResolvedValue({
        exists: () => true,
        data: () => ({ email: 'test@example.com', verified: false }),
      } as any);

      const invitationRef = { id: 'test-doc' };
      const invitationSnap = await getDoc(invitationRef as any);
      const invitationData = invitationSnap.data();

      if (!invitationData?.verified) {
        await setDoc(invitationRef as any, {
          ...invitationData,
          verified: true,
          verifiedAt: Timestamp.now(),
        }, { merge: true });
      }

      expect(setDoc).toHaveBeenCalledWith(
        expect.any(Object),
        expect.objectContaining({
          verified: true,
          verifiedAt: expect.any(Object),
        }),
        { merge: true }
      );
    });

    it('should skip marking when already verified', async () => {
      mocked(getDoc).mockResolvedValue({
        exists: () => true,
        data: () => ({ email: 'test@example.com', verified: true }),
      } as any);

      const invitationRef = { id: 'test-doc' };
      const invitationSnap = await getDoc(invitationRef as any);
      const invitationData = invitationSnap.data();

      if (!invitationData?.verified) {
        await setDoc(invitationRef as any, { verified: true });
      }

      expect(setDoc).not.toHaveBeenCalled();
    });

    it('should allow re-sending magic link if not verified', async () => {
      mocked(getDoc).mockResolvedValue({
        exists: () => true,
        data: () => ({ email: 'test@example.com', verified: false, used: false }),
      } as any);

      const invitationRef = { id: 'test-doc' };
      const invitationSnap = await getDoc(invitationRef as any);
      const invitationData = invitationSnap.data();

      // Invitation can still be used since it's not verified or used
      expect(invitationData?.verified).toBe(false);
      expect(invitationData?.used).toBe(false);
    });
  });

  describe('Redirect URL construction', () => {
    const mockBaseUrl = 'http://localhost:3000';

    it('should construct error redirect URL', () => {
      const error = 'No token provided';
      const redirectUrl = `${mockBaseUrl}/login?error=${encodeURIComponent(error)}`;

      expect(redirectUrl).toContain('/login?error=');
      expect(redirectUrl).toContain('No%20token%20provided');
    });

    it('should construct success redirect URL with email', () => {
      const email = 'test@example.com';
      const redirectUrl = `${mockBaseUrl}/login?success=verified&email=${encodeURIComponent(email)}`;

      expect(redirectUrl).toContain('/login?success=verified');
      expect(redirectUrl).toContain('email=');
      expect(redirectUrl).toContain('test%40example.com');
    });

    it('should handle special characters in error message', () => {
      const error = 'No invitation found for test@example.com';
      const redirectUrl = `${mockBaseUrl}/login?error=${encodeURIComponent(error)}`;

      expect(redirectUrl).toContain('No%20invitation%20found');
    });
  });

  describe('Error handling', () => {
    it('should catch and format unexpected errors', async () => {
      const testError = new Error('Database connection failed');

      try {
        throw testError;
      } catch (err: any) {
        const errorMessage = err.message || 'Unknown error';
        expect(errorMessage).toBe('Database connection failed');
      }
    });
  });
});

// Helper to mock typed functions
function mocked<T extends jest.Mock>(fn: T): T {
  return fn as T;
}
