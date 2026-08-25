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
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          role: 'admin' | 'manager' | 'staff'
          phone: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          avatar_url?: string | null
          role?: 'admin' | 'manager' | 'staff'
          phone?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          avatar_url?: string | null
          role?: 'admin' | 'manager' | 'staff'
          phone?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      warehouses: {
        Row: {
          id: string
          name: string
          code: string
          address: string | null
          city: string | null
          country: string
          manager_id: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          code: string
          address?: string | null
          city?: string | null
          country?: string
          manager_id?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          code?: string
          address?: string | null
          city?: string | null
          country?: string
          manager_id?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      categories: {
        Row: {
          id: string
          name: string
          slug: string
          description: string | null
          parent_id: string | null
          image_url: string | null
          sort_order: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          description?: string | null
          parent_id?: string | null
          image_url?: string | null
          sort_order?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          description?: string | null
          parent_id?: string | null
          image_url?: string | null
          sort_order?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      suppliers: {
        Row: {
          id: string
          name: string
          code: string | null
          email: string | null
          phone: string | null
          address: string | null
          city: string | null
          country: string
          contact_person: string | null
          notes: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          code?: string | null
          email?: string | null
          phone?: string | null
          address?: string | null
          city?: string | null
          country?: string
          contact_person?: string | null
          notes?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          code?: string | null
          email?: string | null
          phone?: string | null
          address?: string | null
          city?: string | null
          country?: string
          contact_person?: string | null
          notes?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      products: {
        Row: {
          id: string
          sku: string
          name: string
          description: string | null
          short_description: string | null
          category_id: string | null
          supplier_id: string | null
          brand: string | null
          unit: string
          cost_price: number
          selling_price: number
          min_price: number | null
          tax_rate: number
          weight: number | null
          dimensions: Json | null
          images: Json
          barcode: string | null
          tags: string[] | null
          is_active: boolean
          is_service: boolean
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          sku: string
          name: string
          description?: string | null
          short_description?: string | null
          category_id?: string | null
          supplier_id?: string | null
          brand?: string | null
          unit?: string
          cost_price?: number
          selling_price?: number
          min_price?: number | null
          tax_rate?: number
          weight?: number | null
          dimensions?: Json | null
          images?: Json
          barcode?: string | null
          tags?: string[] | null
          is_active?: boolean
          is_service?: boolean
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          sku?: string
          name?: string
          description?: string | null
          short_description?: string | null
          category_id?: string | null
          supplier_id?: string | null
          brand?: string | null
          unit?: string
          cost_price?: number
          selling_price?: number
          min_price?: number | null
          tax_rate?: number
          weight?: number | null
          dimensions?: Json | null
          images?: Json
          barcode?: string | null
          tags?: string[] | null
          is_active?: boolean
          is_service?: boolean
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      product_variants: {
        Row: {
          id: string
          product_id: string
          sku: string
          name: string
          attributes: Json
          cost_price: number | null
          selling_price: number | null
          barcode: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          product_id: string
          sku: string
          name: string
          attributes?: Json
          cost_price?: number | null
          selling_price?: number | null
          barcode?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          product_id?: string
          sku?: string
          name?: string
          attributes?: Json
          cost_price?: number | null
          selling_price?: number | null
          barcode?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      stock: {
        Row: {
          id: string
          warehouse_id: string
          product_id: string
          variant_id: string | null
          quantity: number
          reserved_quantity: number
          min_stock_level: number
          max_stock_level: number | null
          reorder_point: number
          location_in_warehouse: string | null
          updated_at: string
        }
        Insert: {
          id?: string
          warehouse_id: string
          product_id: string
          variant_id?: string | null
          quantity?: number
          reserved_quantity?: number
          min_stock_level?: number
          max_stock_level?: number | null
          reorder_point?: number
          location_in_warehouse?: string | null
          updated_at?: string
        }
        Update: {
          id?: string
          warehouse_id?: string
          product_id?: string
          variant_id?: string | null
          quantity?: number
          reserved_quantity?: number
          min_stock_level?: number
          max_stock_level?: number | null
          reorder_point?: number
          location_in_warehouse?: string | null
          updated_at?: string
        }
      }
      stock_movements: {
        Row: {
          id: string
          warehouse_id: string
          product_id: string
          variant_id: string | null
          movement_type: 'purchase' | 'sale' | 'transfer_in' | 'transfer_out' | 'adjustment' | 'return' | 'reservation' | 'reservation_release'
          quantity: number
          quantity_before: number
          quantity_after: number
          reference_type: string | null
          reference_id: string | null
          notes: string | null
          performed_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          warehouse_id: string
          product_id: string
          variant_id?: string | null
          movement_type: 'purchase' | 'sale' | 'transfer_in' | 'transfer_out' | 'adjustment' | 'return' | 'reservation' | 'reservation_release'
          quantity: number
          quantity_before: number
          quantity_after: number
          reference_type?: string | null
          reference_id?: string | null
          notes?: string | null
          performed_by?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          warehouse_id?: string
          product_id?: string
          variant_id?: string | null
          movement_type?: 'purchase' | 'sale' | 'transfer_in' | 'transfer_out' | 'adjustment' | 'return' | 'reservation' | 'reservation_release'
          quantity?: number
          quantity_before?: number
          quantity_after?: number
          reference_type?: string | null
          reference_id?: string | null
          notes?: string | null
          performed_by?: string | null
          created_at?: string
        }
      }
      warehouse_transfers: {
        Row: {
          id: string
          from_warehouse_id: string
          to_warehouse_id: string
          product_id: string
          variant_id: string | null
          quantity: number
          status: 'pending' | 'in_transit' | 'completed' | 'cancelled'
          notes: string | null
          initiated_by: string | null
          completed_by: string | null
          initiated_at: string
          completed_at: string | null
        }
        Insert: {
          id?: string
          from_warehouse_id: string
          to_warehouse_id: string
          product_id: string
          variant_id?: string | null
          quantity: number
          status?: 'pending' | 'in_transit' | 'completed' | 'cancelled'
          notes?: string | null
          initiated_by?: string | null
          completed_by?: string | null
          initiated_at?: string
          completed_at?: string | null
        }
        Update: {
          id?: string
          from_warehouse_id?: string
          to_warehouse_id?: string
          product_id?: string
          variant_id?: string | null
          quantity?: number
          status?: 'pending' | 'in_transit' | 'completed' | 'cancelled'
          notes?: string | null
          initiated_by?: string | null
          completed_by?: string | null
          initiated_at?: string
          completed_at?: string | null
        }
      }
      customers: {
        Row: {
          id: string
          name: string
          email: string | null
          phone: string | null
          address: string | null
          city: string | null
          country: string
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          email?: string | null
          phone?: string | null
          address?: string | null
          city?: string | null
          country?: string
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          email?: string | null
          phone?: string | null
          address?: string | null
          city?: string | null
          country?: string
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      orders: {
        Row: {
          id: string
          order_number: string
          customer_id: string | null
          warehouse_id: string
          status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded'
          subtotal: number
          discount_amount: number
          tax_amount: number
          total_amount: number
          notes: string | null
          shipping_address: Json | null
          metadata: Json
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          order_number?: string
          customer_id?: string | null
          warehouse_id: string
          status?: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded'
          subtotal?: number
          discount_amount?: number
          tax_amount?: number
          total_amount?: number
          notes?: string | null
          shipping_address?: Json | null
          metadata?: Json
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          order_number?: string
          customer_id?: string | null
          warehouse_id?: string
          status?: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded'
          subtotal?: number
          discount_amount?: number
          tax_amount?: number
          total_amount?: number
          notes?: string | null
          shipping_address?: Json | null
          metadata?: Json
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      order_items: {
        Row: {
          id: string
          order_id: string
          product_id: string
          variant_id: string | null
          quantity: number
          unit_price: number
          discount_percent: number
          total_price: number
          created_at: string
        }
        Insert: {
          id?: string
          order_id: string
          product_id: string
          variant_id?: string | null
          quantity: number
          unit_price: number
          discount_percent?: number
          total_price: number
          created_at?: string
        }
        Update: {
          id?: string
          order_id?: string
          product_id?: string
          variant_id?: string | null
          quantity?: number
          unit_price?: number
          discount_percent?: number
          total_price?: number
          created_at?: string
        }
      }
      audit_logs: {
        Row: {
          id: string
          user_id: string | null
          action: 'create' | 'update' | 'delete' | 'transfer' | 'export' | 'role_change' | 'login' | 'logout'
          table_name: string | null
          record_id: string | null
          old_values: Json | null
          new_values: Json | null
          ip_address: string | null
          user_agent: string | null
          metadata: Json
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          action: 'create' | 'update' | 'delete' | 'transfer' | 'export' | 'role_change' | 'login' | 'logout'
          table_name?: string | null
          record_id?: string | null
          old_values?: Json | null
          new_values?: Json | null
          ip_address?: string | null
          user_agent?: string | null
          metadata?: Json
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          action?: 'create' | 'update' | 'delete' | 'transfer' | 'export' | 'role_change' | 'login' | 'logout'
          table_name?: string | null
          record_id?: string | null
          old_values?: Json | null
          new_values?: Json | null
          ip_address?: string | null
          user_agent?: string | null
          metadata?: Json
          created_at?: string
        }
      }
      rate_limits: {
        Row: {
          id: string
          identifier: string
          endpoint: string
          request_count: number
          window_start: string
        }
        Insert: {
          id?: string
          identifier: string
          endpoint: string
          request_count?: number
          window_start?: string
        }
        Update: {
          id?: string
          identifier?: string
          endpoint?: string
          request_count?: number
          window_start?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      reserve_stock: {
        Args: {
          p_warehouse_id: string
          p_product_id: string
          p_variant_id: string | null
          p_quantity: number
        }
        Returns: boolean
      }
      release_stock_reservation: {
        Args: {
          p_warehouse_id: string
          p_product_id: string
          p_variant_id: string | null
          p_quantity: number
        }
        Returns: void
      }
      commit_stock: {
        Args: {
          p_warehouse_id: string
          p_product_id: string
          p_variant_id: string | null
          p_quantity: number
        }
        Returns: boolean
      }
      execute_warehouse_transfer: {
        Args: {
          p_transfer_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      user_role: 'admin' | 'manager' | 'staff'
      order_status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded'
      stock_movement_type: 'purchase' | 'sale' | 'transfer_in' | 'transfer_out' | 'adjustment' | 'return' | 'reservation' | 'reservation_release'
      transfer_status: 'pending' | 'in_transit' | 'completed' | 'cancelled'
      audit_action: 'create' | 'update' | 'delete' | 'transfer' | 'export' | 'role_change' | 'login' | 'logout'
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
