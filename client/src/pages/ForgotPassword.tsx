import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Mail, KeyRound, Lock } from 'lucide-react';

type Step = 'email' | 'otp';

const ForgotPassword = () => {
    const [step, setStep] = useState<Step>('email');
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();
    const navigate = useNavigate();

    const handleSendOTP = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            await apiFetch('/api/v1/auth/forgot-password', {
                method: 'POST',
                body: JSON.stringify({ email }),
            });
            toast({
                title: 'Reset code sent',
                description: 'Check your email for a 6-digit code. It expires in 15 minutes.',
            });
            setStep('otp');
        } catch (err: unknown) {
            toast({
                title: 'Error',
                description: err instanceof Error ? err.message : 'Failed to send reset code',
                variant: 'destructive',
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            toast({ title: 'Passwords do not match', variant: 'destructive' });
            return;
        }
        setIsLoading(true);
        try {
            await apiFetch('/api/v1/auth/reset-password', {
                method: 'POST',
                body: JSON.stringify({ email, otp, newPassword }),
            });
            toast({
                title: 'Password reset successfully!',
                description: 'You can now log in with your new password.',
            });
            navigate('/');
        } catch (err: unknown) {
            toast({
                title: 'Error',
                description: err instanceof Error ? err.message : 'Invalid or expired code',
                variant: 'destructive',
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-red-50 to-white flex items-center justify-center p-4">
            <Card className="w-full max-w-md shadow-lg">
                <CardHeader className="text-center">
                    <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
                        {step === 'email' ? (
                            <Mail className="h-7 w-7 text-red-600" />
                        ) : (
                            <KeyRound className="h-7 w-7 text-red-600" />
                        )}
                    </div>
                    <CardTitle className="text-2xl font-bold">
                        {step === 'email' ? 'Forgot password?' : 'Enter reset code'}
                    </CardTitle>
                    <CardDescription>
                        {step === 'email'
                            ? "Enter your email and we'll send you a 6-digit reset code."
                            : `We sent a 6-digit code to ${email}. Enter it below along with your new password.`}
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    {step === 'email' ? (
                        <form onSubmit={handleSendOTP} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="email">Email address</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="you@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                            <Button
                                type="submit"
                                className="w-full bg-red-600 hover:bg-red-700"
                                disabled={isLoading}
                            >
                                {isLoading ? 'Sending...' : 'Send reset code'}
                            </Button>
                            <Button
                                type="button"
                                variant="ghost"
                                className="w-full"
                                onClick={() => navigate('/')}
                            >
                                <ArrowLeft className="mr-2 h-4 w-4" /> Back to home
                            </Button>
                        </form>
                    ) : (
                        <form onSubmit={handleResetPassword} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="otp">6-digit code</Label>
                                <Input
                                    id="otp"
                                    type="text"
                                    placeholder="123456"
                                    maxLength={6}
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value.replace(/\D/, ''))}
                                    required
                                    className="text-center text-2xl tracking-widest font-mono"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="newPassword">
                                    <Lock className="inline h-3 w-3 mr-1" />New password
                                </Label>
                                <Input
                                    id="newPassword"
                                    type="password"
                                    placeholder="Minimum 8 characters"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    minLength={8}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="confirmPassword">Confirm new password</Label>
                                <Input
                                    id="confirmPassword"
                                    type="password"
                                    placeholder="Repeat new password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                />
                            </div>
                            <Button
                                type="submit"
                                className="w-full bg-red-600 hover:bg-red-700"
                                disabled={isLoading}
                            >
                                {isLoading ? 'Resetting...' : 'Reset password'}
                            </Button>
                            <Button
                                type="button"
                                variant="ghost"
                                className="w-full"
                                onClick={() => setStep('email')}
                            >
                                <ArrowLeft className="mr-2 h-4 w-4" /> Back
                            </Button>
                        </form>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};

export default ForgotPassword;
