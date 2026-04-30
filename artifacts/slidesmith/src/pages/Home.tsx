import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useListTemplates } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Sparkles, Zap, Palette, Presentation as PresentationIcon, Clock, ShieldCheck } from "lucide-react";

export default function Home() {
  const { data: templates, isLoading } = useListTemplates();

  return (
    <div className="flex min-h-[100dvh] flex-col bg-background selection:bg-primary/20 selection:text-primary">
      <Navbar />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden pt-24 pb-32 lg:pt-36 lg:pb-40">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-background to-background" />
          <div className="container relative z-10 mx-auto px-4 md:px-6">
            <div className="grid gap-12 lg:grid-cols-2 lg:gap-8 items-center">
              <div className="flex flex-col justify-center space-y-8 max-w-2xl">
                <div className="space-y-4">
                  <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
                    <Sparkles className="mr-2 h-4 w-4" />
                    AI-Powered Presentation Generator
                  </div>
                  <h1 className="text-5xl font-extrabold tracking-tight text-foreground sm:text-6xl xl:text-7xl">
                    Beautiful slides in <span className="text-primary">seconds</span>, not hours.
                  </h1>
                  <p className="text-xl text-muted-foreground leading-relaxed">
                    Stop wrestling with formatting. Describe your topic, pick a stunning template, and let slidesmith.ai craft a polished, professional deck instantly.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Link href="/sign-up">
                    <Button size="lg" className="h-14 px-8 text-lg w-full sm:w-auto shadow-lg shadow-primary/25">
                      Start Building Free
                    </Button>
                  </Link>
                  <Link href="#templates">
                    <Button size="lg" variant="outline" className="h-14 px-8 text-lg w-full sm:w-auto border-2">
                      View Templates
                    </Button>
                  </Link>
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex -space-x-2">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="h-8 w-8 rounded-full border-2 border-background bg-muted flex items-center justify-center text-xs font-medium">
                        {String.fromCharCode(64 + i)}
                      </div>
                    ))}
                  </div>
                  <p>Trusted by 10,000+ professionals</p>
                </div>
              </div>
              
              <div className="relative mx-auto w-full max-w-[600px] lg:max-w-none">
                <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-primary to-secondary opacity-30 blur-2xl" />
                <img
                  src={`${import.meta.env.BASE_URL}hero-mockup.png`}
                  alt="slidesmith.ai generating beautiful presentations"
                  className="relative rounded-2xl border border-border/50 bg-background/50 shadow-2xl"
                />
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="bg-muted/50 py-24">
          <div className="container px-4 md:px-6">
            <div className="text-center mb-16 space-y-4">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">How slidesmith.ai Works</h2>
              <p className="text-lg text-muted-foreground max-w-[800px] mx-auto">
                From blank page to boardroom-ready in three simple steps.
              </p>
            </div>
            
            <div className="grid gap-8 md:grid-cols-3">
              {[
                {
                  icon: <Zap className="h-8 w-8 text-secondary" />,
                  title: "1. Tell us your topic",
                  desc: "Enter a brief description, paste some notes, or provide an outline. Our AI understands your intent and structures the narrative."
                },
                {
                  icon: <Palette className="h-8 w-8 text-primary" />,
                  title: "2. Choose your style",
                  desc: "Select from our library of designer-crafted templates. We automatically map your content to the optimal slide layouts."
                },
                {
                  icon: <PresentationIcon className="h-8 w-8 text-accent" />,
                  title: "3. Download & Present",
                  desc: "Get a fully editable PPTX file instantly. Make any final tweaks in PowerPoint, or present it straight away."
                }
              ].map((step, i) => (
                <div key={i} className="relative group rounded-2xl border border-border bg-background p-8 shadow-sm transition-all hover:shadow-md hover:border-primary/50">
                  <div className="mb-6 inline-flex h-16 w-16 items-center justify-center rounded-xl bg-muted group-hover:scale-110 transition-transform">
                    {step.icon}
                  </div>
                  <h3 className="mb-3 text-xl font-bold">{step.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Templates Gallery Preview */}
        <section id="templates" className="py-24">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
              <div className="space-y-4 max-w-2xl">
                <h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">Designer-Crafted Templates</h2>
                <p className="text-lg text-muted-foreground">
                  Beautiful, professional designs that automatically adapt to your content.
                </p>
              </div>
              <Link href="/sign-up">
                <Button variant="outline" className="gap-2">
                  Explore All Templates
                </Button>
              </Link>
            </div>
            
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {isLoading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="h-[280px] rounded-xl" />
                ))
              ) : (
                templates?.slice(0, 6).map((template) => (
                  <div key={template.id} className="group relative overflow-hidden rounded-xl border border-border bg-background shadow-sm transition-all hover:shadow-md">
                    <div 
                      className="h-48 w-full p-6 flex flex-col justify-center"
                      style={{ 
                        backgroundColor: template.backgroundColor,
                        color: template.textColor,
                        fontFamily: template.fontHeading
                      }}
                    >
                      <h3 className="text-2xl font-bold mb-2 truncate" style={{ color: template.primaryColor }}>
                        {template.name}
                      </h3>
                      <p className="opacity-80 text-sm line-clamp-2" style={{ fontFamily: template.fontBody }}>
                        {template.description}
                      </p>
                      
                      {/* Swatches */}
                      <div className="absolute bottom-4 right-4 flex gap-1">
                        {[template.primaryColor, template.accentColor, template.backgroundColor].map((color, i) => (
                          <div key={i} className="h-6 w-6 rounded-full border border-black/10 shadow-sm" style={{ backgroundColor: color }} />
                        ))}
                      </div>
                    </div>
                    <div className="p-4 border-t border-border flex justify-between items-center bg-card">
                      <span className="font-medium">{template.name}</span>
                      <span className="text-xs text-muted-foreground uppercase tracking-wider">{template.category}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="bg-primary text-primary-foreground py-24">
          <div className="container px-4 md:px-6">
            <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-4">
                <Clock className="h-10 w-10 text-secondary" />
                <h3 className="text-xl font-bold">Unmatched Speed</h3>
                <p className="text-primary-foreground/80">Generate a 10-slide deck in under 60 seconds. Perfect for last-minute meetings and tight deadlines.</p>
              </div>
              <div className="space-y-4">
                <Sparkles className="h-10 w-10 text-accent" />
                <h3 className="text-xl font-bold">Smart Narrative</h3>
                <p className="text-primary-foreground/80">Our AI doesn't just format text—it analyzes your input to build a compelling story arc with logical flow.</p>
              </div>
              <div className="space-y-4">
                <ShieldCheck className="h-10 w-10 text-secondary" />
                <h3 className="text-xl font-bold">Native PPTX Export</h3>
                <p className="text-primary-foreground/80">Download real PowerPoint files. No proprietary formats, no lock-in. Edit everything in Microsoft Office or Google Slides.</p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-32">
          <div className="container px-4 md:px-6">
            <div className="relative rounded-3xl overflow-hidden bg-background border border-border shadow-2xl">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-secondary/5" />
              <div className="relative p-12 md:p-20 text-center flex flex-col items-center justify-center space-y-8">
                <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight max-w-3xl">
                  Ready to stop stressing over slides?
                </h2>
                <p className="text-xl text-muted-foreground max-w-2xl">
                  Join thousands of professionals who have reclaimed their time. Create your first presentation today.
                </p>
                <Link href="/sign-up">
                  <Button size="lg" className="h-14 px-10 text-lg shadow-xl shadow-primary/20">
                    Get Started for Free
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
}
