
"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import Map, { Marker, NavigationControl, GeolocateControl, Source, Layer, MapRef } from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";
import {
    Maximize2,
    Minimize2,
    MapPin,
    Info,
    Navigation,
    X,
    PhoneCall
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useCollection, useMemoFirebase, useFirestore } from "@/firebase";
import { collection } from "firebase/firestore";
import { toast } from "@/hooks/use-toast";
import * as turf from '@turf/turf';

export default function MapComponent() {
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [selectedMarker, setSelectedMarker] = useState<any>(null);
    const [viewport, setViewport] = useState({
        latitude: 20.5937, // Center of India
        longitude: 78.9629,
        zoom: 4.5
    });
    const mapRef = useRef<MapRef>(null);
    const [userLocation, setUserLocation] = useState<[number, number] | null>(null);

    const db = useFirestore();
    const alertsQuery = useMemoFirebase(() => {
        if (!db) return null;
        return collection(db, "alerts");
    }, [db]);

    const { data: alerts } = useCollection(alertsQuery);

    // Auto-detect user location
    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    setUserLocation([longitude, latitude]);
                    setViewport(prev => ({ ...prev, latitude, longitude, zoom: 10 }));
                },
                (error) => {
                    console.error("Geolocation error:", error);
                }
            );
        }
    }, []);

    // Handle URL params for focusing on specific alert
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const alertId = params.get('id');
        if (alertId && alerts) {
            const alert = alerts.find(a => a.id === alertId);
            if (alert) {
                setSelectedMarker(alert);
                setViewport(prev => ({
                    ...prev,
                    latitude: alert.lat,
                    longitude: alert.lng,
                    zoom: 13
                }));
            }
        }
    }, [alerts]);

    const handleSOS = () => {
        window.location.href = "tel:112";
        toast({
            variant: "destructive",
            title: "SOS Triggered",
            description: "Emergency services notified. Stay on the line.",
        });
    };

    // Generate 2km radius GeoJSON for the selected marker
    const radiusGeoJSON = useMemo(() => {
        if (!selectedMarker) return null;
        const center = [selectedMarker.lng, selectedMarker.lat];
        const circle = turf.circle(center, 2, { units: 'kilometers' });
        return circle;
    }, [selectedMarker]);

    return (
        <div className={`relative flex-1 bg-muted overflow-hidden ${isFullscreen ? 'fixed inset-0 z-[100]' : 'h-full'}`}>
            <Map
                ref={mapRef}
                {...viewport}
                onMove={evt => setViewport(evt.viewState)}
                mapStyle="https://tiles.openfreemap.org/styles/liberty"
                style={{ width: '100%', height: '100%' }}
            >
                <NavigationControl position="top-right" />
                <GeolocateControl position="top-right" trackUserLocation showUserLocation />

                {/* Impact Radius Layer (2km) */}
                {radiusGeoJSON && (
                    <Source id="alert-radius" type="geojson" data={radiusGeoJSON}>
                        <Layer
                            id="alert-radius-fill"
                            type="fill"
                            paint={{
                                'fill-color': selectedMarker.severity === 'Critical' ? '#ef4444' : '#f97316',
                                'fill-opacity': 0.2,
                            }}
                        />
                        <Layer
                            id="alert-radius-stroke"
                            type="line"
                            paint={{
                                'line-color': selectedMarker.severity === 'Critical' ? '#ef4444' : '#f97316',
                                'line-width': 2,
                                'line-dasharray': [2, 2],
                            }}
                        />
                    </Source>
                )}

                {alerts?.map((alert: any) => {
                    const lat = alert.lat || 20;
                    const lng = alert.lng || 78;

                    return (
                        <Marker
                            key={alert.id}
                            latitude={lat}
                            longitude={lng}
                            onClick={(e) => {
                                e.originalEvent.stopPropagation();
                                setSelectedMarker(alert);
                                mapRef.current?.flyTo({ center: [lng, lat], zoom: 13, duration: 1000 });
                            }}
                        >
                            <div className={`p-2 rounded-full cursor-pointer shadow-lg transform transition-all hover:scale-125 border-2 border-white ${alert.severity === 'Critical' ? 'bg-destructive' :
                                    alert.severity === 'Warning' ? 'bg-accent' :
                                        'bg-yellow-500'
                                }`}>
                                <MapPin className="h-5 w-5 text-white" />
                                {alert.severity === 'Critical' && (
                                    <div className="absolute inset-0 animate-ping rounded-full bg-destructive/40" />
                                )}
                            </div>
                        </Marker>
                    );
                })}
            </Map>

            <div className="absolute top-4 left-4 flex flex-col gap-2">
                <div className="bg-white/95 backdrop-blur px-4 py-2 rounded-lg border shadow-sm flex items-center gap-2">
                    <Info className="h-4 w-4 text-primary" />
                    <span className="text-xs font-bold uppercase tracking-tight">Live Impact Map | 2km Radii</span>
                </div>
            </div>

            <div className="absolute top-4 right-12 flex flex-col gap-2">
                <Button
                    size="icon"
                    variant="secondary"
                    className="shadow-md"
                    onClick={() => setIsFullscreen(!isFullscreen)}
                >
                    {isFullscreen ? <Minimize2 className="h-5 w-5" /> : <Maximize2 className="h-5 w-5" />}
                </Button>
                <Button
                    size="icon"
                    variant="secondary"
                    className="shadow-md"
                    onClick={() => {
                        if (userLocation) mapRef.current?.flyTo({ center: userLocation, zoom: 12, duration: 1500 });
                    }}
                >
                    <Navigation className="h-5 w-5" />
                </Button>
            </div>

            {selectedMarker && (
                <Card className="absolute bottom-24 left-4 right-4 md:left-auto md:right-4 md:w-96 p-6 animate-in slide-in-from-bottom-4 duration-300 shadow-2xl bg-white/95 backdrop-blur border-primary/20">
                    <div className="flex items-start justify-between mb-4">
                        <div className="space-y-1">
                            <h3 className="font-bold text-xl leading-tight">{selectedMarker.type}</h3>
                            <p className="text-sm font-medium text-muted-foreground">{selectedMarker.location}</p>
                            <Badge
                                variant={selectedMarker.severity === 'Critical' ? 'destructive' : 'default'}
                                className={selectedMarker.severity === 'Warning' ? 'bg-orange-500' : ''}
                            >
                                {selectedMarker.severity}
                            </Badge>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => setSelectedMarker(null)} className="h-8 w-8 hover:bg-muted">
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                    <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
                        {selectedMarker.description}
                    </p>
                    <div className="flex gap-3">
                        <Button className="flex-1 font-bold" onClick={() => toast({ title: "Routing..." })}>Get Directions</Button>
                        <Button variant="outline" className="flex-1 font-bold" onClick={() => window.location.href = "/alerts"}>Full Details</Button>
                    </div>
                </Card>
            )}

            <div className="absolute bottom-6 left-4 bg-white/90 backdrop-blur p-3 rounded-xl border shadow-lg text-xs font-bold space-y-2 hidden md:block">
                <div className="flex items-center gap-3"><div className="w-3.5 h-3.5 rounded-full bg-destructive animate-pulse" /> Critical / High Danger</div>
                <div className="flex items-center gap-3"><div className="w-3.5 h-3.5 rounded-full bg-accent" /> Active Report / Warning</div>
                <div className="flex items-center gap-3"><div className="w-3.5 h-3.5 rounded-full border-2 border-primary w-10 h-10 flex items-center justify-center opacity-20">---</div> 2km Incident Radius</div>
            </div>

            <div className="absolute bottom-6 right-1/2 translate-x-1/2 md:translate-x-0 md:right-6">
                <Button
                    onClick={handleSOS}
                    className="h-16 px-8 rounded-full shadow-xl bg-destructive hover:bg-destructive/90 text-xl font-bold animate-pulse"
                >
                    <PhoneCall className="mr-3 h-7 w-7" /> SOS 112
                </Button>
            </div>
        </div>
    );
}
