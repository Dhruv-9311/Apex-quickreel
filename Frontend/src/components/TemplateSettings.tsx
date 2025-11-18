import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Template, TemplateParam } from "@/lib/templates";

type TemplateSettingsProps = {
  template: Template | null;
  values: Record<string, string | boolean | number>;
  onChange: (values: Record<string, string | boolean | number>) => void;
};

export function TemplateSettings({ template, values, onChange }: TemplateSettingsProps) {
  const [localValues, setLocalValues] = useState<Record<string, string | boolean | number>>(values);

  useEffect(() => {
    if (template) {
      const defaults: Record<string, string | boolean | number> = {};
      template.params.forEach((param) => {
        if (param.defaultValue !== undefined) {
          defaults[param.id] = param.defaultValue;
        }
      });
      setLocalValues((prev) => ({ ...defaults, ...prev }));
    } else {
      setLocalValues({});
    }
  }, [template]);

  useEffect(() => {
    onChange(localValues);
  }, [localValues, onChange]);

  if (!template) {
    return (
      <div className="rounded-xl border border-white/10 bg-white/5 p-6 text-center text-white/60">
        Select a template to configure settings
      </div>
    );
  }

  function updateValue(paramId: string, value: string | boolean | number) {
    setLocalValues((prev) => ({ ...prev, [paramId]: value }));
  }

  function renderParam(param: TemplateParam) {
    switch (param.type) {
      case "string":
        return (
          <div key={param.id} className="space-y-2">
            <Label htmlFor={param.id} className="text-white">
              {param.label}
              {param.required && <span className="text-[#ffeda5] ml-1">*</span>}
            </Label>
            <Input
              id={param.id}
              type="text"
              value={(localValues[param.id] as string) || ""}
              onChange={(e) => updateValue(param.id, e.target.value)}
              placeholder={param.placeholder}
              className="bg-white/5 border-white/10 text-white placeholder:text-white/40"
            />
          </div>
        );

      case "number":
        return (
          <div key={param.id} className="space-y-2">
            <Label htmlFor={param.id} className="text-white">
              {param.label}
              {param.required && <span className="text-[#ffeda5] ml-1">*</span>}
            </Label>
            <Input
              id={param.id}
              type="number"
              value={(localValues[param.id] as number) || param.defaultValue || 0}
              onChange={(e) => updateValue(param.id, Number(e.target.value))}
              min={param.min}
              max={param.max}
              step={param.step}
              className="bg-white/5 border-white/10 text-white"
            />
          </div>
        );

      case "boolean":
        return (
          <div key={param.id} className="flex items-center space-x-2">
            <Checkbox
              id={param.id}
              checked={(localValues[param.id] as boolean) ?? param.defaultValue ?? false}
              onCheckedChange={(checked) => updateValue(param.id, checked as boolean)}
              className="border-white/20 data-[state=checked]:bg-[#ffeda5] data-[state=checked]:border-[#ffeda5]"
            />
            <Label htmlFor={param.id} className="text-white cursor-pointer">
              {param.label}
            </Label>
          </div>
        );

      case "choice":
        return (
          <div key={param.id} className="space-y-2">
            <Label htmlFor={param.id} className="text-white">
              {param.label}
              {param.required && <span className="text-[#ffeda5] ml-1">*</span>}
            </Label>
            <Select
              value={(localValues[param.id] as string) || param.defaultValue || ""}
              onValueChange={(value) => updateValue(param.id, value)}
            >
              <SelectTrigger
                id={param.id}
                className="bg-white/5 border-white/10 text-white"
              >
                <SelectValue placeholder="Select an option">
                  {param.options?.find((opt) => opt.value === (localValues[param.id] as string))?.label || 
                   param.options?.find((opt) => opt.value === param.defaultValue)?.label ||
                   "Select an option"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="bg-[#0b0c0e] border-white/10">
                {param.options?.map((option) => (
                  <SelectItem
                    key={option.value}
                    value={option.value}
                    className="text-white focus:bg-[#ffeda5]/20"
                  >
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        );

      default:
        return null;
    }
  }

  return (
    <div className="space-y-6 rounded-xl border border-white/10 bg-[#ffeda5]/8 p-6 backdrop-blur-sm">
      <h3 className="text-lg font-semibold text-white">Template Settings</h3>
      <div className="space-y-4">
        {template.params.map((param) => renderParam(param))}
      </div>
    </div>
  );
}

