export type CategoryId =
  | "pdf"
  | "documents"
  | "spreadsheets"
  | "images"
  | "productivity"
  | "files"
  | "developer"
  | "business"
  | "internet"
  | "extra";

export type ToolKind =
  | "pdf"
  | "text"
  | "calculator"
  | "image"
  | "productivity"
  | "file"
  | "developer"
  | "business"
  | "utility"
  | "extra";

export type ToolStatus = "working";

export type ToolDefinition = {
  slug: string;
  name: string;
  category: CategoryId;
  description: string;
  kind: ToolKind;
  mode: string;
  tags: string[];
  status: ToolStatus;
  featured?: boolean;
  premium?: boolean;
};

export type ToolCategory = {
  id: CategoryId;
  name: string;
  description: string;
};

export type StoredRecord = {
  id: string;
  title: string;
  value?: string;
  amount?: number;
  status?: string;
  date?: string;
  notes?: string;
};
