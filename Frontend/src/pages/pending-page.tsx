import { Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PendingPage({ title }: { title: string }) {
  return (
    <div className="store-container py-12 md:py-16">
      <span className="eyebrow"><Sparkles className="size-3.5" />GlowNest</span>
      <h1 className="store-heading mt-3">{title}</h1>
      <div className="mt-8 border-y border-border py-10">
        <p className="max-w-xl text-sm leading-7 text-muted-foreground">This part of the GlowNest experience is not finished yet. You can keep exploring the collection while it is being prepared.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button asChild><Link to="/shop">Browse the collection <ArrowRight /></Link></Button>
          <Button asChild variant="outline"><Link to="/">Return home</Link></Button>
        </div>
      </div>
    </div>
  );
}