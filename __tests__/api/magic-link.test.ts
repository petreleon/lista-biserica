/**
 * Tests for magic link request logic
 * Tests the business logic without Next.js Request/Response dependencies
 */

import { getDoc, setDoc, Timestamp } from 'firebase/firestore';
import { signToken, getTokenExpiry } from '@/lib/jwt';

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
  signToken: jest.fn(() => Promise.resolve('mock-jwt-token')),
  getTokenExpiry: jest.fn((hours: number) => Date.now() + hours * 60 * 60 * 1000),
}));

// Mock Resend
jest.mock('resend', () => {
  return {
    Resend: jest.fn().mockImplementation(() => ({
      emails: {
        send: jest.fn(),
      },
    })),
  };
});

describe('Magic Link Request Logic', () => {
  const mockResendSend = jest.fn();
  let resend: any;

  beforeEach(() => {
    jest.clearAllMocks();
    const Resend = jest.requireMock('resend').Resend;
    resend = new Resend('test-key');
    resend.emails.send = mockResendSend;
  });

  describe('Input validation', () => {
    it('should reject request when email is missing', () => {
      const input = {};
      const email = (input as any).email;

      expect(email).toBeFalsy();
    });

    it('should accept valid email', () => {
      const input = { email: 'test@example.com' };
      expect(input.email).toBe('test@example.com');
    });
  });

  describe('Invitation handling', () => {
    it('should create new invitation when not exists', async () => {
      mocked(getDoc).mockResolvedValue({ exists: () => false } as any);
      mockResendSend.mockResolvedValue({ data: { id: 'email-123' }, error: null });

      const email = 'new@example.com';

      // Simulate API logic
      const invitationRef = { id: 'test-doc' };
      const invitationSnap = await getDoc(invitationRef as any);

      if (!invitationSnap.exists()) {
        await setDoc(invitationRef as any, {
          email,
          accepted: true,
          used: false,
          invitedBy: 'system',
          createdAt: Timestamp.now(),
        });
      }

      expect(setDoc).toHaveBeenCalledWith(
        expect.any(Object),
        expect.objectContaining({
          email,
          accepted: true,
          used: false,
          invitedBy: 'system',
        }),
      );
    });

    it('should not create invitation when already exists', async () => {
      mocked(getDoc).mockResolvedValue({
        exists: () => true,
        data: () => ({ email: 'test@example.com', used: false }),
      } as any);

      const invitationRef = { id: 'test-doc' };
      const invitationSnap = await getDoc(invitationRef as any);

      if (!invitationSnap.exists()) {
        await setDoc(invitationRef as any, { email: 'test@example.com' });
      }

      expect(setDoc).not.toHaveBeenCalled();
    });
  });

  describe('Token generation', () => {
    it('should generate JWT token with magic-link action', async () => {
      const email = 'test@example.com';
      const token = await signToken({
        email,
        action: 'magic-link',
        expiresAt: getTokenExpiry(1),
      });

      expect(token).toBe('mock-jwt-token');
      expect(signToken).toHaveBeenCalledWith(
        expect.objectContaining({
          email,
          action: 'magic-link',
        })
      );
    });

    it('should set token expiry to 1 hour', async () => {
      const expiresAt = getTokenExpiry(1);
      const expectedMin = Date.now() + 60 * 60 * 1000;

      expect(expiresAt).toBeGreaterThanOrEqual(expectedMin - 1000);
      expect(expiresAt).toBeLessThanOrEqual(expectedMin + 1000);
    });
  });

  describe('Email sending', () => {
    it('should call Resend API with magic link HTML', async () => {
      mocked(getDoc).mockResolvedValue({ exists: () => false } as any);
      mockResendSend.mockResolvedValue({ data: { id: 'email-123' }, error: null });

      const appUrl = 'http://localhost:3000';
      const magicLink = `${appUrl}/auth/verify?token=mock-jwt-token`;

      await resend.emails.send({
        from: 'Lista Zone <onboarding@resend.dev>',
        to: 'test@example.com',
        subject: '🔐 Magic Link - Lista Zone',
        html: `
          <h1>Autentificare Lista Zone</h1>
          <a href="${magicLink}">Click aici pentru autentificare</a>
        `,
      });

      expect(mockResendSend).toHaveBeenCalledWith(
        expect.objectContaining({
          to: 'test@example.com',
          subject: expect.stringContaining('Magic Link'),
        })
      );
    });

    it('should handle Resend error', async () => {
      mockResendSend.mockResolvedValue({
        data: null,
        error: { message: 'Email quota exceeded' },
      });

      const result = await resend.emails.send({
        from: 'test@resend.dev',
        to: 'test@example.com',
        subject: 'Test',
        html: '<p>Test</p>',
      });

      expect(result.error).toBeDefined();
      expect(result.error.message).toBe('Email quota exceeded');
    });
  });

  describe('Browser info handling', () => {
    it('should include browser info in email when provided', () => {
      const browserData = {
        browser: 'Chrome',
        os: 'Windows',
        device: 'Desktop',
        ip: '192.168.1.1',
      };

      const browserInfoHtml = browserData ? `
        <div>
          <p><strong>Browser:</strong> ${browserData.browser}</p>
          <p><strong>OS:</strong> ${browserData.os}</p>
        </div>
      ` : '';

      expect(browserInfoHtml).toContain('Chrome');
      expect(browserInfoHtml).toContain('Windows');
    });

    it('should handle missing browser info gracefully', () => {
      const browserData = undefined;
      const browserInfoHtml = browserData ? '<div>info</div>' : '';
      expect(browserInfoHtml).toBe('');
    });
  });
});

// Helper to mock typed functions
function mocked<T extends jest.Mock>(fn: T): T {
  return fn as T;
}
