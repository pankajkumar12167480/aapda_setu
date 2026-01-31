
"use client";

import { useState } from "react";
import { 
  Search, 
  Filter, 
  MapPin, 
  Calendar, 
  Wind, 
  Droplets, 
  Flame, 
  Zap,
  Info,
  Share2,
  ExternalLink,
  Loader2
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/hooks/use-toast";
import { useCollection, useMemoFirebase, useFirestore } from "@/firebase";
import { collection, query, orderBy } from "firebase/firestore";
import { format } from "date-fns";

export default function AlertsPage() {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const db = useFirestore();
  const alertsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, "alerts"), orderBy("timeIssued", "desc"));
  }, [db]);

  const { data: firestoreAlerts, isLoading } = useCollection(alertsQuery);

  const getAlertIcon = (type: string) => {
    const t = type.toLowerCase();
    if (t.includes("rain") || t.includes("flood") || t.includes("water")) return Droplets;
    if (t.includes("heat") || t.includes("fire")) return Flame;
    if (t.includes("wind") || t.includes("cyclone")) return Wind;
    if (t.includes("thunder") || t.includes("zap")) return Zap;
    return Info;
  };

  const filteredAlerts = (firestoreAlerts || []).filter(alert => {
    const matchesFilter = filter === "all" || alert.severity.toLowerCase() === filter;
    const matchesSearch = alert.type.toLowerCase().includes(search.toLowerCase()) || 
                          alert.location.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleShare = async (alert: any) => {
    const shareText = `Aapda Setu Alert: ${alert.type} in ${alert.location}. Severity: ${alert.severity}. Stay safe!`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Aapda Setu Emergency Alert',
          text: shareText,
          url: window.location.href,
        });
      } catch (err) {
        console.error("Share failed", err);
      }
    } else {
      navigator.clipboard.writeText(shareText);
      toast({
        title: "Copied to Clipboard",
        description: "Alert details ready to share.",
      });
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="space-y-4">
        <h1 className="text-3xl font-headline font-bold">Live Emergency Alerts</h1>
        <p className="text-muted-foreground">Aggregated real-time updates from official sources and verified citizen reports.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search by disaster or location..." 
            className="pl-10 h-11"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Tabs defaultValue="all" onValueChange={setFilter} className="w-full md:w-auto">
          <TabsList className="grid grid-cols-4 w-full md:w-auto h-11">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="critical">Critical</TabsTrigger>
            <TabsTrigger value="warning">Warning</TabsTrigger>
            <TabsTrigger value="watch">Watch</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Fetching latest alerts...</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredAlerts.length > 0 ? (
            filteredAlerts.map((alert, index) => {
              const Icon = getAlertIcon(alert.type);
              const timeDisplay = alert.timeIssued?.seconds 
                ? format(alert.timeIssued.seconds * 1000, "PPp")
                : "Recently issued";

              return (
                <Card 
                  key={alert.id} 
                  className="group hover:shadow-lg transition-all duration-300 border-l-4 overflow-hidden"
                  style={{ 
                    borderLeftColor: alert.severity === 'Critical' ? '#ef4444' : alert.severity === 'Warning' ? '#f97316' : '#eab308'
                  }}
                >
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <div className="bg-muted p-3 rounded-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors shrink-0">
                          <Icon className="h-6 w-6" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-bold text-lg">{alert.type}</h3>
                            <Badge 
                              variant={alert.severity === 'Critical' ? 'destructive' : 'default'}
                              className={alert.severity === 'Warning' ? 'bg-orange-500 hover:bg-orange-600' : alert.severity === 'Watch' ? 'bg-yellow-500 text-black hover:bg-yellow-600' : ''}
                            >
                              {alert.severity}
                            </Badge>
                          </div>
                          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <MapPin className="h-4 w-4" />
                              {alert.location}
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              {timeDisplay}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => window.location.href=`/map?id=${alert.id}`}>
                          <MapPin className="h-4 w-4 mr-2" /> Show on Map
                        </Button>
                        <Button variant="secondary" size="sm" onClick={() => handleShare(alert)}>
                          <Share2 className="h-4 w-4 mr-2" /> Share
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          ) : (
            <div className="text-center py-20 bg-muted/20 rounded-xl border-2 border-dashed">
              <div className="bg-muted w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Filter className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-bold">No Alerts Found</h3>
              <p className="text-muted-foreground">Try adjusting your filters or search terms.</p>
              <Button variant="link" onClick={() => { setSearch(""); setFilter("all"); }}>Reset All Filters</Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
