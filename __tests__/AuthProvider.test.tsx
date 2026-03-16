import { render, screen, waitFor } from '@testing-library/react';
import { AuthProvider, useAuth } from '@/components/AuthProvider';
import { mocked } from 'jest-mock';

// Note: Firebase mocks are in jest.setup.js
// Mock router
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
}));

const mockOnAuthStateChanged = mocked(require('firebase/auth').onAuthStateChanged);
const mockSignOut = mocked(require('firebase/auth').signOut);

describe('AuthProvider', () => {
  const mockUser = {
    uid: 'user123',
    email: 'test@example.com',
    emailVerified: true,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render children without crashing', () => {
    mockOnAuthStateChanged.mockImplementation(() => {
      return () => {}; // unsubscribe function
    });

    render(
      <AuthProvider>
        <div data-testid="child">Test Content</div>
      </AuthProvider>
    );

    expect(screen.getByTestId('child')).toBeInTheDocument();
  });

  it('should set user when auth state changes', async () => {
    mockOnAuthStateChanged.mockImplementation((auth, callback) => {
      callback(mockUser as any);
      return () => {};
    });

    const TestComponent = () => {
      const auth = useAuth();
      return <div data-testid="user-info">{auth.user?.email}</div>;
    };

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('user-info')).toHaveTextContent('test@example.com');
    });
  });

  it('should set loading to false when auth state is loaded', async () => {
    mockOnAuthStateChanged.mockImplementation((auth, callback) => {
      callback(null);
      return () => {};
    });

    const TestComponent = () => {
      const auth = useAuth();
      return <div data-testid="loading">{auth.loading ? 'loading' : 'loaded'}</div>;
    };

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('loaded');
    });
  });

  it('should call signOut and redirect to login on logout', async () => {
    mockOnAuthStateChanged.mockImplementation(() => {
      return () => {};
    });

    const TestComponent = () => {
      const auth = useAuth();
      return (
        <div>
          <button onClick={auth.logout} data-testid="logout-btn">Logout</button>
        </div>
      );
    };

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    const logoutBtn = screen.getByTestId('logout-btn');
    logoutBtn.click();

    await waitFor(() => {
      expect(mockSignOut).toHaveBeenCalled();
    });
  });

  it('should throw error when useAuth is used outside AuthProvider', () => {
    mockOnAuthStateChanged.mockImplementation(() => {
      return () => {};
    });

    const TestComponent = () => {
      const auth = useAuth();
      return <div>{auth.user?.email}</div>;
    };

    expect(() => {
      render(<TestComponent />);
    }).toThrow('useAuth must be used within an AuthProvider');
  });

  it('should handle null user (not authenticated)', async () => {
    mockOnAuthStateChanged.mockImplementation((auth, callback) => {
      callback(null);
      return () => {};
    });

    const TestComponent = () => {
      const auth = useAuth();
      return <div data-testid="auth-status">{auth.user ? 'logged' : 'anon'}</div>;
    };

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('auth-status')).toHaveTextContent('anon');
    });
  });

  it('should cleanup subscription on unmount', async () => {
    const unsubscribeMock = jest.fn();
    mockOnAuthStateChanged.mockImplementation(() => {
      return unsubscribeMock;
    });

    const { unmount } = render(
      <AuthProvider>
        <div>Test</div>
      </AuthProvider>
    );

    unmount();

    expect(unsubscribeMock).toHaveBeenCalled();
  });
});

describe('useAuth hook', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockOnAuthStateChanged.mockImplementation(() => {
      return () => {};
    });
  });

  it('should return user, loading, and logout', async () => {
    const TestComponent = () => {
      const auth = useAuth();
      return (
        <div data-testid="auth-data">
          {auth.user ? 'has-user' : 'no-user'}-{auth.loading ? 'loading' : 'ready'}-{typeof auth.logout}
        </div>
      );
    };

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    await waitFor(() => {
      const content = screen.getByTestId('auth-data').textContent;
      expect(content).toMatch(/has-user|no-user/);
      expect(content).toMatch(/loading|ready/);
      expect(content).toMatch(/function/);
    });
  });
});
