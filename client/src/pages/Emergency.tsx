import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, Send, MapPin, Phone, Clock, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiFetch } from "@/lib/api";

interface DonationCenter {
  id: string;
  name: string;
  address: string;
  phone: string;
  hours: string;
  availability: string;
}

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const Emergency = () => {
  const [selectedGroup, setSelectedGroup] = useState("");
  const [patientName, setPatientName] = useState("");
  const [hospitalName, setHospitalName] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [additionalInfo, setAdditionalInfo] = useState("");
  const [sentCenterIds, setSentCenterIds] = useState<string[]>([]);
  const [isSendingAll, setIsSendingAll] = useState(false);
  const { toast } = useToast();

  // Fetch real donation centers from the database
  const { data, isLoading } = useQuery({
    queryKey: ["centers-emergency"],
    queryFn: () => apiFetch<{ centers: DonationCenter[] }>("/api/v1/centers"),
  });

  const centers = data?.centers ?? [];

  const validate = () => {
    if (!selectedGroup || !patientName || !contactNumber) {
      toast({
        title: "Missing Information",
        description: "Please fill in blood group, patient name, and contact number.",
        variant: "destructive",
      });
      return false;
    }
    return true;
  };

  const fireEmergencyRequest = async () => {
    await apiFetch("/api/v1/emergency", {
      method: "POST",
      body: JSON.stringify({
        patientName,
        bloodGroup: selectedGroup,
        unitsNeeded: 1,
        hospital: hospitalName || "Not specified",
        address: "Contact via phone",
        phone: contactNumber,
        reason: additionalInfo || null,
      }),
    });
  };

  const handleSendToCenter = async (center: DonationCenter) => {
    if (!validate()) return;
    try {
      await fireEmergencyRequest();
      setSentCenterIds((prev) => [...prev, center.id]);
      toast({
        title: "🚨 Emergency Request Sent!",
        description: `Request for ${selectedGroup} blood sent to ${center.name}.`,
      });
    } catch {
      toast({ title: "Failed", description: "Could not send emergency request.", variant: "destructive" });
    }
  };

  const handleSendToAll = async () => {
    if (!validate()) return;
    setIsSendingAll(true);
    try {
      await fireEmergencyRequest();
      setSentCenterIds(centers.map((c) => c.id));
      toast({
        title: "🚨 Emergency Broadcast Sent!",
        description: `Urgent ${selectedGroup} request filed. ${centers.length} centers will be notified.`,
      });
    } catch {
      toast({ title: "Failed", description: "Could not send emergency request.", variant: "destructive" });
    } finally {
      setIsSendingAll(false);
    }
  };

  return (
    <Layout>
      <div className="py-10 md:py-16 bg-gradient-to-b from-destructive/5 to-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 bg-destructive/10 text-destructive px-4 py-2 rounded-full mb-4">
              <AlertTriangle className="h-5 w-5 animate-pulse" />
              <span className="font-semibold">Emergency Blood Request</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground">
              Need Blood Urgently?
            </h1>
            <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">
              Fill in the details and send an emergency request to nearby donation centers instantly.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Request Form */}
            <div className="lg:col-span-1">
              <Card className="border-destructive/20 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-destructive" />
                    Request Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">Blood Group Required *</label>
                    <div className="grid grid-cols-4 gap-2">
                      {bloodGroups.map((group) => (
                        <button
                          key={group}
                          onClick={() => setSelectedGroup(group)}
                          className={`p-2 rounded-lg text-sm font-bold border-2 transition-all ${
                            selectedGroup === group
                              ? "border-destructive bg-destructive text-destructive-foreground scale-105 shadow-md"
                              : "border-border bg-card text-foreground hover:border-destructive/50"
                          }`}
                        >
                          {group}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground mb-1 block">Patient Name *</label>
                    <Input value={patientName} onChange={(e) => setPatientName(e.target.value)} placeholder="Enter patient name" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground mb-1 block">Hospital Name</label>
                    <Input value={hospitalName} onChange={(e) => setHospitalName(e.target.value)} placeholder="Enter hospital name" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground mb-1 block">Contact Number *</label>
                    <Input value={contactNumber} onChange={(e) => setContactNumber(e.target.value)} placeholder="Enter phone number" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground mb-1 block">Additional Info</label>
                    <Textarea value={additionalInfo} onChange={(e) => setAdditionalInfo(e.target.value)} placeholder="Units needed, urgency level..." rows={3} />
                  </div>
                  <Button
                    onClick={handleSendToAll}
                    disabled={isSendingAll || isLoading}
                    className="w-full bg-destructive hover:bg-destructive/90 text-destructive-foreground font-semibold"
                    size="lg"
                  >
                    <AlertTriangle className="h-5 w-5 mr-2" />
                    {isSendingAll ? "Sending..." : "Send to All Centers"}
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Nearby Donation Centers — real data from DB */}
            <div className="lg:col-span-2">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-foreground">Donation Centers</h2>
                <Badge variant="secondary">{centers.length} centers</Badge>
              </div>

              {isLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <Card key={i}>
                      <CardContent className="p-5 space-y-3">
                        <Skeleton className="h-5 w-1/2" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-1/3" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {centers.map((center) => {
                    const sent = sentCenterIds.includes(center.id);
                    return (
                      <Card
                        key={center.id}
                        className={`transition-all ${sent ? "border-green-500/50 bg-green-50/50" : "hover:shadow-md"}`}
                      >
                        <CardContent className="p-5">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-semibold text-foreground text-lg">{center.name}</h3>
                                <Badge
                                  variant="outline"
                                  className={
                                    center.availability === "High"
                                      ? "border-green-500 text-green-700"
                                      : center.availability === "Medium"
                                      ? "border-yellow-500 text-yellow-700"
                                      : "border-red-500 text-red-700"
                                  }
                                >
                                  {center.availability}
                                </Badge>
                              </div>
                              <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <MapPin className="h-3.5 w-3.5" /> {center.address}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Phone className="h-3.5 w-3.5" /> {center.phone}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Clock className="h-3.5 w-3.5" /> {center.hours}
                                </span>
                              </div>
                            </div>
                            <div className="flex-shrink-0">
                              {sent ? (
                                <div className="flex items-center gap-2 text-green-600 font-medium">
                                  <CheckCircle className="h-5 w-5" />
                                  Request Sent
                                </div>
                              ) : (
                                <Button
                                  onClick={() => handleSendToCenter(center)}
                                  variant="outline"
                                  className="border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
                                >
                                  <Send className="h-4 w-4 mr-2" />
                                  Send Request
                                </Button>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Emergency;
