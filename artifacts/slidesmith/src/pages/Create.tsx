import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useListTemplates, useCreatePresentation, getListPresentationsQueryKey, getListRecentPresentationsQueryKey, getGetUserStatsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2, Wand2, ArrowLeft, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { TemplateMiniPreview } from "@/components/TemplateMiniPreview";

const formSchema = z.object({
  topic: z.string().min(2, "Topic must be at least 2 characters").max(200),
  dataInput: z.string().max(8000).optional(),
  audience: z.string().max(200).optional(),
  tone: z.string().max(60).optional(),
  templateId: z.string().min(1, "Please select a template"),
  slideCount: z.number().min(4).max(16),
});

const TONES = ["Professional", "Casual", "Persuasive", "Educational", "Inspirational", "Direct"];

export default function Create() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: templates, isLoading: templatesLoading } = useListTemplates();
  const createPresentation = useCreatePresentation();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      topic: "",
      dataInput: "",
      audience: "",
      tone: "",
      templateId: "",
      slideCount: 8,
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    createPresentation.mutate(
      { data: values },
      {
        onSuccess: (data) => {
          queryClient.invalidateQueries({ queryKey: getListPresentationsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getListRecentPresentationsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetUserStatsQueryKey() });
          toast({
            title: "Success",
            description: "Presentation generated successfully.",
          });
          setLocation(`/presentations/${data.id}`);
        },
        onError: (error) => {
          toast({
            title: "Generation failed",
            description: error.error || "An unexpected error occurred.",
            variant: "destructive",
          });
        },
      }
    );
  };

  const isPending = createPresentation.isPending;

  if (isPending) {
    return (
      <div className="flex min-h-[100dvh] flex-col bg-background">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center p-4">
          <div className="relative w-24 h-24 mb-8">
            <div className="absolute inset-0 rounded-full border-t-2 border-primary animate-spin" />
            <div className="absolute inset-2 rounded-full border-r-2 border-secondary animate-spin animation-delay-150" />
            <div className="absolute inset-4 rounded-full border-b-2 border-accent animate-spin animation-delay-300" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Wand2 className="h-8 w-8 text-primary animate-pulse" />
            </div>
          </div>
          <h2 className="text-2xl font-bold tracking-tight mb-2">Designing your slides...</h2>
          <p className="text-muted-foreground text-center max-w-sm">
            Our AI is structuring your narrative, matching it to your template, and crafting the perfect layouts.
          </p>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-[100dvh] flex-col bg-background">
      <Navbar />
      
      <main className="flex-1 container max-w-4xl mx-auto px-4 py-8">
        <div className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white -mx-4 px-8 py-8 mb-8">
          <Link href="/dashboard" className="inline-flex items-center text-sm font-medium text-white/80 hover:text-white mb-4">
            <ArrowLeft className="mr-1 h-4 w-4" />
            Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold tracking-tight">Create Presentation</h1>
          <p className="text-white/80 mt-1">Tell us what you want to present, and we'll handle the rest.</p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="grid gap-8 md:grid-cols-[1fr_300px]">
              <div className="space-y-6">
                <div className="space-y-4 rounded-xl border bg-card p-6 shadow-sm">
                  <h2 className="text-xl font-semibold"><span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold mr-2">1</span>Content</h2>
                  
                  <FormField
                    control={form.control}
                    name="topic"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Topic *</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Q3 Marketing Strategy, The Future of AI in Healthcare" {...field} />
                        </FormControl>
                        <FormDescription>What is this presentation about?</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="dataInput"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Supporting Data or Notes (Optional)</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Paste your raw notes, outlines, key statistics, or talking points here..." 
                            className="min-h-[150px] resize-y" 
                            {...field} 
                          />
                        </FormControl>
                        <FormDescription>We'll weave this information into the slides.</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="space-y-4 rounded-xl border bg-card p-6 shadow-sm">
                  <h2 className="text-xl font-semibold"><span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold mr-2">2</span>Context</h2>
                  
                  <FormField
                    control={form.control}
                    name="audience"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Audience (Optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Executive Board, High School Students, Potential Investors" {...field} />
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
                        <FormLabel>Tone (Optional)</FormLabel>
                        <FormControl>
                          <div className="space-y-3">
                            <Input placeholder="e.g. Professional, Casual" {...field} />
                            <div className="flex flex-wrap gap-2">
                              {TONES.map(tone => (
                                <button
                                  key={tone}
                                  type="button"
                                  onClick={() => field.onChange(tone)}
                                  className={cn(
                                    "px-3 py-1 rounded-full text-xs font-medium border transition-colors",
                                    field.value === tone 
                                      ? "bg-indigo-600 text-white border-indigo-600" 
                                      : "bg-muted/50 border-border hover:bg-muted text-muted-foreground hover:text-foreground"
                                  )}
                                >
                                  {tone}
                                </button>
                              ))}
                            </div>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <div className="space-y-6">
                <div className="space-y-6 rounded-xl border bg-card p-6 shadow-sm">
                  <h2 className="text-xl font-semibold"><span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold mr-2">3</span>Structure</h2>
                  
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
                            value={[field.value]}
                            onValueChange={(vals) => field.onChange(vals[0])}
                            className="py-4"
                          />
                        </FormControl>
                        <FormDescription>Roughly 1 minute per slide is standard.</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="space-y-4 rounded-xl border bg-card p-6 shadow-sm flex-1">
                  <h2 className="text-xl font-semibold"><span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold mr-2">4</span>Style</h2>
                  
                  <FormField
                    control={form.control}
                    name="templateId"
                    render={({ field }) => (
                      <FormItem className="space-y-3">
                        <FormLabel>Template *</FormLabel>
                        <FormControl>
                          <div className="grid gap-3">
                            {templatesLoading ? (
                              Array.from({ length: 4 }).map((_, i) => (
                                <Skeleton key={i} className="h-20 rounded-lg w-full" />
                              ))
                            ) : templates?.map((template) => (
                              <div
                                key={template.id}
                                onClick={() => field.onChange(template.id)}
                                className={cn(
                                  "relative overflow-hidden rounded-lg border-2 cursor-pointer transition-all duration-150",
                                  field.value === template.id
                                    ? "border-indigo-600 ring-2 ring-indigo-200 shadow-md scale-[1.01]"
                                    : "border-transparent hover:border-indigo-300 hover:shadow-sm"
                                )}
                              >
                                <TemplateMiniPreview template={template} variant="picker" />
                                {/* Name overlay on top of the preview */}
                                <div
                                  className="absolute bottom-0 left-0 right-0 px-2 py-1.5 flex items-center justify-between"
                                  style={{ background: `#${template.primaryColor}cc` }}
                                >
                                  <span className="text-xs font-semibold text-white truncate">{template.name}</span>
                                  <span
                                    className="text-[9px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded ml-1 shrink-0"
                                    style={{ background: `#${template.accentColor}`, color: "#fff" }}
                                  >
                                    {template.category}
                                  </span>
                                </div>
                                {field.value === template.id && (
                                  <div className="absolute top-1.5 right-1.5 bg-indigo-600 text-white rounded-full p-0.5 shadow-md">
                                    <Check className="w-3 h-3" strokeWidth={3} />
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4 pb-12">
              <Button type="submit" size="lg" className="px-10 py-4 rounded-xl font-bold bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-200" disabled={isPending}>
                {isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Wand2 className="mr-2 h-4 w-4" />
                    Generate Presentation
                  </>
                )}
              </Button>
            </div>
          </form>
        </Form>
      </main>
      
      <Footer />
    </div>
  );
}
