import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Heart, MapPin, Phone, Search, Navigation, Radio } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { apiFetch } from '@/lib/api';
import Layout from '@/components/Layout';
import { motion } from 'framer-motion';

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
};

interface BloodRequest {
  id: string;
  patientName: string;
  bloodGroup: string;
  unitsNeeded: number;
  hospital: string;
  address: string;
  phone: string;
  urgency: string;
  reason: string | null;
  status: string;
  createdAt: string;
  user?: { name: string | null } | null;
}

const compatibilityMap: Record<string, string[]> = {
  'A+': ['A+', 'A-', 'O+', 'O-'],
  'A-': ['A-', 'O-'],
  'B+': ['B+', 'B-', 'O+', 'O-'],
  'B-': ['B-', 'O-'],
  'AB+': ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'], // universal receiver
  'AB-': ['A-', 'B-', 'AB-', 'O-'],
  'O+': ['O+', 'O-'],
  'O-': ['O-'], // universal donor (can only receive O-)
};

const urgencyConfig: Record<string, { label: string; className: string }> = {
  critical: { label: 'Critical', className: 'bg-destructive text-destructive-foreground animate-pulse' },
  high: { label: 'High', className: 'bg-orange-500 text-white' },
  medium: { label: 'Medium', className: 'bg-yellow-500 text-white' },
};

const POLL_INTERVAL = 30_000; // 30 seconds — H2

const SeekersConnect = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterGroup, setFilterGroup] = useState('');
  const [showCompatible, setShowCompatible] = useState(false);
  const [respondedTo, setRespondedTo] = useState<string[]>([]);
  const { toast } = useToast();
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const { data, isLoading, isError, dataUpdatedAt } = useQuery({
    queryKey: ['blood-requests', filterGroup],
    queryFn: () =>
      apiFetch<{ requests: BloodRequest[] }>(
        `/api/v1/blood-requests${filterGroup ? `?bloodGroup=${encodeURIComponent(filterGroup)}` : ''}`
      ),
    refetchInterval: POLL_INTERVAL,
    refetchIntervalInBackground: false, // only poll when the tab is active
  });

  const respondMutation = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/api/v1/blood-requests/${id}/respond`, { method: 'PATCH' }),
    onSuccess: (_data, id) => {
      setRespondedTo((prev) => [...prev, id]);
      toast({ title: 'Response Sent! ❤️', description: 'The requester will be notified.' });
      queryClient.invalidateQueries({ queryKey: ['blood-requests'] });
    },
    onError: () => {
      toast({ title: 'Failed', description: 'Could not send response.', variant: 'destructive' });
    },
  });

  const requests = (data?.requests ?? []).filter((r) => {
    // 1. Search term (Patient name or hospital)
    const q = searchTerm.toLowerCase();
    const matchesSearch = !searchTerm || r.patientName.toLowerCase().includes(q) || r.hospital.toLowerCase().includes(q);

    // 2. Blood group filter
    let matchesGroup = true;
    if (filterGroup) {
      if (showCompatible) {
        // If "I am [filterGroup]", show requests that can receive my blood
        // A person with A+ can donate to A+ and AB+
        // Meaning the request's blood group must be one that can receive from [filterGroup]
        // Example: If I am O-, I can donate to ANYONE. 
        // Wait, the map defines who I can RECEIVE from.
        // Let's do: A person with blood group `filterGroup` can donate to `r.bloodGroup`
        // So `filterGroup` must be in compatibilityMap[r.bloodGroup]
        matchesGroup = compatibilityMap[r.bloodGroup]?.includes(filterGroup) ?? false;
      } else {
        matchesGroup = r.bloodGroup === filterGroup;
      }
    }

    return matchesSearch && matchesGroup;
  });

  const lastUpdated = dataUpdatedAt
    ? new Date(dataUpdatedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    : null;

  return (
    <Layout>
      <div className="py-10 md:py-16 bg-gradient-to-b from-primary/5 to-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Header */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full mb-4">
              <Heart className="h-5 w-5" />
              <span className="font-semibold">Donor-Seeker Connect</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground">People Who Need Blood</h1>
            <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">
              See who needs blood near you. Respond to a request and help save a life today.
            </p>

            {/* H2: Live indicator */}
            <div className="flex items-center justify-center gap-2 mt-3 text-xs text-muted-foreground">
              <Radio className="h-3.5 w-3.5 text-green-500 animate-pulse" />
              <span>Live — auto-refreshes every 30s</span>
              {lastUpdated && <span className="opacity-60">· Last updated {lastUpdated}</span>}
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-col gap-4 mb-8 max-w-2xl mx-auto">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name or hospital"
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <select
                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                value={filterGroup}
                onChange={(e) => setFilterGroup(e.target.value)}
              >
                <option value="">All Blood Groups</option>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>

            {/* Compatibility toggle */}
            {filterGroup && (
              <div className="flex items-center justify-end">
                <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer bg-muted/50 px-3 py-1.5 rounded-full border hover:bg-muted transition-colors">
                  <input
                    type="checkbox"
                    className="rounded border-gray-300 text-primary w-4 h-4 cursor-pointer"
                    checked={showCompatible}
                    onChange={(e) => setShowCompatible(e.target.checked)}
                  />
                  <span>Show patients who can receive my <strong>{filterGroup}</strong> blood</span>
                </label>
              </div>
            )}
          </div>

          {isError && <p className="text-center text-red-600 py-8">Failed to load requests.</p>}

          {/* Seekers List */}
          <div className="space-y-4">
            {isLoading
              ? [...Array(4)].map((_, i) => (
                <Card key={i}><CardContent className="p-5 space-y-3">
                  <Skeleton className="h-5 w-1/3" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </CardContent></Card>
              ))
              : (
                <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-4">
                  {requests.map((req) => {
                    const urgency = urgencyConfig[req.urgency] ?? urgencyConfig.medium;
                    const hasResponded = respondedTo.includes(req.id);
                    const timeAgo = new Date(req.createdAt).toLocaleDateString();

                    return (
                      <motion.div key={req.id} variants={itemVariants}>
                        <Card className={`transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${hasResponded ? 'border-green-500/50 bg-green-50/30 shadow-md' : ''}`}>
                          <CardContent className="p-5">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                              <div className="flex-1">
                                <div className="flex flex-wrap items-center gap-3 mb-2">
                                  <h3 className="font-bold text-lg text-foreground">{req.patientName}</h3>
                                  <Badge className={urgency.className}>{urgency.label}</Badge>
                                  <Badge variant="outline" className="font-bold text-base border-primary text-primary">
                                    {req.bloodGroup}
                                  </Badge>
                                  <span className="text-xs text-muted-foreground">{timeAgo}</span>
                                </div>
                                {req.reason && <p className="text-sm text-muted-foreground mb-2">{req.reason}</p>}
                                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                                  <span className="flex items-center gap-1">
                                    <Heart className="h-3.5 w-3.5 text-destructive" /> {req.unitsNeeded} units needed
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <MapPin className="h-3.5 w-3.5" /> {req.hospital}
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Phone className="h-3.5 w-3.5" /> {req.phone}
                                  </span>
                                </div>
                                <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                                  <Navigation className="h-3 w-3" />
                                  <span>{req.address}</span>
                                </div>
                              </div>
                              <div className="flex gap-2">
                                {hasResponded ? (
                                  <div className="text-green-600 font-medium flex items-center gap-1">
                                    <Heart className="h-5 w-5 fill-green-600" /> You responded
                                  </div>
                                ) : (
                                  <Button
                                    variant="outline"
                                    className="border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                                    disabled={!isAuthenticated || respondMutation.isPending}
                                    onClick={() => respondMutation.mutate(req.id)}
                                    title={!isAuthenticated ? 'Login to respond' : undefined}
                                  >
                                    <Heart className="h-4 w-4 mr-2" />
                                    {isAuthenticated ? 'I Can Donate' : 'Login to Donate'}
                                  </Button>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    );
                  })}
                </motion.div>
              )}

            {!isLoading && requests.length === 0 && (
              <div className="text-center py-10 text-muted-foreground">
                No blood requests found matching your criteria.
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default SeekersConnect;
