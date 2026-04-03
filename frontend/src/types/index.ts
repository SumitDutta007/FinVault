// src/types/index.ts

export type Role   = 'viewer' | 'analyst' | 'admin';
export type Status = 'active' | 'inactive';
export type RecordType = 'income' | 'expense';
export type Category =
  | 'salary' | 'investment' | 'freelance'
  | 'food'   | 'rent'       | 'utilities'
  | 'transport' | 'healthcare' | 'education'
  | 'entertainment' | 'other';

export interface User {
  id:         string;
  name:       string;
  email:      string;
  role:       Role;
  status:     Status;
  created_at: string;
  updated_at?: string;
}

export interface FinancialRecord {
  id:         string;
  amount:     string;
  type:       RecordType;
  category:   Category;
  date:       string;
  notes?:     string;
  created_by: { id: string; name: string };
  created_at: string;
  updated_at: string;
}

export interface PaginationMeta {
  page:       number;
  limit:      number;
  total:      number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data:    T;
  meta?:   PaginationMeta;
}

export interface ApiError {
  success: false;
  message: string;
  errors?: Record<string, string[]>;
}

export interface Summary {
  totalIncome:   string;
  totalExpenses: string;
  netBalance:    string;
  recordCount:   number;
  period:        { from: string | null; to: string | null };
}

export interface TrendPoint {
  period:   string;
  income:   string;
  expenses: string;
  net:      string;
}

export interface CategoryBreakdown {
  category:   Category;
  total:      string;
  count:      number;
  percentage: string;
}