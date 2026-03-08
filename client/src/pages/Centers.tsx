import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { MapPin, Phone, Clock, Search, Droplet, ExternalLink, Map as MapIcon, List } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { apiFetch } from '@/lib/api';
import Layout from '@/components/Layout';
import MapView from '@/components/MapView';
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

interface DonationCenter {
  id: string;
  name: string;
  address: string;
  phone: string;
  hours: string;
  latitude: number;
  longitude: number;
  availability: string;
}

const availabilityColor = (level: string) => {
  if (level === 'High') return 'bg-green-100 text-green-800';
  if (level === 'Medium') return 'bg-yellow-100 text-yellow-800';
  return 'bg-red-100 text-red-800';
};

interface CentersResponse {
  centers: DonationCenter[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

const Centers = () => {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [view, setView] = useState<'split' | 'list' | 'map'>('split');
  const [page, setPage] = useState(1);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['centers', debouncedSearch, page],
    queryFn: () =>
      apiFetch<CentersResponse>(
        `/api/v1/centers?page=${page}&limit=20${debouncedSearch ? `&search=${encodeURIComponent(debouncedSearch)}` : ''}`
      ),
  });

  const centers = data?.centers ?? [];
  const pagination = data?.pagination;

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearch(val);
    setPage(1); // Reset page on new search
    clearTimeout((window as unknown as { _searchTimer?: ReturnType<typeof setTimeout> })._searchTimer);
    (window as unknown as { _searchTimer?: ReturnType<typeof setTimeout> })._searchTimer = setTimeout(
      () => setDebouncedSearch(val),
      300
    );
  };

  const handleCardClick = (id: string) => {
    setSelectedId((prev) => (prev === id ? null : id));
    // On mobile, switch to map view when a card is clicked
    if (view === 'list') setView('map');
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50">
        {/* ── Header ── */}
        <div className="bg-gradient-to-r from-crimson-600 to-crimson-800 text-white py-14 px-4">
          <div className="max-w-6xl mx-auto text-center">
            <Droplet className="h-12 w-12 mx-auto mb-4 opacity-90" />
            <h1 className="text-4xl font-bold mb-3">Find Donation Centers</h1>
            <p className="text-xl text-crimson-100 mb-7">
              Locate blood donation centers near you and check real-time availability
            </p>

            {/* Search + view toggle row */}
            <div className="max-w-xl mx-auto flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  placeholder="Search by name or location..."
                  value={search}
                  onChange={handleSearch}
                  className="pl-10 bg-white text-gray-900"
                />
              </div>

              {/* View toggle */}
              <div className="flex rounded-lg overflow-hidden border border-white/30">
                <button
                  onClick={() => setView('split')}
                  title="Split view"
                  className={`px-3 py-2 text-sm flex items-center gap-1.5 transition-colors ${view === 'split' ? 'bg-white text-crimson-700 font-semibold' : 'text-white hover:bg-white/10'
                    }`}
                >
                  <List className="h-4 w-4" /><MapIcon className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setView('list')}
                  title="List view"
                  className={`px-3 py-2 text-sm flex items-center gap-1.5 transition-colors border-x border-white/30 ${view === 'list' ? 'bg-white text-crimson-700 font-semibold' : 'text-white hover:bg-white/10'
                    }`}
                >
                  <List className="h-4 w-4" /> List
                </button>
                <button
                  onClick={() => setView('map')}
                  title="Map view"
                  className={`px-3 py-2 text-sm flex items-center gap-1.5 transition-colors ${view === 'map' ? 'bg-white text-crimson-700 font-semibold' : 'text-white hover:bg-white/10'
                    }`}
                >
                  <MapIcon className="h-4 w-4" /> Map
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ── Body ── */}
        <div className="max-w-7xl mx-auto px-4 py-8">

          {isError && (
            <p className="text-center text-red-600 py-8">Failed to load centers. Please try again.</p>
          )}

          {/* Result count */}
          {!isLoading && (
            <p className="text-gray-500 mb-5 text-sm">
              {centers.length} center{centers.length !== 1 ? 's' : ''} found
              {selectedId && (
                <button
                  onClick={() => setSelectedId(null)}
                  className="ml-3 text-crimson-600 hover:underline text-xs"
                >
                  Clear selection ✕
                </button>
              )}
            </p>
          )}

          {/* ── Views ── */}
          {view === 'split' && (
            <div className="flex gap-6">
              {/* Cards column (scrollable) */}
              <div className="w-full lg:w-[360px] xl:w-[420px] shrink-0 space-y-3 overflow-y-auto max-h-[620px] pr-1">
                {isLoading
                  ? [...Array(5)].map((_, i) => (
                    <Card key={i}>
                      <CardContent className="p-5">
                        <div className="flex justify-between items-start mb-3">
                          <Skeleton className="h-6 w-3/4" />
                          <Skeleton className="h-5 w-16" />
                        </div>
                        <div className="space-y-3 mb-4">
                          <div className="flex gap-2"><Skeleton className="h-4 w-4 rounded-full" /><Skeleton className="h-4 w-full" /></div>
                          <div className="flex gap-2"><Skeleton className="h-4 w-4 rounded-full" /><Skeleton className="h-4 w-24" /></div>
                          <div className="flex gap-2"><Skeleton className="h-4 w-4 rounded-full" /><Skeleton className="h-4 w-32" /></div>
                        </div>
                        <div className="flex gap-2">
                          <Skeleton className="h-9 w-full rounded-md" />
                          <Skeleton className="h-9 w-full rounded-md" />
                        </div>
                      </CardContent>
                    </Card>
                  ))
                  : (
                    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-3">
                      {centers.map((center) => (
                        <motion.div key={center.id} variants={itemVariants}>
                          <CenterCard
                            center={center}
                            selected={selectedId === center.id}
                            onClick={() => handleCardClick(center.id)}
                          />
                        </motion.div>
                      ))}
                    </motion.div>
                  )
                }
              </div>

              {/* Map column (sticky) */}
              <div className="hidden lg:block flex-1 h-[620px] sticky top-4">
                <MapView
                  centers={centers}
                  selectedId={selectedId}
                  onSelectCenter={setSelectedId}
                />
              </div>
            </div>
          )}

          {view === 'list' && (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {isLoading
                ? [...Array(6)].map((_, i) => (
                  <Card key={i}>
                    <CardContent className="p-5">
                      <div className="flex justify-between items-start mb-3">
                        <Skeleton className="h-6 w-3/4" />
                        <Skeleton className="h-5 w-16" />
                      </div>
                      <div className="space-y-3 mb-4">
                        <div className="flex gap-2"><Skeleton className="h-4 w-4 rounded-full" /><Skeleton className="h-4 w-full" /></div>
                        <div className="flex gap-2"><Skeleton className="h-4 w-4 rounded-full" /><Skeleton className="h-4 w-24" /></div>
                        <div className="flex gap-2"><Skeleton className="h-4 w-4 rounded-full" /><Skeleton className="h-4 w-32" /></div>
                      </div>
                      <div className="flex gap-2">
                        <Skeleton className="h-9 w-full rounded-md" />
                        <Skeleton className="h-9 w-full rounded-md" />
                      </div>
                    </CardContent>
                  </Card>
                ))
                : (
                  <motion.div variants={containerVariants} initial="hidden" animate="show" className="col-span-full grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {centers.map((center) => (
                      <motion.div key={center.id} variants={itemVariants} className="h-full">
                        <CenterCard
                          center={center}
                          selected={selectedId === center.id}
                          onClick={() => setSelectedId((p) => p === center.id ? null : center.id)}
                        />
                      </motion.div>
                    ))}
                  </motion.div>
                )
              }
            </div>
          )}

          {view === 'map' && (
            <div className="h-[600px] rounded-xl overflow-hidden shadow-md">
              <MapView
                centers={centers}
                selectedId={selectedId}
                onSelectCenter={setSelectedId}
              />
            </div>
          )}

          {/* Pagination Controls */}
          {!isLoading && pagination && pagination.totalPages > 1 && (
            <div className="flex justify-center items-center gap-4 mt-8">
              <Button
                variant="outline"
                disabled={page === 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <span className="text-sm font-medium text-gray-700">
                Page {page} of {pagination.totalPages}
              </span>
              <Button
                variant="outline"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))}
              >
                Next
              </Button>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

// ─── Center Card ──────────────────────────────────────────────────────────────
interface CenterCardProps {
  center: DonationCenter;
  selected: boolean;
  onClick: () => void;
}

const CenterCard = ({ center, selected, onClick }: CenterCardProps) => (
  <Card
    className={`cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-xl h-full ${selected ? 'ring-2 ring-crimson-500 shadow-lg scale-[1.02]' : ''
      }`}
    onClick={onClick}
  >
    <CardContent className="p-5">
      <div className="flex justify-between items-start mb-3">
        <h3 className="font-semibold text-gray-900 text-base leading-tight">{center.name}</h3>
        <Badge className={`ml-2 shrink-0 text-xs ${availabilityColor(center.availability)}`}>
          {center.availability}
        </Badge>
      </div>
      <div className="space-y-1.5 text-sm text-gray-600 mb-4">
        <div className="flex gap-2">
          <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-crimson-500" />
          <span>{center.address}</span>
        </div>
        <div className="flex gap-2">
          <Phone className="h-4 w-4 shrink-0 text-crimson-500" />
          <span>{center.phone}</span>
        </div>
        <div className="flex gap-2">
          <Clock className="h-4 w-4 shrink-0 text-crimson-500" />
          <span>{center.hours}</span>
        </div>
      </div>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          className="flex-1 border-crimson-600 text-crimson-600 hover:bg-crimson-50"
          onClick={(e) => { e.stopPropagation(); window.open(`tel:${center.phone}`); }}
        >
          <Phone className="h-3 w-3 mr-1" /> Call
        </Button>
        <Button
          size="sm"
          className="flex-1 bg-crimson-600 hover:bg-crimson-700"
          onClick={(e) => {
            e.stopPropagation();
            window.open(`https://maps.google.com/?q=${encodeURIComponent(center.address)}`);
          }}
        >
          <ExternalLink className="h-3 w-3 mr-1" /> Directions
        </Button>
      </div>
    </CardContent>
  </Card>
);

export default Centers;
