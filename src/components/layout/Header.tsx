
"use client";

import { Phone, Moon, Sun, ShieldAlert, Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import Link from "next/link";
import { toast } from "@/hooks/use-toast";

export function Header() {
  const [isDark, setIsDark] = useState(false);
  const [lang, setLang] = useState("EN");

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDark]);

  const handleEmergencyCall = (number: string) => {
    // 1. Trigger Dialer
    window.location.href = `tel:${number}`;

    // 2. Trigger WhatsApp (Deep Link)
    const message = encodeURIComponent(`Emergency alert from Aapda Setu. I need immediate help near my location. Help requested via helpline: ${number}`);
    
    setTimeout(() => {
      window.open(`https://wa.me/?text=${message}`, '_blank');
    }, 500);

    toast({
      title: "Emergency Alert Initiated",
      description: `Dialing ${number} and preparing WhatsApp emergency message.`,
    });
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4 md:px-8 max-w-none">
        <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity" aria-label="Aapda Setu Home">
          <ShieldAlert className="h-8 w-8 text-primary" />
          <span className="font-headline font-bold text-xl tracking-tight hidden sm:inline-block">
            AAPDA <span className="text-primary">SETU</span>
          </span>
        </Link>

        <div className="flex items-center gap-2 md:gap-4">
          <div className="hidden lg:flex items-center gap-2 text-sm font-medium border-x px-4 h-10">
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-destructive font-bold h-8 hover:bg-destructive/10"
              onClick={() => handleEmergencyCall("112")}
              aria-label="Call 112 National Emergency"
            >
              <Phone className="h-3.5 w-3.5 mr-1" /> 112
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-accent font-bold h-8 hover:bg-accent/10"
              onClick={() => handleEmergencyCall("108")}
              aria-label="Call 108 Ambulance"
            >
              <Phone className="h-3.5 w-3.5 mr-1" /> 108
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-blue-600 font-bold h-8 hover:bg-blue-50"
              onClick={() => handleEmergencyCall("1078")}
              aria-label="Call 1078 Disaster Helpline"
            >
              <Phone className="h-3.5 w-3.5 mr-1" /> 1078
            </Button>
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                const newLang = lang === "EN" ? "HI" : "EN";
                setLang(newLang);
                toast({ title: `Language switched to ${newLang === 'HI' ? 'Hindi' : 'English'}` });
              }}
              className="w-10 h-10"
              aria-label={`Switch language from ${lang}`}
            >
              <Languages className="h-4 w-4 mr-1" />
              <span className="text-xs font-bold">{lang}</span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsDark(!isDark)}
              className="w-10 h-10"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            <Button 
              variant="default" 
              size="sm" 
              onClick={() => handleEmergencyCall("112")}
              className="flex bg-destructive hover:bg-destructive/90 text-white font-bold ml-2 animate-pulse active:scale-95 transition-transform"
            >
              SOS
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
