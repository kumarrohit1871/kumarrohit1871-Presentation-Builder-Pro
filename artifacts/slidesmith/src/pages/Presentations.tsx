import { useState } from "react";
import { Link } from "wouter";
import { useListPresentations, useDeletePresentation, getListPresentationsQueryKey, getListRecentPresentationsQueryKey, getGetUserStatsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { PresentationIcon, MoreVertical, Download, Trash2, Eye, Plus, Calendar, Layers } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

export default function Presentations() {
  const { data: presentations, isLoading } = useListPresentations();
  const deletePresentation = useDeletePresentation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const handleDelete = () => {
    if (!deleteId) return;
    
    deletePresentation.mutate(
      { id: deleteId },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListPresentationsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getListRecentPresentationsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetUserStatsQueryKey() });
          toast({
            title: "Presentation deleted",
            description: "The presentation has been permanently removed.",
          });
          setDeleteId(null);
        },
        onError: (error) => {
          toast({
            title: "Error",
            description: error.error || "Failed to delete presentation.",
            variant: "destructive",
          });
          setDeleteId(null);
        }
      }
    );
  };

  return (
    <div className="flex min-h-[100dvh] flex-col bg-background">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8 max-w-6xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">My Presentations</h1>
            <p className="text-muted-foreground mt-1">View, download, and manage your slide decks.</p>
          </div>
          <Link href="/create">
            <Button className="gap-2 shadow-sm">
              <Plus className="h-4 w-4" />
              New Presentation
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-[200px] rounded-xl" />
            ))}
          </div>
        ) : presentations && presentations.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {presentations.map((presentation) => (
              <div key={presentation.id} className="group relative rounded-xl border border-border bg-card shadow-sm hover:shadow-md transition-all flex flex-col">
                <div className="p-5 flex-1 border-b border-border flex flex-col">
                  <div className="flex justify-between items-start mb-4">
                    <div className="inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-secondary/10 text-secondary capitalize">
                      {presentation.status}
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0 -mr-2 text-muted-foreground hover:text-foreground">
                          <span className="sr-only">Open menu</span>
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-40">
                        <DropdownMenuItem asChild>
                          <Link href={`/presentations/${presentation.id}`} className="cursor-pointer w-full flex items-center">
                            <Eye className="mr-2 h-4 w-4" /> View
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <a href={`${import.meta.env.BASE_URL}api/presentations/${presentation.id}/download`} download className="cursor-pointer w-full flex items-center">
                            <Download className="mr-2 h-4 w-4" /> Download PPTX
                          </a>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => setDeleteId(presentation.id)} className="text-destructive cursor-pointer">
                          <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  <h3 className="font-semibold text-lg line-clamp-2 mb-1">{presentation.title || "Untitled"}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-1">{presentation.topic}</p>
                </div>
                
                <div className="p-4 bg-muted/20 text-sm flex justify-between items-center text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <Layers className="h-4 w-4" />
                    <span>{presentation.slideCount} slides</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Calendar className="h-4 w-4" />
                    <span>{format(new Date(presentation.createdAt), "MMM d, yyyy")}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-24 border border-dashed rounded-xl bg-muted/10">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
              <PresentationIcon className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No presentations found</h3>
            <p className="text-muted-foreground max-w-sm mx-auto mb-8">
              Create your first AI-powered presentation in seconds.
            </p>
            <Link href="/create">
              <Button size="lg" className="shadow-sm">Generate Presentation</Button>
            </Link>
          </div>
        )}
      </main>
      
      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your presentation and remove the data from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Footer />
    </div>
  );
}
