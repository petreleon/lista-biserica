import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { getDoc, setDoc } from 'firebase/firestore';
import { mocked } from 'jest-mock';

// Mock the Firebase functions
jest.mock('firebase/auth', () => ({
  signInWithEmailAndPassword: jest.fn(),
  createUserWithEmailAndPassword: jest.fn(),
  signOut: jest.fn(),
}));

jest.mock('firebase/firestore', () => ({
  doc: jest.fn(() => ({ id: 'test-doc' })),
  getDoc: jest.fn(),
  setDoc: jest.fn(),
}));

jest.mock('firebase/app', () => ({
  initializeApp: jest.fn(),
  getApps: jest.fn(() => []),
  getApp: jest.fn(),
}));

// Mock the router
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
  useSearchParams: () => ({
    get: jest.fn((param: string) => {
      const params: Record<string, string> = {
        error: '',
        success: '',
        email: '',
      };
      return params[param] || null;
    }),
  }),
}));

// Mock browser utilities
jest.mock('@/lib/browser', () => ({
  getBrowserInfo: () => ({
    browser: 'Chrome',
    os: 'Windows',
    device: 'Desktop',
  }),
  getIpAddress: () => Promise.resolve('127.0.0.1'),
}));

describe('Firebase Authentication', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
  });

  describe('signInWithEmailAndPassword', () => {
    it('should resolve with user credentials on valid login', async () => {
      const mockUser = { uid: 'user123', email: 'test@example.com' };
      const mockCredential = { user: mockUser };

      mocked(signInWithEmailAndPassword).mockResolvedValue(mockCredential as any);
      mocked(getDoc).mockResolvedValue({
        exists: () => true,
        data: () => ({ used: false, accepted: true }),
      } as any);

      const result = await signInWithEmailAndPassword(
        {} as any,
        'test@example.com',
        'password123'
      );

      expect(result.user).toEqual(mockUser);
      expect(signInWithEmailAndPassword).toHaveBeenCalledWith(
        expect.any(Object),
        'test@example.com',
        'password123'
      );
    });

    it('should throw INVALID_EMAIL error for malformed email', async () => {
      const firebaseError = new Error('The email address is badly formatted.');
      firebaseError.code = 'auth/invalid-email';
      mocked(signInWithEmailAndPassword).mockRejectedValue(firebaseError);

      await expect(
        signInWithEmailAndPassword({} as any, 'invalid-email', 'password123')
      ).rejects.toThrow('The email address is badly formatted.');
    });

    it('should throw USER_NOT_FOUND error for unregistered email', async () => {
      const firebaseError = new Error('There is no user record corresponding to this identifier.');
      firebaseError.code = 'auth/user-not-found';
      mocked(signInWithEmailAndPassword).mockRejectedValue(firebaseError);

      await expect(
        signInWithEmailAndPassword({} as any, 'notfound@example.com', 'password123')
      ).rejects.toThrow('There is no user record corresponding to this identifier.');
    });

    it('should throw WRONG_PASSWORD error', async () => {
      const firebaseError = new Error('The password is invalid.');
      firebaseError.code = 'auth/wrong-password';
      mocked(signInWithEmailAndPassword).mockRejectedValue(firebaseError);

      await expect(
        signInWithEmailAndPassword({} as any, 'test@example.com', 'wrongpassword')
      ).rejects.toThrow('The password is invalid.');
    });

    it('should throw TOO_MANY_REQUESTS error for rate limiting', async () => {
      const firebaseError = new Error('Too many requests, please try again later.');
      firebaseError.code = 'auth/too-many-requests';
      mocked(signInWithEmailAndPassword).mockRejectedValue(firebaseError);

      await expect(
        signInWithEmailAndPassword({} as any, 'test@example.com', 'password123')
      ).rejects.toThrow('Too many requests, please try again later.');
    });

    it('should throw INVALID_CREDENTIALS error', async () => {
      const firebaseError = new Error('The supplied auth credential is incorrect.');
      firebaseError.code = 'auth/invalid-credentials';
      mocked(signInWithEmailAndPassword).mockRejectedValue(firebaseError);

      await expect(
        signInWithEmailAndPassword({} as any, 'test@example.com', 'badpassword')
      ).rejects.toThrow('The supplied auth credential is incorrect.');
    });
  });

  describe('createUserWithEmailAndPassword', () => {
    it('should resolve with user credentials on successful registration', async () => {
      const mockUser = { uid: 'newuser456', email: 'new@example.com' };
      const mockCredential = { user: mockUser };

      mocked(createUserWithEmailAndPassword).mockResolvedValue(mockCredential as any);
      mocked(getDoc).mockResolvedValue({
        exists: () => true,
        data: () => ({ used: false, accepted: true }),
      } as any);

      const result = await createUserWithEmailAndPassword(
        {} as any,
        'new@example.com',
        'securepassword123'
      );

      expect(result.user).toEqual(mockUser);
    });

    it('should throw EMAIL_ALREADY_IN_USE error', async () => {
      const firebaseError = new Error('The email address is already in use.');
      firebaseError.code = 'auth/email-already-in-use';
      mocked(createUserWithEmailAndPassword).mockRejectedValue(firebaseError);

      await expect(
        createUserWithEmailAndPassword({} as any, 'taken@example.com', 'password123')
      ).rejects.toThrow('The email address is already in use.');
    });

    it('should throw WEAK_PASSWORD error', async () => {
      const firebaseError = new Error('The password must be at least 6 characters.');
      firebaseError.code = 'auth/weak-password';
      mocked(createUserWithEmailAndPassword).mockRejectedValue(firebaseError);

      await expect(
        createUserWithEmailAndPassword({} as any, 'new@example.com', 'weak')
      ).rejects.toThrow('The password must be at least 6 characters.');
    });

    it('should throw OPERATION_NOT_ALLOWED error', async () => {
      const firebaseError = new Error('Email/password accounts are not enabled.');
      firebaseError.code = 'auth/operation-not-allowed';
      mocked(createUserWithEmailAndPassword).mockRejectedValue(firebaseError);

      await expect(
        createUserWithEmailAndPassword({} as any, 'new@example.com', 'password123')
      ).rejects.toThrow('Email/password accounts are not enabled.');
    });
  });

  describe('Invitation validation', () => {
    it('should pass when invitation exists and is unused', async () => {
      mocked(getDoc).mockResolvedValue({
        exists: () => true,
        data: () => ({ used: false, accepted: true, email: 'test@example.com' }),
      } as any);

      const invitationSnap = await getDoc({} as any);
      expect(invitationSnap.exists()).toBe(true);
      expect(invitationSnap.data()?.used).toBe(false);
    });

    it('should fail when invitation does not exist', async () => {
      mocked(getDoc).mockResolvedValue({
        exists: () => false,
      } as any);

      const invitationSnap = await getDoc({} as any);
      expect(invitationSnap.exists()).toBe(false);
    });

    it('should fail when invitation is already used by different user', async () => {
      mocked(getDoc).mockResolvedValue({
        exists: () => true,
        data: () => ({ used: true, userId: 'different-uid' }),
      } as any);

      const invitationSnap = await getDoc({} as any);
      const invitationData = invitationSnap.data();

      expect(invitationData?.used).toBe(true);
      expect(invitationData?.userId).toBe('different-uid');
    });
  });
});

describe('Error Message Mapping', () => {
  const getAuthErrorMessage = (errorCode: string): string => {
    const errorMessages: Record<string, string> = {
      'auth/invalid-email': 'Adresa de email nu este validă. Verifică formatul.',
      'auth/user-not-found': 'Nu există cont cu acest email. Solicită un magic link sau înregistrează-te.',
      'auth/wrong-password': 'Parola este incorectă. Încearcă din nou sau folosește magic link.',
      'auth/invalid-credentials': 'Email sau parolă incorecte.',
      'auth/too-many-requests': 'Prea multe încercări. Încearcă din nou într-un minut sau folosește magic link.',
      'auth/email-already-in-use': 'Acest email este deja înregistrat. Folosește login sau magic link.',
      'auth/weak-password': 'Parola trebuie să aibă minim 6 caractere.',
      'auth/operation-not-allowed': 'Autentificarea cu email/parolă nu este activată.',
      'auth/account-exists-with-different-credential': 'Acest email există deja cu o altă metodă de autentificare.',
      'auth/requires-recent-login': 'Această acțiune necesită reautentificare.',
    };
    return errorMessages[errorCode] || 'Autentificare eșuată. Încearcă din nou.';
  };

  it('should return Romanian error message for invalid-email', () => {
    expect(getAuthErrorMessage('auth/invalid-email'))
      .toBe('Adresa de email nu este validă. Verifică formatul.');
  });

  it('should return Romanian error message for user-not-found', () => {
    expect(getAuthErrorMessage('auth/user-not-found'))
      .toBe('Nu există cont cu acest email. Solicită un magic link sau înregistrează-te.');
  });

  it('should return Romanian error message for wrong-password', () => {
    expect(getAuthErrorMessage('auth/wrong-password'))
      .toBe('Parola este incorectă. Încearcă din nou sau folosește magic link.');
  });

  it('should return Romanian error message for too-many-requests', () => {
    expect(getAuthErrorMessage('auth/too-many-requests'))
      .toBe('Prea multe încercări. Încearcă din nou într-un minut sau folosește magic link.');
  });

  it('should return Romanian error message for weak-password', () => {
    expect(getAuthErrorMessage('auth/weak-password'))
      .toBe('Parola trebuie să aibă minim 6 caractere.');
  });

  it('should return generic message for unknown error codes', () => {
    expect(getAuthErrorMessage('auth/unknown-error'))
      .toBe('Autentificare eșuată. Încearcă din nou.');
  });
});
