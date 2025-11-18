import { TemplateCard } from "./TemplateCard";
import type { Template } from "@/lib/templates";

type TemplatePickerProps = {
  templates: Template[];
  selectedTemplateId: string | null;
  onSelect: (templateId: string) => void;
};

export function TemplatePicker({ templates, selectedTemplateId, onSelect }: TemplatePickerProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-white">Choose a Template</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {templates.map((template) => (
          <TemplateCard
            key={template.id}
            template={template}
            onUse={() => onSelect(template.id)}
            isSelected={selectedTemplateId === template.id}
          />
        ))}
      </div>
    </div>
  );
}

