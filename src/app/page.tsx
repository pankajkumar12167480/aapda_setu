
"use client";

import { 
  AlertCircle, 
  AlertTriangle, 
  ShieldCheck, 
  Activity, 
  ArrowRight,
  Map as MapIcon,
  PhoneCall,
  Clock,
  Radio
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useCollection, useMemoFirebase, useFirestore } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";

const tickerItems = [
  "Flood Warning: Assam - Brahmaputra Basin",
  "Heat Wave Watch: Rajasthan - Western Districts",
  "Rainfall Alert: Kerala - Coastal Regions",
  "Cyclone Update: Odisha Coast - Moving North-East",
  "Earthquake Safety: Monitoring Himalayan Zone",
];

export default function HomePage() {
  const db = useFirestore();
  
  const alertsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, "alerts"), orderBy("timeIssued", "desc"), limit(4));
  }, [db]);

  const { data: alerts, isLoading } = useCollection(alertsQuery);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Live Status Ticker */}
      <div className="bg-destructive text-white overflow-hidden h-10 flex items-center relative z-10 border-b border-white/20">
        <div className="absolute left-0 top-0 h-full bg-destructive z-20 px-4 flex items-center border-r border-white/20">
          <Badge className="bg-white text-destructive animate-pulse flex items-center gap-1.5 font-bold">
            <Radio className="h-3 w-3" /> LIVE
          </Badge>
        </div>
        <div className="flex whitespace-nowrap animate-ticker pl-32">
          {tickerItems.map((item, i) => (
            <span key={i} className="mx-8 font-medium text-sm flex items-center gap-2">
              <AlertCircle className="h-3 w-3" /> {item}
            </span>
          ))}
          {/* Duplicate for seamless loop */}
          {tickerItems.map((item, i) => (
            <span key={`dup-${i}`} className="mx-8 font-medium text-sm flex items-center gap-2">
              <AlertCircle className="h-3 w-3" /> {item}
            </span>
          ))}
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative h-[60vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/30 via-background to-accent/20" />
          <img 
            src="https://picsum.photos/seed/india-map/1920/1080" 
            alt="Hero Background" 
            className="w-full h-full object-cover opacity-20"
            data-ai-hint="india landscape"
          />
        </div>
        
        <div className="container relative z-10 text-center space-y-6 px-4">
          <Badge variant="outline" className="py-1 px-4 border-primary text-primary font-bold bg-primary/10 animate-in fade-in duration-1000">
            MONITORING INDIA 24×7
          </Badge>
          <h1 className="text-4xl md:text-7xl font-headline font-bold tracking-tight text-foreground drop-shadow-sm">
            Ensuring Safety with <br />
            <span className="text-primary">Aapda Setu</span>
          </h1>
          <p className="max-w-2xl mx-auto text-lg text-muted-foreground animate-in slide-in-from-bottom-4 duration-1000">
            Real-time disaster alerts, community incident reporting, and AI-powered response coordination for a resilient India.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Button size="lg" className="h-14 px-8 rounded-full text-lg font-bold shadow-xl" asChild>
              <Link href="/reports">
                <AlertCircle className="mr-2 h-6 w-6" /> Report Emergency
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="h-14 px-8 rounded-full text-lg font-bold border-2 shadow-sm" asChild>
              <Link href="/map">
                <MapIcon className="mr-2 h-6 w-6" /> View Live Map
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="container py-12 px-4 -mt-16 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="hover:shadow-2xl transition-all duration-500 border-none bg-white/80 backdrop-blur">
            <CardContent className="p-8 flex items-center gap-6">
              <div className="bg-red-50 p-4 rounded-2xl">
                <AlertCircle className="h-10 w-10 text-red-600" />
              </div>
              <div>
                <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Active Alerts</p>
                <h3 className="text-4xl font-bold mt-1">12</h3>
              </div>
            </CardContent>
          </Card>
          <Card className="hover:shadow-2xl transition-all duration-500 border-none bg-white/80 backdrop-blur">
            <CardContent className="p-8 flex items-center gap-6">
              <div className="bg-blue-50 p-4 rounded-2xl">
                <Activity className="h-10 w-10 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Reports Today</p>
                <h3 className="text-4xl font-bold mt-1">458</h3>
              </div>
            </CardContent>
          </Card>
          <Card className="hover:shadow-2xl transition-all duration-500 border-none bg-white/80 backdrop-blur">
            <CardContent className="p-8 flex items-center gap-6">
              <div className="bg-orange-50 p-4 rounded-2xl">
                <ShieldCheck className="h-10 w-10 text-orange-600" />
              </div>
              <div>
                <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">States Affected</p>
                <h3 className="text-4xl font-bold mt-1">08</h3>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Recent Alerts Section */}
      <section className="container py-12 px-4 space-y-8">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-headline font-bold flex items-center gap-2">
            <Activity className="h-8 w-8 text-primary" />
            Live Updates
          </h2>
          <Button variant="link" asChild>
            <Link href="/alerts" className="font-bold flex items-center gap-1">
              All Alerts <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {isLoading ? (
            Array(4).fill(0).map((_, i) => (
              <Card key={i} className="animate-pulse h-32 bg-muted/50" />
            ))
          ) : (
            alerts?.map((alert, index) => (
              <Card 
                key={alert.id} 
                className={`group overflow-hidden hover:shadow-lg transition-all border-l-4 animate-in fade-in slide-in-from-left-4 duration-500`}
                style={{ 
                  borderLeftColor: alert.severity === 'Critical' ? '#ef4444' : alert.severity === 'Warning' ? '#f97316' : '#eab308',
                  animationDelay: `${index * 100}ms`
                }}
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge variant={alert.severity === 'Critical' ? 'destructive' : 'default'} className={alert.severity === 'Warning' ? 'bg-orange-500' : alert.severity === 'Watch' ? 'bg-yellow-500 text-black' : ''}>
                          {alert.severity}
                        </Badge>
                        <span className="text-xs font-bold text-muted-foreground flex items-center gap-1">
                          <Clock className="h-3 w-3" /> 2h ago
                        </span>
                      </div>
                      <h3 className="text-xl font-bold tracking-tight">{alert.type}</h3>
                      <p className="text-sm text-muted-foreground font-medium">{alert.location}</p>
                    </div>
                    <Button variant="ghost" size="icon" asChild>
                      <Link href={`/alerts?id=${alert.id}`}><ArrowRight className="h-5 w-5" /></Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </section>

      {/* Footer CTA */}
      <section className="bg-primary/5 py-20 mt-auto border-t">
        <div className="container px-4 text-center space-y-8">
          <h2 className="text-3xl font-bold">Immediate Help Required?</h2>
          <div className="flex flex-wrap justify-center gap-6">
            <div className="flex flex-col items-center gap-2">
              <div className="bg-white p-6 rounded-full shadow-lg border border-primary/20 hover:scale-110 transition-transform cursor-pointer">
                <PhoneCall className="h-8 w-8 text-primary" />
              </div>
              <span className="font-bold">National Helpline</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <div className="bg-white p-6 rounded-full shadow-lg border border-accent/20 hover:scale-110 transition-transform cursor-pointer">
                <MapIcon className="h-8 w-8 text-accent" />
              </div>
              <span className="font-bold">Locate Shelters</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
