export type FieldType = 'text' | 'number' | 'date' | 'select' | 'boolean' | 'textarea' | 'email' | 'tel' | 'location';

export interface FieldDefinition {
  key: string;
  label: string;
  type: FieldType;
  options?: string[]; // For 'select' type
  required?: boolean;
  validation?: {
    min?: number;
    max?: number;
  };
}

export interface SheetConfig {
  id: string;
  name: string;
  icon: string; // Icon name for dynamic rendering
  description: string;
  fields: FieldDefinition[];
}

export interface RowData {
  id: string; // Unique ID for every record
  [key: string]: any;
  updatedAt: string;
}

export interface AppState {
  [sheetId: string]: RowData[];
}

export type ViewMode = 'list' | 'create' | 'edit' | 'detail';