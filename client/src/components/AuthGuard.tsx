import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

interface AuthGuardProps {
    children: React.ReactNode;
}

/**
 * Wraps a route and redirects unauthenticated users to the home page.
 * Shows a toast message explaining why they were redirected.
 */
const AuthGuard = ({ children }: AuthGuardProps) => {
    const { isAuthenticated, isLoading } = useAuth();
    const navigate = useNavigate();
    const { toast } = useToast();

    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            toast({
                title: 'Sign in required',
                description: 'Please sign in to access this page.',
                variant: 'destructive',
            });
            navigate('/', { replace: true });
        }
    }, [isAuthenticated, isLoading, navigate, toast]);

    // Show nothing while checking auth state to avoid flash of content
    if (isLoading) return null;
    if (!isAuthenticated) return null;

    return <>{children}</>;
};

export default AuthGuard;
