import { useState } from "react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Copy, ExternalLink, Plus, Trash2, Radio, Users, MonitorPlay } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { buildHostLink, buildGuestLink, buildDirectorLink, type GuestInvite } from "@/lib/vdoNinja";

export default function AdminVideo() {
  const [room, setRoom] = useState("GolfMusic");
  const [episode, setEpisode] = useState("Episode1");
  const [guestName, setGuestName] = useState("");
  const [guests, setGuests] = useState<GuestInvite[]>([]);
  const [showDirector, setShowDirector] = useState(false);

  const config = { room, episode };
  const hostLink = buildHostLink(config);
  const directorLink = buildDirectorLink(config);

  const copyToClipboard = (value: string, label: string) => {
    navigator.clipboard.writeText(value);
    toast.success(`${label} copied to clipboard`);
  };

  const addGuest = () => {
    if (!guestName.trim()) {
      toast.error("Enter an artist name first");
      return;
    }
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const link = buildGuestLink(config, guestName, id.slice(-6));
    setGuests((prev) => [...prev, { id, name: guestName.trim(), link }]);
    setGuestName("");
    toast.success(`Invite generated for ${guestName.trim()}`);
  };

  const removeGuest = (id: string) => {
    setGuests((prev) => prev.filter((g) => g.id !== id));
  };

  return (
    <ProtectedRoute requireAdmin>
      <div className="page-container">
        <div className="max-w-4xl mx-auto section-spacing">
          <Link href="/admin" className="inline-flex items-center gap-2 text-sm text-muted hover:text-foreground mb-6">
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Link>

          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-1 flex items-center gap-3">
              <Radio className="w-8 h-8 text-primary" /> Video Chat Host Tools
            </h1>
            <p className="text-muted">Set up a VDO.Ninja room, invite artists, and monitor every feed</p>
          </div>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Room Setup</CardTitle>
              <CardDescription>This room name and episode label are used to build every link below</CardDescription>
            </CardHeader>
            <CardContent className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Room Name</Label>
                <Input value={room} onChange={(e) => setRoom(e.target.value)} placeholder="GolfMusic" />
              </div>
              <div className="space-y-1.5">
                <Label>Episode Label</Label>
                <Input value={episode} onChange={(e) => setEpisode(e.target.value)} placeholder="Episode1" />
              </div>
            </CardContent>
          </Card>

          <Card className="mb-6 border-primary/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Radio className="w-5 h-5 text-primary" /> Your Host Link
              </CardTitle>
              <CardDescription>Open this to go live as the broadcaster/director</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col sm:flex-row gap-2">
              <Input readOnly value={hostLink} className="font-mono text-xs flex-1" />
              <div className="flex gap-2">
                <Button variant="outline" size="icon" onClick={() => copyToClipboard(hostLink, "Host link")}>
                  <Copy className="w-4 h-4" />
                </Button>
                <Button onClick={() => window.open(hostLink, "_blank")}>
                  <ExternalLink className="w-4 h-4 mr-2" /> Go Live
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" /> Guest Invite Links
              </CardTitle>
              <CardDescription>Generate a unique invite link per artist and send it to them</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2 mb-4">
                <Input
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Artist name, e.g. Nova Rae"
                  onKeyDown={(e) => e.key === "Enter" && addGuest()}
                />
                <Button onClick={addGuest}>
                  <Plus className="w-4 h-4 mr-2" /> Generate
                </Button>
              </div>

              {guests.length === 0 ? (
                <p className="text-sm text-muted text-center py-6">No invites generated yet</p>
              ) : (
                <div className="space-y-2">
                  {guests.map((guest) => (
                    <div key={guest.id} className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center p-3 rounded-lg bg-accent border border-border">
                      <span className="font-medium text-sm sm:w-32 shrink-0 truncate">{guest.name}</span>
                      <Input readOnly value={guest.link} className="font-mono text-xs flex-1" />
                      <div className="flex gap-2 shrink-0">
                        <Button variant="ghost" size="icon" onClick={() => copyToClipboard(guest.link, `${guest.name}'s invite`)}>
                          <Copy className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => window.open(guest.link, "_blank")}>
                          <ExternalLink className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => removeGuest(guest.id)}>
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MonitorPlay className="w-5 h-5 text-primary" /> Director / Mixer View
              </CardTitle>
              <CardDescription>Monitor every joined feed without leaving this page</CardDescription>
            </CardHeader>
            <CardContent>
              {!showDirector ? (
                <Button variant="outline" onClick={() => setShowDirector(true)} className="w-full">
                  <MonitorPlay className="w-4 h-4 mr-2" /> Load Director Monitor
                </Button>
              ) : (
                <div className="aspect-video w-full rounded-lg overflow-hidden border border-border bg-black">
                  <iframe
                    src={directorLink}
                    className="w-full h-full"
                    allow="camera; microphone; autoplay; fullscreen; display-capture"
                    title="VDO.Ninja Director View"
                  />
                </div>
              )}
              <div className="flex justify-end mt-3">
                <Button variant="ghost" size="sm" onClick={() => copyToClipboard(directorLink, "Director link")}>
                  <Copy className="w-3.5 h-3.5 mr-2" /> Copy Director Link
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </ProtectedRoute>
  );
}