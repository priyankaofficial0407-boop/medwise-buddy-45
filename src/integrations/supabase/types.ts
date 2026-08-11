export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15";
  };
  public: {
    Tables: {
      chat_conversations: {
        Row: {
          created_at: string;
          id: string;
          title: string | null;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          title?: string | null;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          title?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
      chat_messages: {
        Row: {
          content: string;
          conversation_id: string;
          created_at: string;
          id: string;
          role: string;
        };
        Insert: {
          content: string;
          conversation_id: string;
          created_at?: string;
          id?: string;
          role: string;
        };
        Update: {
          content?: string;
          conversation_id?: string;
          created_at?: string;
          id?: string;
          role?: string;
        };
        Relationships: [
          {
            foreignKeyName: "chat_messages_conversation_id_fkey";
            columns: ["conversation_id"];
            isOneToOne: false;
            referencedRelation: "chat_conversations";
            referencedColumns: ["id"];
          },
        ];
      };
      medicine_prices: {
        Row: {
          delivery_time: string | null;
          external_url: string | null;
          id: string;
          medicine_id: string;
          pharmacy_id: string;
          price: number;
          recorded_at: string;
          stock_status: string;
        };
        Insert: {
          delivery_time?: string | null;
          external_url?: string | null;
          id?: string;
          medicine_id: string;
          pharmacy_id: string;
          price: number;
          recorded_at?: string;
          stock_status?: string;
        };
        Update: {
          delivery_time?: string | null;
          external_url?: string | null;
          id?: string;
          medicine_id?: string;
          pharmacy_id?: string;
          price?: number;
          recorded_at?: string;
          stock_status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "medicine_prices_medicine_id_fkey";
            columns: ["medicine_id"];
            isOneToOne: false;
            referencedRelation: "medicines";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "medicine_prices_pharmacy_id_fkey";
            columns: ["pharmacy_id"];
            isOneToOne: false;
            referencedRelation: "pharmacies";
            referencedColumns: ["id"];
          },
        ];
      };
      medicine_reminders: {
        Row: {
          created_at: string;
          dose: string | null;
          frequency: string | null;
          id: string;
          is_taken_today: boolean;
          medicine_id: string | null;
          repeat_days: string[];
          time_of_day: string | null;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          dose?: string | null;
          frequency?: string | null;
          id?: string;
          is_taken_today?: boolean;
          medicine_id?: string | null;
          repeat_days?: string[];
          time_of_day?: string | null;
          user_id: string;
        };
        Update: {
          created_at?: string;
          dose?: string | null;
          frequency?: string | null;
          id?: string;
          is_taken_today?: boolean;
          medicine_id?: string | null;
          repeat_days?: string[];
          time_of_day?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "medicine_reminders_medicine_id_fkey";
            columns: ["medicine_id"];
            isOneToOne: false;
            referencedRelation: "medicines";
            referencedColumns: ["id"];
          },
        ];
      };
      medicines: {
        Row: {
          composition: string | null;
          created_at: string;
          dosage_info: string | null;
          form: string | null;
          id: string;
          is_generic: boolean;
          manufacturer: string | null;
          name: string;
          salt_composition_id: string | null;
          side_effects: string | null;
          uses: string | null;
        };
        Insert: {
          composition?: string | null;
          created_at?: string;
          dosage_info?: string | null;
          form?: string | null;
          id?: string;
          is_generic?: boolean;
          manufacturer?: string | null;
          name: string;
          salt_composition_id?: string | null;
          side_effects?: string | null;
          uses?: string | null;
        };
        Update: {
          composition?: string | null;
          created_at?: string;
          dosage_info?: string | null;
          form?: string | null;
          id?: string;
          is_generic?: boolean;
          manufacturer?: string | null;
          name?: string;
          salt_composition_id?: string | null;
          side_effects?: string | null;
          uses?: string | null;
        };
        Relationships: [];
      };
      notifications: {
        Row: {
          created_at: string;
          id: string;
          is_read: boolean;
          message: string;
          type: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          is_read?: boolean;
          message: string;
          type: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          is_read?: boolean;
          message?: string;
          type?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      pharmacies: {
        Row: {
          address: string | null;
          created_at: string;
          id: string;
          latitude: number | null;
          logo_url: string | null;
          longitude: number | null;
          name: string;
          opening_hours: string | null;
          rating: number | null;
        };
        Insert: {
          address?: string | null;
          created_at?: string;
          id?: string;
          latitude?: number | null;
          logo_url?: string | null;
          longitude?: number | null;
          name: string;
          opening_hours?: string | null;
          rating?: number | null;
        };
        Update: {
          address?: string | null;
          created_at?: string;
          id?: string;
          latitude?: number | null;
          logo_url?: string | null;
          longitude?: number | null;
          name?: string;
          opening_hours?: string | null;
          rating?: number | null;
        };
        Relationships: [];
      };
      prescriptions: {
        Row: {
          confidence_score: number | null;
          created_at: string;
          extracted_medicines: Json;
          id: string;
          image_url: string | null;
          user_id: string;
        };
        Insert: {
          confidence_score?: number | null;
          created_at?: string;
          extracted_medicines?: Json;
          id?: string;
          image_url?: string | null;
          user_id: string;
        };
        Update: {
          confidence_score?: number | null;
          created_at?: string;
          extracted_medicines?: Json;
          id?: string;
          image_url?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
      price_alerts: {
        Row: {
          created_at: string;
          id: string;
          is_active: boolean;
          medicine_id: string;
          target_price: number;
          triggered_at: string | null;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          is_active?: boolean;
          medicine_id: string;
          target_price: number;
          triggered_at?: string | null;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          is_active?: boolean;
          medicine_id?: string;
          target_price?: number;
          triggered_at?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "price_alerts_medicine_id_fkey";
            columns: ["medicine_id"];
            isOneToOne: false;
            referencedRelation: "medicines";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          allergies: string[];
          avatar_url: string | null;
          chronic_conditions: string[];
          created_at: string;
          emergency_contact: string | null;
          full_name: string | null;
          id: string;
          membership_tier: string;
          phone: string | null;
          preferred_language: string;
        };
        Insert: {
          allergies?: string[];
          avatar_url?: string | null;
          chronic_conditions?: string[];
          created_at?: string;
          emergency_contact?: string | null;
          full_name?: string | null;
          id: string;
          membership_tier?: string;
          phone?: string | null;
          preferred_language?: string;
        };
        Update: {
          allergies?: string[];
          avatar_url?: string | null;
          chronic_conditions?: string[];
          created_at?: string;
          emergency_contact?: string | null;
          full_name?: string | null;
          id?: string;
          membership_tier?: string;
          phone?: string | null;
          preferred_language?: string;
        };
        Relationships: [];
      };
      rate_limits: {
        Row: {
          bucket: string;
          id: string;
          request_count: number;
          user_id: string;
          window_start: string;
        };
        Insert: {
          bucket?: string;
          id?: string;
          request_count?: number;
          user_id: string;
          window_start?: string;
        };
        Update: {
          bucket?: string;
          id?: string;
          request_count?: number;
          user_id?: string;
          window_start?: string;
        };
        Relationships: [];
      };
      search_history: {
        Row: {
          id: string;
          medicine_id: string | null;
          searched_at: string;
          user_id: string;
        };
        Insert: {
          id?: string;
          medicine_id?: string | null;
          searched_at?: string;
          user_id: string;
        };
        Update: {
          id?: string;
          medicine_id?: string | null;
          searched_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "search_history_medicine_id_fkey";
            columns: ["medicine_id"];
            isOneToOne: false;
            referencedRelation: "medicines";
            referencedColumns: ["id"];
          },
        ];
      };
      tracked_medicines: {
        Row: {
          created_at: string;
          id: string;
          medicine_id: string;
          target_price: number | null;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          medicine_id: string;
          target_price?: number | null;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          medicine_id?: string;
          target_price?: number | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tracked_medicines_medicine_id_fkey";
            columns: ["medicine_id"];
            isOneToOne: false;
            referencedRelation: "medicines";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      consume_rate_limit: {
        Args: { _bucket: string; _limit: number; _window: string };
        Returns: {
          allowed: boolean;
          remaining: number;
          reset_at: string;
        }[];
      };
      nearby_pharmacies: {
        Args: { user_lat: number; user_lng: number };
        Returns: {
          address: string;
          distance_km: number;
          id: string;
          latitude: number;
          logo_url: string;
          longitude: number;
          name: string;
          opening_hours: string;
          rating: number;
        }[];
      };
      reset_reminders_daily: { Args: never; Returns: undefined };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
