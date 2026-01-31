/**
 * Auth Context Provider
 * 
 * WHY: Manage authentication state across the entire app.
 * React Context provides a way to share state without prop drilling.
 * 
 * FEATURES:
 * - Tracks current user
 * - Provides login/logout functions
 * - Loading state for initial auth check
 * 
 * PATTERN: Context + Provider pattern is standard for global state in React.
 */

'use client';

import {
    createContext,
    useContext,
    useEffect,
    useState,
    ReactNode,
} from 'react';
import {
    User,
    onAuthStateChanged,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    GoogleAuthProvider,
    signInWithPopup,
} from 'firebase/auth';
import { auth } from '@/lib/firebase';

interface AuthContextType {
    user: User | null;
    loading: boolean;
    signIn: (email: string, password: string) => Promise<void>;
    signUp: (email: string, password: string) => Promise<void>;
    signInWithGoogle: () => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    // Listen for auth state changes
    useEffect(() => {
        // If auth isn't initialized, set loading to false
        if (!auth) {
            setLoading(false);
            return;
        }

        const unsubscribe = onAuthStateChanged(auth, (user) => {
            setUser(user);
            setLoading(false);
        });

        // Cleanup subscription
        return () => unsubscribe();
    }, []);

    // Sign in with email/password
    const signIn = async (email: string, password: string) => {
        if (!auth) throw new Error('Firebase not initialized');
        await signInWithEmailAndPassword(auth, email, password);
    };

    // Sign up with email/password
    const signUp = async (email: string, password: string) => {
        if (!auth) throw new Error('Firebase not initialized');
        await createUserWithEmailAndPassword(auth, email, password);
    };

    // Sign in with Google
    const signInWithGoogle = async () => {
        if (!auth) throw new Error('Firebase not initialized');
        const provider = new GoogleAuthProvider();
        await signInWithPopup(auth, provider);
    };

    // Sign out
    const logout = async () => {
        if (!auth) throw new Error('Firebase not initialized');
        await signOut(auth);
    };

    const value = {
        user,
        loading,
        signIn,
        signUp,
        signInWithGoogle,
        logout,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

/**
 * Hook to access auth context
 * 
 * WHY: Custom hook ensures context is used correctly.
 * Throws an error if used outside AuthProvider.
 */
export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
