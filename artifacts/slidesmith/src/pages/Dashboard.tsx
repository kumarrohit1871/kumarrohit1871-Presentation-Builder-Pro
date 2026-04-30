import { Link } from "wouter";
import { useGetUserStats, useListRecentPresentations } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Presentation as PresentationIcon, Plus, Clock, FileText, LayoutTemplate, ArrowRight } from "lucide-react";
import { format } from "date-fns";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetUserStats();
  const { data: recent, isLoading: recentLoading } = useListRecentPresentations();

  return (
    <div className="flex min-h-[100dvh] flex-col bg-background">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground mt-1">Welcome back. Here's an overview of your presentations.</p>
          </div>
          <Link href="/create">
            <Button className="gap-2 shadow-sm">
              <Plus className="h-4 w-4" />
              New Presentation
            </Button>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-12">
          <StatCard 
            title="Total Presentations" 
            value={stats?.totalPresentations} 
            loading={statsLoading} 
            icon={<PresentationIcon className="h-4 w-4 text-primary" />} 
          />
          <StatCard 
            title="Total Slides" 
            value={stats?.totalSlides} 
            loading={statsLoading} 
            icon={<FileText className="h-4 w-4 text-secondary" />} 
          />
          <StatCard 
            title="Created This Week" 
            value={stats?.presentationsThisWeek} 
            loading={statsLoading} 
            icon={<Clock className="h-4 w-4 text-accent" />} 
          />
          <StatCard 
            title="Favorite Template" 
            value={stats?.favoriteTemplate || "None yet"} 
            loading={statsLoading} 
            icon={<LayoutTemplate className="h-4 w-4 text-primary" />} 
          />
        </div>

        {/* Recent Presentations */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold tracking-tight">Recent Presentations</h2>
            <Link href="/presentations">
              <Button variant="ghost" size="sm" className="gap-1">
                View all <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          {recentLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-48 rounded-xl" />
              ))}
            </div>
          ) : recent && recent.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {recent.map((presentation) => (
                <Link key={presentation.id} href={`/presentations/${presentation.id}`}>
                  <div className="group relative overflow-hidden rounded-xl border border-border bg-card shadow-sm hover:shadow-md hover:border-primary/50 transition-all cursor-pointer h-full flex flex-col">
                    <div className="p-5 flex-1 bg-muted/30 border-b border-border flex flex-col justify-center items-center text-center">
                      <PresentationIcon className="h-10 w-10 text-muted-foreground/50 mb-3 group-hover:text-primary/50 transition-colors" />
                      <h3 className="font-semibold text-lg line-clamp-2 px-2">{presentation.title || "Untitled"}</h3>
                    </div>
                    <div className="p-4 bg-card text-sm">
                      <div className="flex justify-between items-center text-muted-foreground mb-2">
                        <span className="truncate pr-2">{presentation.topic}</span>
                        <span className="shrink-0">{presentation.slideCount} slides</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-medium px-2 py-1 rounded-md bg-secondary/10 text-secondary capitalize">
                          {presentation.status}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(presentation.createdAt), "MMM d, yyyy")}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 border border-dashed rounded-xl bg-muted/10">
              <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
                <PresentationIcon className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-2">No presentations yet</h3>
              <p className="text-muted-foreground max-w-sm mx-auto mb-6">
                You haven't created any presentations yet. Start your first AI-generated deck now.
              </p>
              <Link href="/create">
                <Button className="shadow-sm">Create Your First Deck</Button>
              </Link>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

function StatCard({ title, value, loading, icon }: { title: string; value: string | number | undefined; loading: boolean; icon: React.ReactNode }) {
  return (
    <div className="rounded-xl border bg-card p-6 shadow-sm">
      <div className="flex flex-row items-center justify-between pb-2">
        <h3 className="text-sm font-medium tracking-tight text-muted-foreground">{title}</h3>
        {icon}
      </div>
      <div>
        {loading ? (
          <Skeleton className="h-8 w-20 mt-1" />
        ) : (
          <div className="text-2xl font-bold">{value !== undefined ? value : "—"}</div>
        )}
      </div>
    </div>
  );
}
