import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center gap-6 p-6 text-center bg-background text-foreground">
      <div className="space-y-2">
        <h1 className="font-poster text-5xl font-extrabold uppercase tracking-wide">Page not found</h1>
        <p className="text-sm text-muted-foreground">That link doesn't go anywhere.</p>
      </div>
      <Link href="/">
        <Button size="lg" className="rounded-full">Back to HeroSplit</Button>
      </Link>
    </div>
  );
}
