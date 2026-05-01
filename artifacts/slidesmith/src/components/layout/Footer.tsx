import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="border-t bg-background">
      <div className="h-0.5 bg-gradient-to-r from-indigo-500 via-violet-500 to-orange-500" />
      <div className="container flex flex-col items-center justify-between gap-4 py-10 md:h-24 md:flex-row md:py-0">
        <div className="flex flex-col items-center gap-4 md:flex-row md:gap-2 md:px-0">
          <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="slidesmith.ai" className="h-6 w-6 grayscale opacity-50" />
          <p className="text-center text-sm leading-loose text-muted-foreground md:text-left">
            Built by slidesmith.ai. The fastest way to build beautiful presentations.
          </p>
        </div>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <Link href="/terms" className="hover:underline">Terms</Link>
          <Link href="/privacy" className="hover:underline">Privacy</Link>
        </div>
      </div>
    </footer>
  );
}
