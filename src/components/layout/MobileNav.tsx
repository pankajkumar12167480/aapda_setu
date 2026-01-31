
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  AlertTriangle, 
  PlusCircle, 
  Map as MapIcon
} from "lucide-react";

const mobileItems = [
  { name: "Home", href: "/", icon: LayoutDashboard },
  { name: "Alerts", href: "/alerts", icon: AlertTriangle },
  { name: "Report", href: "/reports", icon: PlusCircle },
  { name: "Map", href: "/map", icon: MapIcon },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 z-50 w-full h-16 bg-card border-t flex items-center justify-around px-2 shadow-[0_-1px_10px_rgba(0,0,0,0.05)]">
      {mobileItems.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.name}
            href={item.href}
            className={cn(
              "flex flex-col items-center justify-center gap-1 flex-1 h-full relative transition-colors duration-200",
              isActive ? "text-primary" : "text-muted-foreground"
            )}
          >
            {isActive && (
              <div className="absolute top-0 w-12 h-1 bg-primary rounded-b-full" />
            )}
            <item.icon className={cn(
              "h-5 w-5 transition-transform duration-200",
              isActive && "scale-110"
            )} />
            <span className="text-[10px] font-medium">{item.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}
