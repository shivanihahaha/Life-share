import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { User, Droplet, Phone, Mail, Calendar, Heart, MapPin, Clock, CheckCircle, Building2, Edit3, Save, X, LogOut, ToggleLeft, ToggleRight, Ban, Camera } from 'lucide-react';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { apiFetch, API_URL } from '@/lib/api';
import { useNavigate } from 'react-router-dom';

// ─── Types ────────────────────────────────────────────────────────────────────
interface UserProfile {
    id: string;
    email: string;
    name: string | null;
    bloodType: string | null;
    phone: string | null;
    profilePhoto: string | null;
    isAvailableToDonate: boolean;
    createdAt: string;
    _count: { donations: number; bloodRequests: number; campRegistrations: number };
}

interface Donation {
    id: string;
    bloodType: string;
    donationDate: string;
    donationTime: string;
    status: string;
    notes: string | null;
    center: { name: string; address: string } | null;
}

interface BloodRequest {
    id: string;
    patientName: string;
    bloodGroup: string;
    unitsNeeded: number;
    hospital: string;
    urgency: string;
    status: string;
    createdAt: string;
}

interface CampRegistration {
    id: string;
    createdAt: string;
    camp: {
        id: string;
        name: string;
        organizer: string;
        date: string;
        time: string;
        location: string;
        status: string;
    };
}

const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const donationStatusColor = (s: string) =>
    s === 'completed' ? 'bg-green-100 text-green-800' :
        s === 'cancelled' ? 'bg-red-100 text-red-800' :
            'bg-blue-100 text-blue-800';

const urgencyColor = (u: string) =>
    u === 'critical' ? 'bg-red-100 text-red-800 animate-pulse' :
        u === 'high' ? 'bg-orange-100 text-orange-800' :
            'bg-yellow-100 text-yellow-800';

// ─── Component ────────────────────────────────────────────────────────────────
const Profile = () => {
    const { toast } = useToast();
    const { logout } = useAuth();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [editing, setEditing] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [form, setForm] = useState({ name: '', phone: '', bloodType: '' });

    // Fetch profile
    const { data: profileData, isLoading: profileLoading } = useQuery({
        queryKey: ['my-profile'],
        queryFn: () => apiFetch<{ user: UserProfile }>('/api/v1/users/me'),
        staleTime: 60_000,
    });

    // Fetch activity (donations, requests, camps)
    const { data: activityData, isLoading: activityLoading } = useQuery({
        queryKey: ['my-activity'],
        queryFn: () =>
            apiFetch<{
                donations: Donation[];
                bloodRequests: BloodRequest[];
                campRegistrations: CampRegistration[];
            }>('/api/v1/users/me/activity'),
    });

    const user = profileData?.user;

    // Update profile mutation
    const updateMutation = useMutation({
        mutationFn: (data: { name?: string; phone?: string; bloodType?: string; isAvailableToDonate?: boolean }) =>
            apiFetch('/api/v1/users/me', { method: 'PATCH', body: JSON.stringify(data) }),
        onSuccess: () => {
            toast({ title: 'Profile updated! ✅' });
            setEditing(false);
            queryClient.invalidateQueries({ queryKey: ['my-profile'] });
        },
        onError: () => {
            toast({ title: 'Update failed', variant: 'destructive' });
        },
    });

    // Cancel donation mutation
    const cancelDonationMutation = useMutation({
        mutationFn: (id: string) =>
            apiFetch(`/api/v1/donations/${id}/cancel`, { method: 'PATCH' }),
        onSuccess: () => {
            toast({ title: 'Donation cancelled' });
            queryClient.invalidateQueries({ queryKey: ['my-activity'] });
        },
        onError: () => toast({ title: 'Failed to cancel donation', variant: 'destructive' }),
    });

    // Cancel blood request mutation
    const cancelRequestMutation = useMutation({
        mutationFn: (id: string) =>
            apiFetch(`/api/v1/blood-requests/${id}`, { method: 'DELETE' }),
        onSuccess: () => {
            toast({ title: 'Blood request cancelled' });
            queryClient.invalidateQueries({ queryKey: ['my-activity'] });
        },
        onError: () => toast({ title: 'Failed to cancel request', variant: 'destructive' }),
    });

    // Availability toggle mutation
    const availabilityMutation = useMutation({
        mutationFn: (isAvailableToDonate: boolean) =>
            apiFetch('/api/v1/users/me', { method: 'PATCH', body: JSON.stringify({ isAvailableToDonate }) }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['my-profile'] });
            toast({ title: user?.isAvailableToDonate ? 'Marked as unavailable' : 'Marked as available to donate 🩸' });
        },
        onError: () => toast({ title: 'Failed to update availability', variant: 'destructive' }),
    });

    // Upload photo mutation
    const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
            toast({ title: 'File too large', description: 'Maximum file size is 5MB', variant: 'destructive' });
            return;
        }

        setIsUploading(true);
        const formData = new FormData();
        formData.append('photo', file);

        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_URL}/api/v1/users/me/photo`, {
                method: 'POST',
                headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
                body: formData,
            });

            if (!res.ok) throw new Error('Failed to upload');

            toast({ title: 'Profile photo updated! 📸' });
            queryClient.invalidateQueries({ queryKey: ['my-profile'] });
        } catch (err) {
            toast({ title: 'Upload failed', variant: 'destructive' });
        } finally {
            setIsUploading(false);
        }
    };

    const startEditing = () => {
        setForm({ name: user?.name ?? '', phone: user?.phone ?? '', bloodType: user?.bloodType ?? '' });
        setEditing(true);
    };

    const handleSave = () => updateMutation.mutate(form);

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    // ── Render ─────────────────────────────────────────────────────────────────
    return (
        <Layout>
            <div className="py-10 md:py-14 bg-gradient-to-b from-primary/5 to-background min-h-screen">
                <div className="max-w-4xl mx-auto px-4 sm:px-6">

                    {/* ── Profile Header ── */}
                    <Card className="mb-6 overflow-hidden shadow-md">
                        <div className="h-3 bg-gradient-to-r from-crimson-500 to-crimson-700" />
                        <CardContent className="p-6">
                            {profileLoading ? (
                                <div className="flex gap-5 items-center">
                                    <Skeleton className="h-20 w-20 rounded-full" />
                                    <div className="space-y-2 flex-1">
                                        <Skeleton className="h-6 w-48" />
                                        <Skeleton className="h-4 w-64" />
                                        <Skeleton className="h-4 w-36" />
                                    </div>
                                </div>
                            ) : user ? (
                                <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                                    {/* Avatar */}
                                    <div className="relative group h-24 w-24 rounded-full flex shrink-0 border-4 border-crimson-200 overflow-hidden bg-crimson-100">
                                        {user.profilePhoto ? (
                                            <img src={user.profilePhoto} alt="Profile" className="h-full w-full object-cover" />
                                        ) : (
                                            <div className="h-full w-full flex items-center justify-center text-crimson-600 font-bold text-4xl">
                                                {user.name ? user.name.charAt(0).toUpperCase() : <User className="h-10 w-10" />}
                                            </div>
                                        )}

                                        {/* Hover Overlay */}
                                        <label className={`absolute inset-0 bg-black/50 text-white flex flex-col items-center justify-center cursor-pointer transition-opacity ${isUploading ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                                            <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} disabled={isUploading} />
                                            {isUploading ? (
                                                <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            ) : (
                                                <>
                                                    <Camera className="h-6 w-6 mb-1" />
                                                    <span className="text-[10px] font-semibold tracking-wider uppercase">Upload</span>
                                                </>
                                            )}
                                        </label>
                                    </div>

                                    {/* Info */}
                                    <div className="flex-1">
                                        <div className="flex flex-wrap items-center gap-3 mb-1">
                                            <h1 className="text-2xl font-bold text-foreground">{user.name ?? 'Anonymous Donor'}</h1>
                                            {user.bloodType && (
                                                <Badge className="bg-crimson-100 text-crimson-700 border border-crimson-200">
                                                    <Droplet className="h-3 w-3 mr-1" />{user.bloodType}
                                                </Badge>
                                            )}
                                        </div>
                                        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                                            <span className="flex items-center gap-1"><Mail className="h-3.5 w-3.5" />{user.email}</span>
                                            {user.phone && <span className="flex items-center gap-1"><Phone className="h-3.5 w-3.5" />{user.phone}</span>}
                                            <span className="flex items-center gap-1">
                                                <Calendar className="h-3.5 w-3.5" />
                                                Member since {new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
                                            </span>
                                        </div>

                                        {/* Stats row */}
                                        <div className="flex gap-5 mt-3">
                                            {[
                                                { label: 'Donations', value: user._count.donations, icon: <Heart className="h-3.5 w-3.5 text-crimson-500" /> },
                                                { label: 'Requests', value: user._count.bloodRequests, icon: <Droplet className="h-3.5 w-3.5 text-crimson-500" /> },
                                                { label: 'Camps', value: user._count.campRegistrations, icon: <Building2 className="h-3.5 w-3.5 text-crimson-500" /> },
                                            ].map((s) => (
                                                <div key={s.label} className="text-center">
                                                    <div className="flex items-center gap-1 text-lg font-bold text-foreground">{s.icon}{s.value}</div>
                                                    <div className="text-xs text-muted-foreground">{s.label}</div>
                                                </div>
                                            ))}
                                        </div>

                                        {/* H4: Donation milestone badges */}
                                        {user._count.donations > 0 && (
                                            <div className="flex flex-wrap gap-2 mt-3">
                                                {[
                                                    { min: 1, label: '🩸 First Drop', color: 'bg-red-50 text-red-600 border-red-200' },
                                                    { min: 5, label: '💪 Regular Donor', color: 'bg-orange-50 text-orange-600 border-orange-200' },
                                                    { min: 10, label: '🏅 Hero Donor', color: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
                                                    { min: 25, label: '🏆 Lifesaver Elite', color: 'bg-purple-50 text-purple-700 border-purple-200' },
                                                ]
                                                    .filter((b) => user._count.donations >= b.min)
                                                    .map((b) => (
                                                        <span key={b.label} className={`text-xs font-medium px-2.5 py-1 rounded-full border ${b.color}`}>
                                                            {b.label}
                                                        </span>
                                                    ))}
                                                <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-crimson-50 text-crimson-700 border border-crimson-200">
                                                    ❤️ {user._count.donations * 3} lives potentially saved
                                                </span>
                                            </div>
                                        )}
                                    </div>


                                    {/* Actions */}
                                    <div className="flex flex-col gap-2 justify-start">
                                        {/* Availability toggle */}
                                        <button
                                            onClick={() => availabilityMutation.mutate(!user.isAvailableToDonate)}
                                            disabled={availabilityMutation.isPending}
                                            className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${user.isAvailableToDonate
                                                ? 'bg-green-50 border-green-300 text-green-700 hover:bg-green-100'
                                                : 'bg-gray-50 border-gray-300 text-gray-500 hover:bg-gray-100'
                                                }`}
                                            title="Toggle your donor availability"
                                        >
                                            {user.isAvailableToDonate
                                                ? <ToggleRight className="h-4 w-4" />
                                                : <ToggleLeft className="h-4 w-4" />}
                                            {user.isAvailableToDonate ? 'Available to Donate' : 'Not Available'}
                                        </button>
                                        {!editing && (
                                            <Button variant="outline" size="sm" onClick={startEditing}>
                                                <Edit3 className="h-4 w-4 mr-1" /> Edit Profile
                                            </Button>
                                        )}
                                        <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-destructive" onClick={handleLogout}>
                                            <LogOut className="h-4 w-4 mr-1" /> Log Out
                                        </Button>
                                    </div>
                                </div>
                            ) : null}

                            {/* ── Inline Edit Form ── */}
                            {editing && (
                                <div className="mt-5 pt-5 border-t space-y-4">
                                    <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Edit Profile</h3>
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-sm font-medium mb-1 block">Full Name</label>
                                            <Input
                                                value={form.name}
                                                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                                                placeholder="Your full name"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium mb-1 block">Phone Number</label>
                                            <Input
                                                value={form.phone}
                                                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                                                placeholder="+91 98765 43210"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium mb-1 block">Blood Type</label>
                                            <Select value={form.bloodType} onValueChange={(v) => setForm((p) => ({ ...p, bloodType: v }))}>
                                                <SelectTrigger><SelectValue placeholder="Select blood type" /></SelectTrigger>
                                                <SelectContent>
                                                    {bloodGroups.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button onClick={handleSave} disabled={updateMutation.isPending} className="bg-crimson-600 hover:bg-crimson-700">
                                            <Save className="h-4 w-4 mr-1" />
                                            {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
                                        </Button>
                                        <Button variant="outline" onClick={() => setEditing(false)}>
                                            <X className="h-4 w-4 mr-1" /> Cancel
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* ── Tabs ── */}
                    <Tabs defaultValue="donations">
                        <TabsList className="mb-4 w-full grid grid-cols-3">
                            <TabsTrigger value="donations">
                                <Heart className="h-4 w-4 mr-1.5" />Donations
                            </TabsTrigger>
                            <TabsTrigger value="requests">
                                <Droplet className="h-4 w-4 mr-1.5" />Blood Requests
                            </TabsTrigger>
                            <TabsTrigger value="camps">
                                <Building2 className="h-4 w-4 mr-1.5" />Camps
                            </TabsTrigger>
                        </TabsList>

                        {/* ── Donation History ── */}
                        <TabsContent value="donations">
                            <Card>
                                <CardHeader><CardTitle className="text-base">Donation History</CardTitle></CardHeader>
                                <CardContent>
                                    {activityLoading ? (
                                        <div className="space-y-3">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
                                    ) : !activityData?.donations.length ? (
                                        <EmptyState icon={<Heart className="h-8 w-8" />} message="No donations yet. Schedule your first one!" link="/donate" linkText="Schedule Now →" />
                                    ) : (
                                        <div className="space-y-3">
                                            {activityData.donations.map((d) => (
                                                <div key={d.id} className="flex items-start gap-4 p-4 rounded-lg border bg-card hover:bg-muted/30 transition-colors">
                                                    <div className="h-10 w-10 rounded-full bg-crimson-100 flex items-center justify-center shrink-0">
                                                        <Heart className="h-5 w-5 text-crimson-600" />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex flex-wrap items-center gap-2 mb-1">
                                                            <span className="font-semibold">{d.bloodType} Blood</span>
                                                            <Badge className={`text-xs ${donationStatusColor(d.status)}`}>{d.status}</Badge>
                                                        </div>
                                                        <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                                                            <span className="flex items-center gap-1">
                                                                <Calendar className="h-3.5 w-3.5" />
                                                                {new Date(d.donationDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                            </span>
                                                            <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{d.donationTime}</span>
                                                            {d.center && (
                                                                <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{d.center.name}</span>
                                                            )}
                                                        </div>
                                                    </div>
                                                    {d.status === 'scheduled' && (
                                                        <Button
                                                            size="sm"
                                                            variant="ghost"
                                                            className="text-red-500 hover:bg-red-50 hover:text-red-700 shrink-0"
                                                            onClick={() => cancelDonationMutation.mutate(d.id)}
                                                            disabled={cancelDonationMutation.isPending}
                                                        >
                                                            <Ban className="h-3.5 w-3.5 mr-1" /> Cancel
                                                        </Button>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </TabsContent>

                        {/* ── Blood Requests ── */}
                        <TabsContent value="requests">
                            <Card>
                                <CardHeader><CardTitle className="text-base">My Blood Requests</CardTitle></CardHeader>
                                <CardContent>
                                    {activityLoading ? (
                                        <div className="space-y-3">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
                                    ) : !activityData?.bloodRequests.length ? (
                                        <EmptyState icon={<Droplet className="h-8 w-8" />} message="You haven't posted any blood requests." link="/seekers" linkText="View Requests →" />
                                    ) : (
                                        <div className="space-y-3">
                                            {activityData.bloodRequests.map((r) => (
                                                <div key={r.id} className="flex items-start gap-4 p-4 rounded-lg border bg-card hover:bg-muted/30 transition-colors">
                                                    <div className="h-10 w-10 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                                                        <Droplet className="h-5 w-5 text-red-600" />
                                                    </div>
                                                    <div className="flex-1">
                                                        <div className="flex flex-wrap items-center gap-2 mb-1">
                                                            <span className="font-semibold">{r.patientName}</span>
                                                            <Badge className={`text-xs font-bold border border-crimson-300 text-crimson-700`}>{r.bloodGroup}</Badge>
                                                            <Badge className={`text-xs ${urgencyColor(r.urgency)}`}>{r.urgency}</Badge>
                                                            {r.status === 'fulfilled' && <Badge className="text-xs bg-green-100 text-green-800"><CheckCircle className="h-3 w-3 mr-1" />Fulfilled</Badge>}
                                                        </div>
                                                        <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                                                            <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{r.hospital}</span>
                                                            <span className="flex items-center gap-1"><Heart className="h-3.5 w-3.5" />{r.unitsNeeded} units</span>
                                                            <span className="flex items-center gap-1">
                                                                <Calendar className="h-3.5 w-3.5" />
                                                                {new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    {r.status === 'open' && (
                                                        <Button
                                                            size="sm"
                                                            variant="ghost"
                                                            className="text-red-500 hover:bg-red-50 hover:text-red-700 shrink-0"
                                                            onClick={() => cancelRequestMutation.mutate(r.id)}
                                                            disabled={cancelRequestMutation.isPending}
                                                        >
                                                            <Ban className="h-3.5 w-3.5 mr-1" /> Cancel
                                                        </Button>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </TabsContent>

                        {/* ── Camp Registrations ── */}
                        <TabsContent value="camps">
                            <Card>
                                <CardHeader><CardTitle className="text-base">Camp Registrations</CardTitle></CardHeader>
                                <CardContent>
                                    {activityLoading ? (
                                        <div className="space-y-3">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
                                    ) : !activityData?.campRegistrations.length ? (
                                        <EmptyState icon={<Building2 className="h-8 w-8" />} message="No camp registrations yet." link="/camps" linkText="Find Camps →" />
                                    ) : (
                                        <div className="space-y-3">
                                            {activityData.campRegistrations.map((reg) => {
                                                const camp = reg.camp;
                                                const isUpcoming = new Date(camp.date) >= new Date();
                                                return (
                                                    <div key={reg.id} className="flex items-start gap-4 p-4 rounded-lg border bg-card hover:bg-muted/30 transition-colors">
                                                        <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                                                            <Building2 className="h-5 w-5 text-blue-600" />
                                                        </div>
                                                        <div className="flex-1">
                                                            <div className="flex flex-wrap items-center gap-2 mb-1">
                                                                <span className="font-semibold">{camp.name}</span>
                                                                <Badge className={isUpcoming ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}>
                                                                    {isUpcoming ? 'Upcoming' : 'Completed'}
                                                                </Badge>
                                                            </div>
                                                            <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                                                                <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{camp.location}</span>
                                                                <span className="flex items-center gap-1">
                                                                    <Calendar className="h-3.5 w-3.5" />
                                                                    {new Date(camp.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                                </span>
                                                                <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{camp.time}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </TabsContent>
                    </Tabs>
                </div>
            </div>
        </Layout>
    );
};

// ─── Empty State helper ───────────────────────────────────────────────────────
const EmptyState = ({ icon, message, link, linkText }: { icon: React.ReactNode; message: string; link: string; linkText: string }) => (
    <div className="text-center py-12 text-muted-foreground">
        <div className="mb-3 flex justify-center opacity-30">{icon}</div>
        <p className="mb-3">{message}</p>
        <a href={link} className="text-crimson-600 hover:underline text-sm font-medium">{linkText}</a>
    </div>
);

export default Profile;
