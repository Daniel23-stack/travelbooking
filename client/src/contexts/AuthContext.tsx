import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { User, LoginCredentials, RegisterData, AuthResponse, ChangePasswordRequest, PasswordReset, AuthContext as IAuthContext } from '../types/Auth';
import { AuthService } from '../services/AuthService';

// Auth State
interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

// Auth Actions
type AuthAction =
  | { type: 'AUTH_START' }
  | { type: 'AUTH_SUCCESS'; payload: { user: User } }
  | { type: 'AUTH_FAILURE'; payload: { error: string } }
  | { type: 'AUTH_LOGOUT' }
  | { type: 'AUTH_UPDATE_USER'; payload: { user: User } }
  | { type: 'CLEAR_ERROR' };

// Auth Reducer
const authReducer = (state: AuthState, action: AuthAction): AuthState => {
  switch (action.type) {
    case 'AUTH_START':
      return {
        ...state,
        isLoading: true,
        error: null
      };

    case 'AUTH_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        isAuthenticated: true,
        isLoading: false,
        error: null
      };

    case 'AUTH_FAILURE':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: action.payload.error
      };

    case 'AUTH_LOGOUT':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null
      };

    case 'AUTH_UPDATE_USER':
      return {
        ...state,
        user: action.payload.user
      };

    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null
      };

    default:
      return state;
  }
};

// Initial State
const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null
};

// Create Context
const AuthContext = createContext<IAuthContext | undefined>(undefined);

// Auth Provider Component
interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);
  const authService = AuthService.getInstance();

  // Initialize auth state on mount
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const currentUser = authService.getCurrentUser();
        
        if (currentUser && authService.isAuthenticated()) {
          dispatch({
            type: 'AUTH_SUCCESS',
            payload: { user: currentUser }
          });
        } else {
          // Try to refresh token if available
          const refreshResult = await authService.refreshAccessToken();
          if (refreshResult.success) {
            const user = authService.getCurrentUser();
            if (user) {
              dispatch({
                type: 'AUTH_SUCCESS',
                payload: { user }
              });
            } else {
              dispatch({ type: 'AUTH_LOGOUT' });
            }
          } else {
            dispatch({ type: 'AUTH_LOGOUT' });
          }
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        dispatch({ type: 'AUTH_LOGOUT' });
      }
    };

    initializeAuth();
  }, [authService]);

  // Login function
  const login = async (credentials: LoginCredentials): Promise<AuthResponse> => {
    dispatch({ type: 'AUTH_START' });

    try {
      const response = await authService.login(credentials);

      if (response.success && response.user) {
        dispatch({
          type: 'AUTH_SUCCESS',
          payload: { user: response.user }
        });
      } else {
        dispatch({
          type: 'AUTH_FAILURE',
          payload: { error: response.error || 'Login failed' }
        });
      }

      return response;
    } catch (error) {
      const errorMessage = 'An unexpected error occurred during login';
      dispatch({
        type: 'AUTH_FAILURE',
        payload: { error: errorMessage }
      });

      return {
        success: false,
        error: errorMessage
      };
    }
  };

  // Register function
  const register = async (data: RegisterData): Promise<AuthResponse> => {
    dispatch({ type: 'AUTH_START' });

    try {
      const response = await authService.register(data);

      if (response.success && response.user) {
        dispatch({
          type: 'AUTH_SUCCESS',
          payload: { user: response.user }
        });
      } else {
        dispatch({
          type: 'AUTH_FAILURE',
          payload: { error: response.error || 'Registration failed' }
        });
      }

      return response;
    } catch (error) {
      const errorMessage = 'An unexpected error occurred during registration';
      dispatch({
        type: 'AUTH_FAILURE',
        payload: { error: errorMessage }
      });

      return {
        success: false,
        error: errorMessage
      };
    }
  };

  // Logout function
  const logout = async (): Promise<void> => {
    try {
      await authService.logout();
      dispatch({ type: 'AUTH_LOGOUT' });
    } catch (error) {
      console.error('Logout error:', error);
      // Force logout even if service call fails
      dispatch({ type: 'AUTH_LOGOUT' });
    }
  };

  // Refresh token function
  const refreshToken = async (): Promise<boolean> => {
    try {
      const result = await authService.refreshAccessToken();
      
      if (result.success) {
        const user = authService.getCurrentUser();
        if (user) {
          dispatch({
            type: 'AUTH_UPDATE_USER',
            payload: { user }
          });
          return true;
        }
      }
      
      // If refresh fails, logout user
      dispatch({ type: 'AUTH_LOGOUT' });
      return false;
    } catch (error) {
      console.error('Token refresh error:', error);
      dispatch({ type: 'AUTH_LOGOUT' });
      return false;
    }
  };

  // Update profile function
  const updateProfile = async (data: Partial<User>): Promise<boolean> => {
    try {
      if (!state.user) return false;

      // In a real app, this would call an API
      const updatedUser = { ...state.user, ...data };
      
      dispatch({
        type: 'AUTH_UPDATE_USER',
        payload: { user: updatedUser }
      });

      return true;
    } catch (error) {
      console.error('Profile update error:', error);
      return false;
    }
  };

  // Change password function
  const changePassword = async (data: ChangePasswordRequest): Promise<boolean> => {
    try {
      const result = await authService.changePassword(data.currentPassword, data.newPassword);
      return result.success;
    } catch (error) {
      console.error('Password change error:', error);
      return false;
    }
  };

  // Request password reset function
  const requestPasswordReset = async (email: string): Promise<boolean> => {
    try {
      const result = await authService.requestPasswordReset(email);
      return result.success;
    } catch (error) {
      console.error('Password reset request error:', error);
      return false;
    }
  };

  // Reset password function
  const resetPassword = async (data: PasswordReset): Promise<boolean> => {
    try {
      const result = await authService.resetPassword(data.token, data.newPassword);
      return result.success;
    } catch (error) {
      console.error('Password reset error:', error);
      return false;
    }
  };

  // Verify email function
  const verifyEmail = async (token: string): Promise<boolean> => {
    try {
      const result = await authService.verifyEmail(token);
      
      if (result.success && state.user) {
        const updatedUser = { ...state.user, isEmailVerified: true };
        dispatch({
          type: 'AUTH_UPDATE_USER',
          payload: { user: updatedUser }
        });
      }

      return result.success;
    } catch (error) {
      console.error('Email verification error:', error);
      return false;
    }
  };

  // Setup two-factor authentication (placeholder)
  const setupTwoFactor = async () => {
    // This would integrate with a 2FA service
    return {
      secret: 'MOCK_SECRET',
      qrCode: 'data:image/png;base64,mock_qr_code',
      backupCodes: ['123456', '789012', '345678']
    };
  };

  // Enable two-factor authentication (placeholder)
  const enableTwoFactor = async (code: string): Promise<boolean> => {
    // This would verify the TOTP code and enable 2FA
    return code === '123456'; // Mock verification
  };

  // Disable two-factor authentication (placeholder)
  const disableTwoFactor = async (password: string): Promise<boolean> => {
    // This would verify password and disable 2FA
    return password.length > 0; // Mock verification
  };

  // Clear error function
  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  // Context value
  const contextValue: IAuthContext = {
    user: state.user,
    isAuthenticated: state.isAuthenticated,
    isLoading: state.isLoading,
    login,
    register,
    logout,
    refreshToken,
    updateProfile,
    changePassword,
    requestPasswordReset,
    resetPassword,
    verifyEmail,
    setupTwoFactor,
    enableTwoFactor,
    disableTwoFactor
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use auth context
export const useAuth = (): IAuthContext => {
  const context = useContext(AuthContext);
  
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
};

// Higher-order component for protected routes
export const withAuth = <P extends object>(
  Component: React.ComponentType<P>
): React.FC<P> => {
  return (props: P) => {
    const { isAuthenticated, isLoading } = useAuth();

    if (isLoading) {
      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
        </div>
      );
    }

    if (!isAuthenticated) {
      // In a real app, redirect to login page
      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Authentication Required</h2>
            <p className="text-gray-600">Please log in to access this page.</p>
          </div>
        </div>
      );
    }

    return <Component {...props} />;
  };
};

export default AuthContext;
