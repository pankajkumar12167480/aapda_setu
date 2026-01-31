
"use client";

import { useState, useEffect } from "react";
import {
  Users as UsersIcon,
  ShieldCheck,
  MoreVertical,
  Mail,
  Phone,
  UserPlus,
  BadgeCheck
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";

const users = [
  { id: 1, name: "Dr. Rajesh Kumar", role: "National Admin", dept: "NDMA", status: "Active", initials: "RK" },
  { id: 2, name: "Sarah Williams", role: "State Coordinator", dept: "Kerala SDMA", status: "Active", initials: "SW" },
  { id: 3, name: "Amit Sharma", role: "Field Officer", dept: "Rescue Team A", status: "On Duty", initials: "AS" },
  { id: 4, name: "Priya Das", role: "Analyst", dept: "Meteorology Dept", status: "Active", initials: "PD" },
  { id: 5, name: "Vijay Singh", role: "Citizen Reporter", dept: "General", status: "Verified", initials: "VS" },
];

export default function UsersPage() {
  const [selectedUser, setSelectedUser] = useState<typeof users[0] | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) return null;

  return (
    <div className="p-4 md:p-8 space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-headline font-bold">Command Center Team</h1>
          <p className="text-muted-foreground">Manage roles and permissions for disaster response personnel.</p>
        </div>
        <Button className="w-full md:w-auto">
          <UserPlus className="mr-2 h-4 w-4" /> Add Member
        </Button>
      </div>

      <div className="border rounded-xl bg-card overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id} className="cursor-pointer group hover:bg-muted/20" onClick={() => setSelectedUser(user)}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9 border-2 border-primary/10">
                      <AvatarFallback className="bg-primary/5 text-primary text-xs font-bold">{user.initials}</AvatarFallback>
                    </Avatar>
                    <div className="font-medium">{user.name}</div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-primary" />
                    <span className="text-sm">{user.role}</span>
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground">{user.dept}</TableCell>
                <TableCell>
                  <Badge variant="outline" className={
                    user.status === 'Active' ? 'text-green-600 border-green-200 bg-green-50' :
                      user.status === 'On Duty' ? 'text-blue-600 border-blue-200 bg-blue-50' : 'text-gray-600'
                  }>
                    {user.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Sheet open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
        <SheetContent>
          <SheetHeader className="mb-8">
            <div className="flex flex-col items-center text-center">
              <Avatar className="h-20 w-20 mb-4 border-4 border-primary/10">
                <AvatarFallback className="text-xl font-bold bg-primary/5 text-primary">{selectedUser?.initials}</AvatarFallback>
              </Avatar>
              <SheetTitle className="text-2xl">{selectedUser?.name}</SheetTitle>
              <SheetDescription className="flex items-center gap-1 mt-1">
                <BadgeCheck className="h-4 w-4 text-primary" /> Verified Disaster Personnel
              </SheetDescription>
            </div>
          </SheetHeader>

          <div className="space-y-6">
            <div className="space-y-1">
              <h4 className="text-xs font-bold uppercase text-muted-foreground">About</h4>
              <p className="text-sm">Assigned as primary lead for regional response during high-alert periods. Responsible for coordinating logistics and relief kit deployment.</p>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase text-muted-foreground">Contact Info</h4>
              <div className="flex items-center gap-3 p-3 rounded-lg border bg-muted/20">
                <Mail className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">rajesh.k@ndma.gov.in</span>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg border bg-muted/20">
                <Phone className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">+91 98765 43210</span>
              </div>
            </div>

            <div className="space-y-3 pt-6 border-t">
              <Button className="w-full">Message User</Button>
              <Button variant="outline" className="w-full">Modify Permissions</Button>
              <Button variant="destructive" className="w-full">Suspend Account</Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
