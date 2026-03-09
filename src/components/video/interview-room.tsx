
"use client"

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { 
  Video, 
  VideoOff, 
  Mic, 
  MicOff, 
  PhoneOff, 
  MessageSquare, 
  Settings,
  Users,
  Brain,
  Loader2
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface InterviewRoomProps {
  interviewId: string;
  onLeave: () => void;
  role: 'HR' | 'Candidate';
}

export function InterviewRoom({ interviewId, onLeave, role }: InterviewRoomProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isDisconnecting, setIsDisconnecting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        setHasCameraPermission(true);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions to join the interview.',
        });
      }
    };

    getCameraPermission();

    return () => {
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [toast]);

  const toggleVideo = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getVideoTracks().forEach(track => track.enabled = !isVideoOn);
      setIsVideoOn(!isVideoOn);
    }
  };

  const toggleMic = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getAudioTracks().forEach(track => track.enabled = !isMicOn);
      setIsMicOn(!isMicOn);
    }
  };

  const handleEndCall = () => {
    setIsDisconnecting(true);
    // Explicitly stop tracks before leaving
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    // Small delay for UI feedback
    setTimeout(() => {
      onLeave();
    }, 1000);
  };

  if (isDisconnecting) {
    return (
      <div className="fixed inset-0 z-[110] bg-background flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
        <p className="text-sm font-bold uppercase tracking-widest text-muted-foreground animate-pulse">Disconnecting Session...</p>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] bg-background flex flex-col">
      {/* Header */}
      <div className="h-16 border-b border-white/10 flex items-center justify-between px-6 bg-card/50 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <div className="p-2 rounded-lg bg-primary/20">
            <Brain className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="font-headline font-bold text-sm">Live Interview Session</h2>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">ID: {interviewId}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex -space-x-2 mr-4">
            <div className="w-8 h-8 rounded-full border-2 border-background bg-primary/20 flex items-center justify-center text-[10px] font-bold">HR</div>
            <div className="w-8 h-8 rounded-full border-2 border-background bg-accent/20 flex items-center justify-center text-[10px] font-bold">CN</div>
          </div>
          <Button variant="outline" size="sm" className="border-white/10 h-8">
            <Settings className="w-4 h-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="flex-1 p-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-center justify-center max-w-7xl mx-auto w-full">
        {/* Local Stream */}
        <div className="relative aspect-video rounded-2xl overflow-hidden bg-card border border-white/10 shadow-2xl group">
          <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
          {(!isVideoOn || hasCameraPermission === false) && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-card">
              <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-4">
                <VideoOff className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium text-muted-foreground">Camera is turned off</p>
            </div>
          )}
          <div className="absolute bottom-4 left-4 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[10px] font-bold">
            You ({role})
          </div>
        </div>

        {/* Remote Stream (Mock) */}
        <div className="relative aspect-video rounded-2xl overflow-hidden bg-card border border-white/10 shadow-2xl group">
          <img 
            src={`https://picsum.photos/seed/${interviewId}/800/450`} 
            alt="Remote participant" 
            className="w-full h-full object-cover opacity-80"
          />
          <div className="absolute bottom-4 left-4 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[10px] font-bold">
            {role === 'HR' ? 'Candidate' : 'Interviewer'}
          </div>
          <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="p-3 rounded-full bg-primary/20 backdrop-blur-md">
              <Users className="w-6 h-6 text-primary" />
            </div>
          </div>
        </div>
      </div>

      {/* Control Bar */}
      <div className="h-24 border-t border-white/10 flex items-center justify-center px-6 bg-card/50 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <Button 
            variant={isMicOn ? "outline" : "destructive"} 
            size="icon" 
            className="h-12 w-12 rounded-full border-white/10"
            onClick={toggleMic}
          >
            {isMicOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
          </Button>
          <Button 
            variant={isVideoOn ? "outline" : "destructive"} 
            size="icon" 
            className="h-12 w-12 rounded-full border-white/10"
            onClick={toggleVideo}
          >
            {isVideoOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
          </Button>
          <div className="w-px h-8 bg-white/10 mx-2" />
          <Button 
            variant="outline" 
            size="icon" 
            className="h-12 w-12 rounded-full border-white/10"
          >
            <MessageSquare className="w-5 h-5" />
          </Button>
          <Button 
            variant="destructive" 
            size="lg" 
            className="rounded-full px-8 h-12 font-bold shadow-lg shadow-destructive/20"
            onClick={handleEndCall}
          >
            <PhoneOff className="w-5 h-5 mr-2" />
            End Call
          </Button>
        </div>
      </div>

      {hasCameraPermission === false && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 w-full max-w-md px-4">
          <Alert variant="destructive" className="glass border-destructive/50">
            <AlertTitle>Camera Access Required</AlertTitle>
            <AlertDescription>
              Please allow camera access in your browser settings and refresh the page to participate in the video call.
            </AlertDescription>
          </Alert>
        </div>
      )}
    </div>
  );
}
