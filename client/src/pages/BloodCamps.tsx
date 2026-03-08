import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Calendar, MapPin, Clock, Users, CheckCircle, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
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

interface BloodCamp {
  id: string;
  name: string;
  organizer: string;
  date: string;
  time: string;
  location: string;
  address: string;
  spotsTotal: number;
  spotsRegistered: number;
  tags: string[];
  status: string;
}

interface CampRegistration {
  id: string;
  campId: string;
}

const BloodCamps = () => {
  const { toast } = useToast();
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['camps'],
    queryFn: () => apiFetch<{ camps: BloodCamp[] }>('/api/v1/camps'),
  });

  const { data: myRegData } = useQuery({
    queryKey: ['my-registrations'],
    queryFn: () => apiFetch<{ registrations: CampRegistration[] }>('/api/v1/camps/my-registrations'),
    enabled: isAuthenticated,
  });

  const registeredCampIds = new Set(myRegData?.registrations.map((r) => r.campId) ?? []);

  const registerMutation = useMutation({
    mutationFn: (campId: string) =>
      apiFetch(`/api/v1/camps/${campId}/register`, { method: 'POST' }),
    onSuccess: () => {
      toast({ title: 'Registration Successful! 🎉', description: "We'll send you a reminder before the camp." });
      queryClient.invalidateQueries({ queryKey: ['camps'] });
      queryClient.invalidateQueries({ queryKey: ['my-registrations'] });
    },
    onError: (err: unknown) => {
      const msg = (err as { error?: string })?.error ?? 'Registration failed.';
      toast({ title: 'Registration Failed', description: msg, variant: 'destructive' });
    },
  });

  const camps = data?.camps ?? [];
  const totalSpots = camps.reduce((a, c) => a + c.spotsTotal, 0);
  const totalRegistered = camps.reduce((a, c) => a + c.spotsRegistered, 0);

  return (
    <Layout>
      <div className="py-10 md:py-16 bg-gradient-to-b from-primary/5 to-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full mb-4">
              <Calendar className="h-5 w-5" />
              <span className="font-semibold">Upcoming Events</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground">Blood Donation Camps</h1>
            <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">
              Find and register for upcoming blood donation camps in your area. Every donation saves up to 3 lives!
            </p>
          </div>

          {/* Stats Bar */}
          {!isLoading && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
              {[
                { label: 'Upcoming Camps', value: camps.length },
                { label: 'Total Spots', value: totalSpots },
                { label: 'Already Registered', value: totalRegistered },
                { label: 'Spots Available', value: totalSpots - totalRegistered },
              ].map((stat) => (
                <Card key={stat.label} className="text-center">
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold text-primary">{stat.value}</div>
                    <div className="text-sm text-muted-foreground">{stat.label}</div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {isError && <p className="text-center text-red-600 py-8">Failed to load camps.</p>}

          <div className="space-y-6">
            {isLoading || !camps
              ? [...Array(3)].map((_, i) => (
                <Card key={i} className="overflow-hidden">
                  <div className="flex flex-col md:flex-row">
                    <div className="bg-primary/5 p-6 flex flex-col items-center justify-center min-w-[140px] border-r border-border/50">
                      <Skeleton className="h-10 w-10 rounded-full mb-3" />
                      <Skeleton className="h-4 w-20 mb-2" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                    <div className="flex-1 p-6">
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                        <div className="flex-1 space-y-3">
                          <Skeleton className="h-6 w-3/4" />
                          <Skeleton className="h-4 w-1/2" />
                          <div className="flex gap-4 pt-2">
                            <Skeleton className="h-4 w-24" />
                            <Skeleton className="h-4 w-24" />
                          </div>
                          <div className="flex gap-2 pt-2">
                            <Skeleton className="h-5 w-16 rounded-full" />
                            <Skeleton className="h-5 w-20 rounded-full" />
                          </div>
                          <div className="pt-4">
                            <div className="flex justify-between mb-2">
                              <Skeleton className="h-3 w-24" />
                              <Skeleton className="h-3 w-20" />
                            </div>
                            <Skeleton className="h-2 w-full rounded-full" />
                          </div>
                        </div>
                        <div className="flex-shrink-0">
                          <Skeleton className="h-10 w-32 rounded-md" />
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))
              : (
                <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-6">
                  {camps.map((camp) => {
                    const spotsLeft = camp.spotsTotal - camp.spotsRegistered;
                    const fillPct = (camp.spotsRegistered / camp.spotsTotal) * 100;
                    const isRegistered = registeredCampIds.has(camp.id);
                    const formattedDate = new Date(camp.date).toLocaleDateString('en-US', {
                      month: 'long', day: 'numeric', year: 'numeric',
                    });

                    return (
                      <motion.div key={camp.id} variants={itemVariants}>
                        <Card className={`overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${isRegistered ? 'border-green-500/50 shadow-md' : ''}`}>
                          <div className="flex flex-col md:flex-row">
                            <div className="bg-primary/10 p-6 flex flex-col items-center justify-center min-w-[140px]">
                              <Calendar className="h-8 w-8 text-primary mb-2" />
                              <div className="text-sm font-bold text-primary text-center">{formattedDate}</div>
                              <div className="text-xs text-muted-foreground mt-1">{camp.time}</div>
                            </div>
                            <div className="flex-1 p-6">
                              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                                <div className="flex-1">
                                  <h3 className="text-xl font-bold text-foreground">{camp.name}</h3>
                                  <p className="text-sm text-muted-foreground mt-1">Organized by {camp.organizer}</p>
                                  <div className="flex flex-wrap items-center gap-3 mt-3 text-sm text-muted-foreground">
                                    <span className="flex items-center gap-1">
                                      <MapPin className="h-3.5 w-3.5" /> {camp.location}
                                    </span>
                                    <span className="flex items-center gap-1">
                                      <Clock className="h-3.5 w-3.5" /> {camp.time}
                                    </span>
                                  </div>
                                  <div className="flex flex-wrap gap-2 mt-3">
                                    {camp.tags.map((tag) => (
                                      <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
                                    ))}
                                  </div>
                                  <div className="mt-4">
                                    <div className="flex justify-between text-xs text-muted-foreground mb-1">
                                      <span><Users className="h-3 w-3 inline mr-1" />{camp.spotsRegistered} registered</span>
                                      <span>{spotsLeft} spots left</span>
                                    </div>
                                    <div className="w-full bg-muted rounded-full h-2">
                                      <div className="bg-primary rounded-full h-2 transition-all" style={{ width: `${fillPct}%` }} />
                                    </div>
                                  </div>
                                </div>
                                <div className="flex-shrink-0">
                                  {isRegistered ? (
                                    <div className="flex items-center gap-2 text-green-600 font-medium px-4 py-2">
                                      <CheckCircle className="h-5 w-5" /> Registered
                                    </div>
                                  ) : (
                                    <Button
                                      disabled={!isAuthenticated || spotsLeft === 0 || registerMutation.isPending}
                                      onClick={() => registerMutation.mutate(camp.id)}
                                      className="bg-primary hover:bg-primary/90 text-primary-foreground"
                                      title={!isAuthenticated ? 'Login to register' : undefined}
                                    >
                                      {isAuthenticated ? 'Register Now' : 'Login to Register'}
                                      <ArrowRight className="h-4 w-4 ml-2" />
                                    </Button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </Card>
                      </motion.div>
                    );
                  })}
                </motion.div>
              )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default BloodCamps;
