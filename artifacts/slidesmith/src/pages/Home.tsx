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
        <section className="relative overflow-hidden pt-24 pb-32 lg:pt-36 lg:pb-40 bg-gradient-to-br from-[#4F46E5] via-[#7C3AED] to-[#DB2777]">
          <div className="container relative z-10 mx-auto px-4 md:px-6">
            <div className="grid gap-12 lg:grid-cols-2 lg:gap-8 items-center">
              <div className="flex flex-col justify-center space-y-8 max-w-2xl">
                <div className="space-y-4">
                  <div className="inline-flex items-center rounded-full border border-white/30 bg-white/20 px-3 py-1 text-sm font-medium text-white">
                    <Sparkles className="mr-2 h-4 w-4" />
                    AI-Powered Presentation Generator
                  </div>
                  <h1 className="text-5xl font-extrabold tracking-tight text-white sm:text-6xl xl:text-7xl">
                    Beautiful slides in <span className="text-yellow-300">seconds</span>, not hours.
                  </h1>
                  <p className="text-xl text-white/90 leading-relaxed">
                    Stop wrestling with formatting. Describe your topic, pick a stunning template, and let slidesmith.ai craft a polished, professional deck instantly.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Link href="/sign-up">
                    <Button size="lg" className="h-14 px-8 text-lg w-full sm:w-auto shadow-lg shadow-black/25 bg-white text-indigo-700 hover:bg-white/90">
                      Start Building Free
                    </Button>
                  </Link>
                  <Link href="#templates">
                    <Button size="lg" variant="outline" className="h-14 px-8 text-lg w-full sm:w-auto border-2 border-white/50 text-white hover:bg-white/10 hover:text-white bg-transparent">
                      View Templates
                    </Button>
                  </Link>
                </div>
                <div className="flex items-center gap-4 text-sm text-white/90">
                  <div className="flex -space-x-2">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="h-8 w-8 rounded-full border-2 border-white/30 bg-white/20 flex items-center justify-center text-xs font-medium text-white">
                        {String.fromCharCode(64 + i)}
                      </div>
                    ))}
                  </div>
                  <p>Trusted by 10,000+ professionals</p>
                </div>
              </div>
              
              <div className="relative mx-auto w-full max-w-[600px] lg:max-w-none">
                <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-white/30 to-white/10 opacity-30 blur-2xl" />
                <img
                  src={`${import.meta.env.BASE_URL}hero-mockup.png`}
                  alt="slidesmith.ai generating beautiful presentations"
                  className="relative rounded-2xl border border-white/20 bg-background/50 shadow-2xl"
                />
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="bg-gradient-to-b from-slate-50 to-white py-24">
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
                  icon: <Zap className="h-8 w-8 text-white" />,
                  title: "1. Tell us your topic",
                  desc: "Enter a brief description, paste some notes, or provide an outline. Our AI understands your intent and structures the narrative.",
                  color: "border-violet-500",
                  bg: "bg-violet-500"
                },
                {
                  icon: <Palette className="h-8 w-8 text-white" />,
                  title: "2. Choose your style",
                  desc: "Select from our library of designer-crafted templates. We automatically map your content to the optimal slide layouts.",
                  color: "border-teal-500",
                  bg: "bg-teal-500"
                },
                {
                  icon: <PresentationIcon className="h-8 w-8 text-white" />,
                  title: "3. Download & Present",
                  desc: "Get a fully editable PPTX file instantly. Make any final tweaks in PowerPoint, or present it straight away.",
                  color: "border-orange-500",
                  bg: "bg-orange-500"
                }
              ].map((step, i) => (
                <div key={i} className={`relative group rounded-2xl border-l-4 ${step.color} border-y border-r border-border bg-white p-8 shadow-lg transition-all hover:shadow-xl`}>
                  <div className={`mb-6 inline-flex h-16 w-16 items-center justify-center rounded-xl ${step.bg} group-hover:scale-110 transition-transform`}>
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
        <section id="templates" className="py-24 bg-gradient-to-br from-indigo-50 to-violet-50/50">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
              <div className="space-y-4 max-w-2xl">
                <h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">Designer-Crafted Templates</h2>
                <p className="text-lg text-muted-foreground">
                  Beautiful, professional designs that automatically adapt to your content.
                </p>
              </div>
              <Link href="/sign-up">
                <Button variant="outline" className="gap-2 border-indigo-200 text-indigo-700 hover:bg-indigo-50">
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
                  <div key={template.id} className="group relative overflow-hidden rounded-xl border border-border bg-white shadow-sm transition-all hover:shadow-md hover:ring-2 hover:ring-indigo-400 hover:ring-offset-2">
                    <div style={{backgroundColor: template.primaryColor || '#4F46E5'}} className="h-1.5 w-full absolute top-0 left-0 z-10"/>
                    <div 
                      className="h-48 w-full p-6 flex flex-col justify-center relative mt-1.5"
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
                    <div className="p-4 border-t border-border flex justify-between items-center bg-white">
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
        <section className="relative bg-primary text-primary-foreground py-24 overflow-hidden">
          <div className="absolute inset-y-0 right-0 w-1/2 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-violet-500/40 to-transparent opacity-40 pointer-events-none" />
          <div className="container relative z-10 px-4 md:px-6">
            <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-4">
                <div className="inline-block bg-teal-400/20 p-3 rounded-2xl">
                  <Clock className="h-14 w-14 text-teal-400" />
                </div>
                <h3 className="text-xl font-bold">Unmatched Speed</h3>
                <p className="text-primary-foreground/80">Generate a 10-slide deck in under 60 seconds. Perfect for last-minute meetings and tight deadlines.</p>
              </div>
              <div className="space-y-4">
                <div className="inline-block bg-orange-400/20 p-3 rounded-2xl">
                  <Sparkles className="h-14 w-14 text-orange-400" />
                </div>
                <h3 className="text-xl font-bold">Smart Narrative</h3>
                <p className="text-primary-foreground/80">Our AI doesn't just format text—it analyzes your input to build a compelling story arc with logical flow.</p>
              </div>
              <div className="space-y-4">
                <div className="inline-block bg-violet-400/20 p-3 rounded-2xl">
                  <ShieldCheck className="h-14 w-14 text-violet-400" />
                </div>
                <h3 className="text-xl font-bold">Native PPTX Export</h3>
                <p className="text-primary-foreground/80">Download real PowerPoint files. No proprietary formats, no lock-in. Edit everything in Microsoft Office or Google Slides.</p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-32">
          <div className="container px-4 md:px-6">
            <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 shadow-2xl">
              <div className="relative p-12 md:p-20 text-center flex flex-col items-center justify-center space-y-8">
                <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight max-w-3xl text-white">
                  Ready to stop stressing over slides?
                </h2>
                <p className="text-xl text-white/80 max-w-2xl">
                  Join thousands of professionals who have reclaimed their time. Create your first presentation today.
                </p>
                <Link href="/sign-up">
                  <Button size="lg" className="h-14 px-10 text-lg bg-white text-indigo-700 hover:bg-white/90 shadow-xl">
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
