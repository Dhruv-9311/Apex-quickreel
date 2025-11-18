export type TemplateParam = {
  id: string;
  label: string;
  type: "string" | "boolean" | "choice" | "number";
  defaultValue?: string | boolean | number;
  required?: boolean;
  // For "choice" type
  options?: { value: string; label: string }[];
  // For "number" type
  min?: number;
  max?: number;
  step?: number;
  // For "string" type
  placeholder?: string;
};

export type Template = {
  id: string;
  name: string;
  preview: string; // URL to preview image
  description: string;
  params: TemplateParam[];
  acceptsImage: boolean;
};

export const TEMPLATES: Template[] = [
  {
    id: "intro",
    name: "Intro Reel",
    preview: "/assets/samples/intro-preview.jpg",
    description: "Dynamic intro with animated text overlay and transitions",
    acceptsImage: false,
    params: [
      {
        id: "title",
        label: "Title Text",
        type: "string",
        defaultValue: "Welcome",
        required: true,
        placeholder: "Enter title text",
      },
      {
        id: "subtitle",
        label: "Subtitle",
        type: "string",
        defaultValue: "",
        placeholder: "Optional subtitle",
      },
      {
        id: "duration",
        label: "Duration (seconds)",
        type: "number",
        defaultValue: 5,
        min: 3,
        max: 15,
        step: 1,
      },
      {
        id: "showLogo",
        label: "Show Logo",
        type: "boolean",
        defaultValue: false,
      },
    ],
  },
  {
    id: "captioned",
    name: "Captioned Reel",
    preview: "/assets/samples/captioned-preview.jpg",
    description: "Add captions and text overlays to your video",
    acceptsImage: true,
    params: [
      {
        id: "caption",
        label: "Caption Text",
        type: "string",
        defaultValue: "Your caption here",
        required: true,
        placeholder: "Enter caption",
      },
      {
        id: "position",
        label: "Text Position",
        type: "choice",
        defaultValue: "bottom",
        options: [
          { value: "top", label: "Top" },
          { value: "center", label: "Center" },
          { value: "bottom", label: "Bottom" },
        ],
      },
      {
        id: "fontSize",
        label: "Font Size",
        type: "choice",
        defaultValue: "medium",
        options: [
          { value: "small", label: "Small" },
          { value: "medium", label: "Medium" },
          { value: "large", label: "Large" },
        ],
      },
      {
        id: "showBackground",
        label: "Show Text Background",
        type: "boolean",
        defaultValue: true,
      },
    ],
  },
  {
    id: "promo",
    name: "Promo Reel",
    preview: "/assets/samples/promo-preview.jpg",
    description: "High-energy promo with effects and branding",
    acceptsImage: false,
    params: [
      {
        id: "brandName",
        label: "Brand Name",
        type: "string",
        defaultValue: "",
        required: true,
        placeholder: "Your brand",
      },
      {
        id: "ctaText",
        label: "Call to Action",
        type: "string",
        defaultValue: "Learn More",
        placeholder: "CTA text",
      },
      {
        id: "style",
        label: "Style",
        type: "choice",
        defaultValue: "vibrant",
        options: [
          { value: "vibrant", label: "Vibrant" },
          { value: "minimal", label: "Minimal" },
          { value: "cinematic", label: "Cinematic" },
        ],
      },
      {
        id: "speed",
        label: "Playback Speed",
        type: "choice",
        defaultValue: "normal",
        options: [
          { value: "slow", label: "Slow (0.75x)" },
          { value: "normal", label: "Normal (1x)" },
          { value: "fast", label: "Fast (1.25x)" },
        ],
      },
    ],
  },
];

