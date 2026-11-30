import { useAuth } from "@/hooks/useAuth";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Radio, Mic, Settings, Ticket, Video } from "lucide-react";
import Link from "next/link";

export default function AdminDashboard() {
  const { profile, signOut } = useAuth();

  return (
    <ProtectedRoute requireAdmin>
      <div className="page-container">
        <div className="max-w-7xl mx-auto section-spacing">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold mb-2">Admin Dashboard</h1>
              <div className="flex items-center gap-2">
                <Badge variant="secondary">
                  {profile?.role === "otwl-dj" ? "DJ" : 
                   profile?.role === "otwl-podcast" ? "Podcast" : 
                   profile?.role === "otwl-staff" ? "Staff" : "User"}
                </Badge>
                {profile?.is_admin && (
                  <Badge variant="destructive">Admin</Badge>
                )}
              </div>
            </div>
            <Button variant="outline" onClick={signOut}>
              Sign Out
            </Button>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <Radio className="w-8 h-8 mb-2 text-primary" />
                <CardTitle>Playlists</CardTitle>
                <CardDescription>
                  View current playlists
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/admin/playlists">
                  <Button className="w-full">View Details</Button>
                </Link>
              </CardContent>
            </Card>

            {(profile?.role === "otwl-dj" || profile?.is_admin) && (
              <Card>
                <CardHeader>
                  <Mic className="w-8 h-8 mb-2 text-primary" />
                  <CardTitle>Media</CardTitle>
                  <CardDescription>
                    Manage your shows and schedule
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Link href="/admin/media">
                    <Button className="w-full">Go to Dashboard</Button>
                  </Link>
                </CardContent>
              </Card>
            )}

            {profile?.is_admin && (
              <>
                <Card>
                  <CardHeader>
                    <Users className="w-8 h-8 mb-2 text-primary" />
                    <CardTitle>DJ Management</CardTitle>
                    <CardDescription>
                      Manage staff, DJs, and roles
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Link href="/admin/djs">
                      <Button className="w-full">Manage Users</Button>
                    </Link>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <Ticket className="w-8 h-8 mb-2 text-primary" />
                    <CardTitle>Shows & Tickets</CardTitle>
                    <CardDescription>
                      Manage venue shows and ticket links on the listener map
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Link href="/admin/shows">
                      <Button className="w-full">Manage Shows</Button>
                    </Link>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <Video className="w-8 h-8 mb-2 text-primary" />
                    <CardTitle>Video Chat</CardTitle>
                    <CardDescription>
                      Host and invite artists to a live VDO.Ninja video chat
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Link href="/admin/video">
                      <Button className="w-full">Open Host Tools</Button>
                    </Link>
                  </CardContent>
                </Card>
              </>
            )}
          </div>

          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Quick Stats</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <p className="text-3xl font-bold text-primary">24/7</p>
                  <p className="text-sm text-muted-foreground">Broadcast</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-primary">Live</p>
                  <p className="text-sm text-muted-foreground">Status</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-primary">-</p>
                  <p className="text-sm text-muted-foreground">Listeners</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-primary">5</p>
                  <p className="text-sm text-muted-foreground">Daily Blocks</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </ProtectedRoute>
  );
}