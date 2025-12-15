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
            projects: {
                Row: {
                    id: string
                    user_id: string
                    name: string
                    address: string | null
                    cover_image_url: string | null
                    status: 'draft' | 'sent_to_lab' | 'completed'
                    created_at: string
                }
                Insert: {
                    id?: string
                    user_id?: string
                    name: string
                    address?: string | null
                    cover_image_url?: string | null
                    status?: 'draft' | 'sent_to_lab' | 'completed'
                    created_at?: string
                }
                Update: {
                    id?: string
                    user_id?: string
                    name?: string
                    address?: string | null
                    cover_image_url?: string | null
                    status?: 'draft' | 'sent_to_lab' | 'completed'
                    created_at?: string
                }
            }
            // ... locations and items ...
            samples: {
                Row: {
                    id: string
                    item_id: string
                    sample_id: string
                    result: string | null
                    lab_name: string | null
                    turnaround_time: string | null
                    created_at: string
                }
                Insert: {
                    id?: string
                    item_id: string
                    sample_id: string
                    result?: string | null
                    lab_name?: string | null
                    turnaround_time?: string | null
                    created_at?: string
                }
                Update: {
                    id?: string
                    item_id?: string
                    sample_id?: string
                    result?: string | null
                    lab_name?: string | null
                    turnaround_time?: string | null
                    created_at?: string
                }
            }
            profiles: {
                Row: {
                    id: string
                    full_name: string | null
                    company_name: string | null
                    license_number: string | null
                    signature_url: string | null
                    logo_url: string | null
                    updated_at: string | null
                }
                Insert: {
                    id: string
                    full_name?: string | null
                    company_name?: string | null
                    license_number?: string | null
                    signature_url?: string | null
                    logo_url?: string | null
                    updated_at?: string | null
                }
                Update: {
                    id?: string
                    full_name?: string | null
                    company_name?: string | null
                    license_number?: string | null
                    signature_url?: string | null
                    logo_url?: string | null
                    updated_at?: string | null
                }
            }
        }
    }
}
