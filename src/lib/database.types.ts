export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      clients: {
        Row: {
          id: string
          user_id: string
          name: string
          phone: string
          category: string
          amount: number
          notes: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          phone?: string
          category?: string
          amount?: number
          notes?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          phone?: string
          category?: string
          amount?: number
          notes?: string
          created_at?: string
          updated_at?: string
        }
      }
      finance: {
        Row: {
          id: string
          user_id: string
          date: string
          category: 'IN' | 'OUT'
          description: string
          amount: number
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          date?: string
          category: 'IN' | 'OUT'
          description: string
          amount: number
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          date?: string
          category?: 'IN' | 'OUT'
          description?: string
          amount?: number
          created_at?: string
        }
      }
    }
  }
}
