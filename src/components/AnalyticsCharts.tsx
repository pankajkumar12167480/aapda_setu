
"use client";

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip as RechartsTooltip,
    ResponsiveContainer,
    LineChart,
    Line,
    PieChart,
    Pie,
    Cell
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Activity, TrendingUp, AlertCircle, Map as MapIcon } from "lucide-react";

const monthlyData = [
    { name: 'Jan', incidents: 45 },
    { name: 'Feb', incidents: 32 },
    { name: 'Mar', incidents: 28 },
    { name: 'Apr', incidents: 89 },
    { name: 'May', incidents: 145 },
    { name: 'Jun', incidents: 210 },
    { name: 'Jul', incidents: 180 },
];

const severityData = [
    { name: 'Critical', value: 15, color: '#ef4444' },
    { name: 'Warning', value: 35, color: '#f97316' },
    { name: 'Watch', value: 40, color: '#eab308' },
    { name: 'Safe', value: 10, color: '#22c55e' },
];

const regionData = [
    { name: 'North', count: 120 },
    { name: 'East', count: 240 },
    { name: 'West', count: 85 },
    { name: 'South', count: 160 },
    { name: 'Central', count: 95 },
];

export default function AnalyticsCharts() {
    return (
        <div className="p-4 md:p-8 space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-headline font-bold">Data & Insights</h1>
                    <p className="text-muted-foreground">Historical trends and severity analytics for better preparedness.</p>
                </div>
                <Tabs defaultValue="month" className="w-full md:w-auto">
                    <TabsList>
                        <TabsTrigger value="month">Monthly</TabsTrigger>
                        <TabsTrigger value="year">Annual</TabsTrigger>
                    </TabsList>
                </Tabs>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="bg-primary/5 border-primary/20">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                            <TrendingUp className="h-6 w-6 text-primary" />
                            <span className="text-xs font-bold text-primary">+12% vs last month</span>
                        </div>
                        <h3 className="text-2xl font-bold">542</h3>
                        <p className="text-sm text-muted-foreground">Total Incidents Recorded</p>
                    </CardContent>
                </Card>
                <Card className="bg-red-50 border-red-100">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                            <AlertCircle className="h-6 w-6 text-red-600" />
                            <span className="text-xs font-bold text-red-600">+5% vs last month</span>
                        </div>
                        <h3 className="text-2xl font-bold">48</h3>
                        <p className="text-sm text-muted-foreground">Critical Response Missions</p>
                    </CardContent>
                </Card>
                <Card className="bg-blue-50 border-blue-100">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                            <Activity className="h-6 w-6 text-blue-600" />
                            <span className="text-xs font-bold text-blue-600">-18% latency</span>
                        </div>
                        <h3 className="text-2xl font-bold">14m</h3>
                        <p className="text-sm text-muted-foreground">Avg. Response Time</p>
                    </CardContent>
                </Card>
                <Card className="bg-green-50 border-green-100">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                            <MapIcon className="h-6 w-6 text-green-600" />
                            <span className="text-xs font-bold text-green-600">82 districts</span>
                        </div>
                        <h3 className="text-2xl font-bold">100%</h3>
                        <p className="text-sm text-muted-foreground">Regional Connectivity</p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Incident Trend</CardTitle>
                        <CardDescription>Number of reports tracked over the current year.</CardDescription>
                    </CardHeader>
                    <CardContent className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={monthlyData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <RechartsTooltip />
                                <Line type="monotone" dataKey="incidents" stroke="#00BFFF" strokeWidth={3} dot={{ r: 4 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Regional Distribution</CardTitle>
                        <CardDescription>Incidents broken down by geographic zones.</CardDescription>
                    </CardHeader>
                    <CardContent className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={regionData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <RechartsTooltip />
                                <Bar dataKey="count" fill="#00BFFF" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Severity Breakdown</CardTitle>
                        <CardDescription>Percentage distribution of active alert severities.</CardDescription>
                    </CardHeader>
                    <CardContent className="h-80 flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={severityData}
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {severityData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <RechartsTooltip />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="flex flex-col gap-2 ml-4">
                            {severityData.map((s, i) => (
                                <div key={i} className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: s.color }} />
                                    <span className="text-xs font-medium">{s.name}: {s.value}%</span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-muted/30 border-dashed">
                    <CardHeader>
                        <CardTitle>Action Summary</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {[
                                { label: "Relief Kits Dispatched", count: 1200, icon: "📦" },
                                { label: "Evacuations Completed", count: 4500, icon: "🏃" },
                                { label: "Emergency Shelters Open", count: 42, icon: "🏠" },
                                { label: "Medics on Duty", count: 850, icon: "🩺" },
                            ].map((item, i) => (
                                <div key={i} className="flex items-center justify-between p-3 bg-white rounded-lg border">
                                    <div className="flex items-center gap-3">
                                        <span className="text-xl">{item.icon}</span>
                                        <span className="text-sm font-medium">{item.label}</span>
                                    </div>
                                    <span className="font-bold">{item.count.toLocaleString()}</span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
