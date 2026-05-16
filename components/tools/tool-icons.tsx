import {
  Archive,
  BarChart3,
  BriefcaseBusiness,
  Code2,
  FileArchive,
  FileText,
  Globe2,
  Image,
  LucideIcon,
  Sparkles,
  Timer
} from "lucide-react";
import type { CategoryId, ToolKind } from "@/lib/types";

export function iconForCategory(category: CategoryId): LucideIcon {
  return (
    {
      pdf: FileText,
      documents: Archive,
      spreadsheets: BarChart3,
      images: Image,
      productivity: Timer,
      files: FileArchive,
      developer: Code2,
      business: BriefcaseBusiness,
      internet: Globe2,
      extra: Sparkles
    } satisfies Record<CategoryId, LucideIcon>
  )[category];
}

export function iconForKind(kind: ToolKind): LucideIcon {
  return (
    {
      pdf: FileText,
      text: Archive,
      calculator: BarChart3,
      image: Image,
      productivity: Timer,
      file: FileArchive,
      developer: Code2,
      business: BriefcaseBusiness,
      utility: Globe2,
      extra: Sparkles
    } satisfies Record<ToolKind, LucideIcon>
  )[kind];
}
