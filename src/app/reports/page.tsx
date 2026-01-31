
"use client";

import { useState } from "react";
import { 
  Camera, 
  MapPin, 
  AlertCircle, 
  CheckCircle2, 
  Loader2, 
  ChevronRight, 
  ChevronLeft,
  ShieldAlert
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { getEmergencyRecommendations } from "@/ai/flows/emergency-recommendation-tool";
import { Progress } from "@/components/ui/progress";
import { toast } from "@/hooks/use-toast";
import { useFirestore, useUser, setDocumentNonBlocking } from "@/firebase";
import { collection, doc, serverTimestamp } from "firebase/firestore";

type Step = 1 | 2 | 3;

export default function ReportPage() {
  const [step, setStep] = useState<Step>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    location: "",
    lat: 20.5937, // Default center India
    lng: 78.9629,
    image: null as string | null,
  });
  const [aiRecommendation, setAiRecommendation] = useState<string | null>(null);

  const { user } = useUser();
  const db = useFirestore();

  const handleNext = () => setStep((s) => (s + 1) as Step);
  const handleBack = () => setStep((s) => (s - 1) as Step);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setFormData({ ...formData, image: reader.result as string });
      reader.readAsDataURL(file);
    }
  };

  const handleAutoFillLocation = () => {
    if (!navigator.geolocation) {
      toast({
        variant: "destructive",
        title: "Not Supported",
        description: "Geolocation is not supported by your browser.",
      });
      return;
    }

    toast({
      title: "Locating...",
      description: "Fetching your current GPS coordinates.",
    });

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setFormData({ 
          ...formData, 
          location: `${latitude.toFixed(4)}° N, ${longitude.toFixed(4)}° E`,
          lat: latitude,
          lng: longitude
        });
        toast({
          title: "Location Captured",
          description: "Your precise location has been added.",
        });
      },
      (error) => {
        console.error(error);
        toast({
          variant: "destructive",
          title: "Location Failed",
          description: "Please enter your location manually.",
        });
      }
    );
  };

  const handleSubmit = async () => {
    if (!db) return;
    setIsSubmitting(true);
    
    try {
      // 1. Create Report Document
      const reportRef = doc(collection(db, "reports"));
      const reportId = reportRef.id;

      setDocumentNonBlocking(reportRef, {
        id: reportId,
        userId: user?.uid || "anonymous",
        title: formData.title,
        description: formData.description,
        location: formData.location,
        lat: formData.lat,
        lng: formData.lng,
        imageUrls: formData.image ? [formData.image] : [],
        timeSubmitted: serverTimestamp(),
      }, { merge: true });

      // 2. Create corresponding Alert Document (to show in Alerts section and Map)
      const alertRef = doc(collection(db, "alerts"));
      const alertId = alertRef.id;

      setDocumentNonBlocking(alertRef, {
        id: alertId,
        type: `Incident: ${formData.title}`,
        location: formData.location,
        lat: formData.lat,
        lng: formData.lng,
        severity: "Warning",
        description: formData.description,
        timeIssued: serverTimestamp(),
        reportIds: [reportId]
      }, { merge: true });

      // 3. Get AI Recommendations
      const result = await getEmergencyRecommendations({
        incidentReport: `${formData.title}: ${formData.description} at ${formData.location}`
      });
      
      setAiRecommendation(result.recommendedActions);
      setStep(3);
      
      toast({
        title: "Report Submitted",
        description: "A live alert has been generated.",
      });
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Submission Error",
        description: "We couldn't process your request fully, but your report was attempted.",
      });
      setStep(3);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-3xl mx-auto animate-in fade-in duration-500">
      <div className="mb-8 space-y-4">
        <h1 className="text-3xl font-headline font-bold">Report an Incident</h1>
        <p className="text-muted-foreground">Your report triggers a real-time alert for the community and authorities.</p>
        <Progress value={(step / 3) * 100} className="h-2" />
      </div>

      {step === 1 && (
        <Card className="animate-in slide-in-from-right-4 duration-300">
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
            <CardDescription>Describe what you are witnessing.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Incident Title</Label>
              <Input 
                id="title" 
                placeholder="e.g., Heavy waterlogging on Main Road" 
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="desc">Detailed Description</Label>
              <Textarea 
                id="desc" 
                placeholder="Provide more context (depth of water, trapped vehicles, etc.)" 
                className="min-h-[120px]"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
            <Alert className="bg-yellow-50 border-yellow-200">
              <AlertCircle className="h-4 w-4 text-yellow-600" />
              <AlertTitle className="text-yellow-800">Legal Note</AlertTitle>
              <AlertDescription className="text-yellow-700">
                Reports are visible on the live map to help others avoid danger. Please be accurate.
              </AlertDescription>
            </Alert>
          </CardContent>
          <CardFooter>
            <Button onClick={handleNext} className="ml-auto" disabled={!formData.title || !formData.description}>
              Next Step <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </CardFooter>
        </Card>
      )}

      {step === 2 && (
        <Card className="animate-in slide-in-from-right-4 duration-300">
          <CardHeader>
            <CardTitle>Location & Evidence</CardTitle>
            <CardDescription>Where did this happen and do you have photos?</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label>Location</Label>
              <div className="flex gap-2">
                <Input 
                  placeholder="Street, City, Landmark" 
                  className="flex-1" 
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                />
                <Button variant="secondary" onClick={handleAutoFillLocation}>
                  <MapPin className="h-4 w-4 mr-2" /> Auto-fill
                </Button>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>Photo Evidence</Label>
              <div className="border-2 border-dashed rounded-xl p-8 text-center bg-muted/30 relative overflow-hidden group">
                {formData.image ? (
                  <div className="space-y-4">
                    <img src={formData.image} alt="Preview" className="max-h-64 mx-auto rounded-lg shadow-md" />
                    <Button variant="outline" size="sm" onClick={() => setFormData({ ...formData, image: null })}>Remove Photo</Button>
                  </div>
                ) : (
                  <label className="cursor-pointer flex flex-col items-center">
                    <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <Camera className="h-8 w-8 text-primary" />
                    </div>
                    <span className="font-bold">Upload Photo</span>
                    <span className="text-sm text-muted-foreground">JPEG, PNG up to 5MB</span>
                    <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                  </label>
                )}
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button variant="outline" onClick={handleBack}>
              <ChevronLeft className="mr-2 h-4 w-4" /> Back
            </Button>
            <Button onClick={handleSubmit} disabled={isSubmitting || !formData.location}>
              {isSubmitting ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Submitting...</>
              ) : (
                <>Submit Report</>
              )}
            </Button>
          </CardFooter>
        </Card>
      )}

      {step === 3 && (
        <div className="space-y-6 animate-in zoom-in-95 duration-500">
          <div className="text-center py-8">
            <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-white shadow-lg">
              <CheckCircle2 className="h-10 w-10" />
            </div>
            <h2 className="text-2xl font-bold">Notification Dispatched</h2>
            <p className="text-muted-foreground">Your report is now live on the Aapda Setu Map.</p>
          </div>

          <Card className="border-primary/20 bg-primary/5">
            <CardHeader className="flex flex-row items-center gap-3">
              <div className="bg-primary p-2 rounded-lg text-white">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div>
                <CardTitle className="text-lg">AI Response Plan</CardTitle>
                <CardDescription>Initial automated guidance for this incident</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              {aiRecommendation ? (
                <div className="bg-white/50 p-4 rounded-lg border prose prose-sm max-w-none">
                  <p className="whitespace-pre-wrap text-sm leading-relaxed">{aiRecommendation}</p>
                </div>
              ) : (
                <p className="text-sm italic text-muted-foreground">Generating response protocol...</p>
              )}
            </CardContent>
          </Card>

          <div className="flex justify-center gap-4">
            <Button variant="outline" onClick={() => window.location.href = "/map"}>View on Map</Button>
            <Button onClick={() => window.location.href = "/alerts"}>Check Alerts</Button>
          </div>
        </div>
      )}
    </div>
  );
}
