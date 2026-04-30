import { useState } from "react";
import { useRoute, Link } from "wouter";
import { 
  useGetPresentation, 
  useListTemplates, 
  useRegeneratePresentation,
  useDeletePresentation,
  getGetPresentationQueryKey,
  getListPresentationsQueryKey,
  getListRecentPresentationsQueryKey,
  getGetUserStatsQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Download, RefreshCw, Trash2, Calendar, Layout, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

const regenerateSchema = z.object({
  templateId: z.string().optional(),
  tone: z.string().max(60).optional(),
  slideCount: z.number().min(4).max(16).optional(),
});

export default function PresentationDetail() {
  const [, params] = useRoute("/presentations/:id");
  const id = params?.id ? parseInt(params.id, 10) : 0;
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: presentation, isLoading, error } = useGetPresentation(id, {
    query: {
      enabled: !!id,
      queryKey: getGetPresentationQueryKey(id)
    }
  });

  const { data: templates } = useListTemplates();
  const deletePresentation = useDeletePresentation();
  const regeneratePresentation = useRegeneratePresentation();

  const [regenOpen, setRegenOpen] = useState(false);

  const form = useForm<z.infer<typeof regenerateSchema>>({
    resolver: zodResolver(regenerateSchema),
    defaultValues: {
      templateId: presentation?.templateId || "",
      tone: presentation?.tone || "",
      slideCount: presentation?.slideCount || 8,
    },
  });

  // Update form defaults when presentation loads
  if (presentation && form.getValues().templateId === "") {
    form.reset({
      templateId: presentation.templateId,
      tone: presentation.tone || "",
      slideCount: presentation.slideCount || 8,
    });
  }

  const handleDelete = () => {
    deletePresentation.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListPresentationsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getListRecentPresentationsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetUserStatsQueryKey() });
          toast({
            title: "Presentation deleted",
            description: "The presentation has been removed.",
          });
          window.location.href = `${import.meta.env.BASE_URL}presentations`;
        },
        onError: (err) => {
          toast({
            title: "Error",
            description: err.error || "Failed to delete presentation.",
            variant: "destructive",
          });
        }
      }
    );
  };

  const onRegenerate = (values: z.infer<typeof regenerateSchema>) => {
    regeneratePresentation.mutate(
      { id, data: values },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetPresentationQueryKey(id) });
          setRegenOpen(false);
          toast({
            title: "Regeneration started",
            description: "Your slides are being redesigned.",
          });
        },
        onError: (err) => {
          toast({
            title: "Error",
            description: err.error || "Failed to regenerate presentation.",
            variant: "destructive",
          });
        }
      }
    );
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[100dvh] flex-col bg-background">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-8 max-w-6xl space-y-6">
          <Skeleton className="h-8 w-48" />
          <div className="flex justify-between items-end">
            <div className="space-y-4">
              <Skeleton className="h-10 w-96" />
              <Skeleton className="h-4 w-64" />
            </div>
            <Skeleton className="h-10 w-32" />
          </div>
          <div className="grid gap-8 sm:grid-cols-2 mt-12">
            <Skeleton className="aspect-[16/9] w-full rounded-lg" />
            <Skeleton className="aspect-[16/9] w-full rounded-lg" />
          </div>
        </main>
      </div>
    );
  }

  if (error || !presentation) {
    return (
      <div className="flex min-h-[100dvh] flex-col bg-background">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center p-4">
          <div className="text-center space-y-4">
            <h1 className="text-3xl font-bold tracking-tight">Presentation Not Found</h1>
            <p className="text-muted-foreground">This presentation may have been deleted or you don't have access.</p>
            <Link href="/presentations">
              <Button>Go to My Presentations</Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const template = templates?.find(t => t.id === presentation.templateId);
  const isPending = presentation.status === "pending" || regeneratePresentation.isPending;

  return (
    <div className="flex min-h-[100dvh] flex-col bg-background">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8 max-w-6xl">
        <Link href="/presentations" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="mr-1 h-4 w-4" />
          Back to Presentations
        </Link>

        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-8 pb-8 border-b">
          <div className="space-y-4 flex-1">
            <div className="flex items-center gap-3">
              <Badge variant={presentation.status === "ready" ? "default" : "secondary"} className="capitalize">
                {presentation.status}
              </Badge>
              {template && (
                <Badge variant="outline" className="gap-1.5 border-primary/20 bg-primary/5 text-primary">
                  <div className="h-2 w-2 rounded-full" style={{ backgroundColor: template.primaryColor }} />
                  {template.name}
                </Badge>
              )}
            </div>
            
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-balance">
              {presentation.title}
            </h1>
            
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <Layout className="h-4 w-4" />
                <span>{presentation.slideCount} slides</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                <span>Created {format(new Date(presentation.createdAt), "MMM d, yyyy")}</span>
              </div>
              {presentation.tone && (
                <div>Tone: <span className="font-medium text-foreground">{presentation.tone}</span></div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {presentation.downloadUrl && presentation.status === "ready" && (
              <a href={presentation.downloadUrl} download>
                <Button size="lg" className="gap-2 shadow-sm">
                  <Download className="h-4 w-4" />
                  Download PPTX
                </Button>
              </a>
            )}

            <Dialog open={regenOpen} onOpenChange={setRegenOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="lg" className="gap-2" disabled={isPending}>
                  <RefreshCw className={cn("h-4 w-4", isPending && "animate-spin")} />
                  Regenerate
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Regenerate Presentation</DialogTitle>
                  <DialogDescription>
                    Change the template, tone, or length to get a different set of slides.
                  </DialogDescription>
                </DialogHeader>
                
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onRegenerate)} className="space-y-6 pt-4">
                    <FormField
                      control={form.control}
                      name="templateId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Template</FormLabel>
                          <FormControl>
                            <select 
                              className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                              value={field.value}
                              onChange={field.onChange}
                            >
                              {templates?.map(t => (
                                <option key={t.id} value={t.id}>{t.name}</option>
                              ))}
                            </select>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="tone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tone</FormLabel>
                          <FormControl>
                            <Input placeholder="Professional, Casual..." {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="slideCount"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex justify-between items-center mb-2">
                            <FormLabel>Slide Count</FormLabel>
                            <span className="text-sm font-medium">{field.value} slides</span>
                          </div>
                          <FormControl>
                            <Slider
                              min={4}
                              max={16}
                              step={1}
                              value={[field.value || 8]}
                              onValueChange={(vals) => field.onChange(vals[0])}
                              className="py-2"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <DialogFooter>
                      <Button type="submit" disabled={regeneratePresentation.isPending}>
                        {regeneratePresentation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Regenerate
                      </Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="lg" className="border-destructive/30 text-destructive hover:bg-destructive/10">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete "{presentation.title}" and remove it from our servers.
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
          </div>
        </div>

        {/* Slide Previews */}
        <div className="space-y-6">
          <h2 className="text-xl font-bold tracking-tight">Slide Previews</h2>
          
          {isPending ? (
            <div className="flex flex-col items-center justify-center py-24 border border-dashed rounded-xl bg-muted/10">
              <RefreshCw className="h-10 w-10 text-primary animate-spin mb-4" />
              <h3 className="text-lg font-medium">Generating your slides...</h3>
              <p className="text-muted-foreground mt-2 max-w-sm text-center">
                This usually takes about 30-60 seconds depending on the slide count.
              </p>
            </div>
          ) : (
            <div className="grid gap-8 sm:grid-cols-2">
              {presentation.slides?.map((slide) => (
                <div key={slide.id} className="group flex flex-col gap-2">
                  <div className="text-xs font-medium text-muted-foreground pl-1 uppercase tracking-wider">
                    Slide {slide.position} • {slide.layout}
                  </div>
                  <div className="rounded-xl overflow-hidden border border-border shadow-md transition-shadow group-hover:shadow-lg bg-card">
                    <SlidePreview slide={slide} template={template} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
}

// Visual Preview Components
function SlidePreview({ slide, template }: { slide: any, template: any }) {
  if (!template) return <div className="aspect-[16/9] bg-muted flex items-center justify-center">Template missing</div>;

  const headingFont = template.fontHeading || 'inherit';
  const bodyFont = template.fontBody || 'inherit';

  const baseStyle = {
    backgroundColor: template.backgroundColor,
    color: template.textColor,
    fontFamily: bodyFont,
  };

  const titleStyle = {
    fontFamily: headingFont,
    color: template.primaryColor,
  };

  switch (slide.layout) {
    case "title":
      return (
        <div className="aspect-[16/9] flex flex-col items-center justify-center p-8 text-center" style={{ ...baseStyle, backgroundColor: template.primaryColor, color: '#fff' }}>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4" style={{ fontFamily: headingFont }}>{slide.title}</h2>
          {slide.subtitle && <p className="text-lg sm:text-xl opacity-90">{slide.subtitle}</p>}
        </div>
      );
    
    case "section":
      return (
        <div className="aspect-[16/9] flex flex-col items-start justify-center p-12" style={baseStyle}>
          <div className="w-16 h-2 mb-6" style={{ backgroundColor: template.accentColor }} />
          <h2 className="text-3xl sm:text-4xl font-bold" style={titleStyle}>{slide.title}</h2>
          {slide.subtitle && <p className="text-xl mt-4 opacity-80">{slide.subtitle}</p>}
        </div>
      );

    case "content":
    case "body":
      return (
        <div className="aspect-[16/9] flex flex-col p-10" style={baseStyle}>
          <h2 className="text-2xl font-bold mb-6 border-b pb-4" style={{ ...titleStyle, borderBottomColor: template.primaryColor + '40' }}>{slide.title}</h2>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{slide.body}</p>
          </div>
        </div>
      );

    case "bullets":
      return (
        <div className="aspect-[16/9] flex flex-col p-10" style={baseStyle}>
          <h2 className="text-2xl font-bold mb-6" style={titleStyle}>{slide.title}</h2>
          <ul className="space-y-3 flex-1 overflow-hidden pl-5">
            {slide.bullets?.map((bullet: string, i: number) => (
              <li key={i} className="text-sm leading-relaxed list-disc marker:text-[color:var(--accentColor)]" style={{ '--accentColor': template.accentColor } as any}>
                {bullet}
              </li>
            ))}
          </ul>
        </div>
      );

    case "two-column":
      const half = Math.ceil((slide.bullets?.length || 0) / 2);
      const col1 = slide.bullets?.slice(0, half) || [];
      const col2 = slide.bullets?.slice(half) || [];
      return (
        <div className="aspect-[16/9] flex flex-col p-10" style={baseStyle}>
          <h2 className="text-2xl font-bold mb-6" style={titleStyle}>{slide.title}</h2>
          <div className="grid grid-cols-2 gap-8 flex-1 overflow-hidden">
            <ul className="space-y-3 pl-5">
              {col1.map((bullet: string, i: number) => (
                <li key={i} className="text-sm leading-relaxed list-disc marker:text-[color:var(--accentColor)]" style={{ '--accentColor': template.accentColor } as any}>{bullet}</li>
              ))}
            </ul>
            <ul className="space-y-3 pl-5">
              {col2.map((bullet: string, i: number) => (
                <li key={i} className="text-sm leading-relaxed list-disc marker:text-[color:var(--accentColor)]" style={{ '--accentColor': template.accentColor } as any}>{bullet}</li>
              ))}
            </ul>
          </div>
        </div>
      );

    case "quote":
      return (
        <div className="aspect-[16/9] flex flex-col items-center justify-center p-12 text-center" style={{ ...baseStyle, backgroundColor: template.accentColor + '10' }}>
          <div className="text-6xl mb-2" style={{ color: template.accentColor }}>"</div>
          <p className="text-2xl sm:text-3xl font-medium italic mb-6 leading-tight" style={titleStyle}>
            {slide.body || slide.title}
          </p>
          <div className="h-0.5 w-12 mx-auto mb-4" style={{ backgroundColor: template.primaryColor }} />
          {slide.subtitle && <p className="font-semibold">{slide.subtitle}</p>}
        </div>
      );

    case "conclusion":
      return (
        <div className="aspect-[16/9] flex flex-col items-center justify-center p-12 text-center" style={baseStyle}>
          <h2 className="text-3xl sm:text-4xl font-bold mb-6" style={titleStyle}>{slide.title}</h2>
          <p className="text-lg opacity-90 max-w-lg mb-8">{slide.body || slide.subtitle}</p>
          <div className="px-6 py-3 rounded-lg font-medium" style={{ backgroundColor: template.primaryColor, color: '#fff' }}>
            Thank You
          </div>
        </div>
      );

    default:
      // Fallback
      return (
        <div className="aspect-[16/9] flex flex-col p-10" style={baseStyle}>
          <h2 className="text-2xl font-bold mb-4" style={titleStyle}>{slide.title}</h2>
          <div className="text-sm">{slide.body}</div>
        </div>
      );
  }
}
