import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Template } from "@/lib/templates";

type TemplateCardProps = {
  template: Template;
  onUse: () => void;
  isSelected?: boolean;
};

export function TemplateCard({ template, onUse, isSelected }: TemplateCardProps) {
  return (
    <Card
      className={cn(
        "border-white/10 bg-[#ffeda5]/8 backdrop-blur-sm transition-all hover:border-[#ffeda5]/30 hover:bg-[#ffeda5]/12",
        isSelected && "ring-2 ring-[#ffeda5]/50 border-[#ffeda5]/30 bg-[#ffeda5]/14"
      )}
    >
      <CardHeader>
        <div className="aspect-video rounded-lg overflow-hidden bg-gradient-to-br from-[#241900]/40 via-[#3d2e00]/30 to-[#6a4d07]/20 mb-3">
          <img
            src={template.preview}
            alt={template.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              // Fallback if image doesn't exist
              const target = e.target as HTMLImageElement;
              target.style.display = "none";
              const parent = target.parentElement;
              if (parent) {
                parent.innerHTML = `<div class="w-full h-full flex items-center justify-center text-white/60 text-sm">${template.name}</div>`;
              }
            }}
          />
        </div>
        <CardTitle className="text-white">{template.name}</CardTitle>
        <CardDescription className="text-white/70">{template.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-xs text-white/50">
          {template.acceptsImage ? "Images & Videos" : "Videos only"}
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={onUse} className="w-full bg-[#ffeda5] text-slate-900 hover:bg-[#ffe17f]">
          Use Template
        </Button>
      </CardFooter>
    </Card>
  );
}

