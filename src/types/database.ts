export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type RoleName = "Admin" | "Owner" | "Customer";
export type AccountStatus = "Active" | "Suspended";
export type ListingStatus = "Pending" | "Active" | "Inactive" | "Rejected";
export type TransmissionType = "Automatic" | "Manual";
export type BookingStatus =
  | "Pending"
  | "Confirmed"
  | "Active"
  | "Completed"
  | "Cancelled";
export type PaymentStatus = "Pending" | "Paid" | "Failed" | "Refunded";
export type PaymentMethod = "Transfer" | "QRIS" | "Cash";
export type DeliveryOption = "Pickup" | "Delivery";
export type DeliveryStatus = "Pending" | "On Delivery" | "Delivered";
export type EarningStatus = "Pending" | "Available" | "Paid";
export type PayoutStatus = "Pending" | "Processed" | "Failed";
export type OwnerRentalStatus =
  | "Tersedia"
  | "Dipesan"
  | "Sedang Disewa"
  | "Diblokir"
  | "Tidak Aktif";

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          user_id: string;
          full_name: string;
          email: string;
          phone_number: string | null;
          account_status: AccountStatus;
          created_at: string;
        };
        Insert: {
          user_id: string;
          full_name: string;
          email: string;
          phone_number?: string | null;
          account_status?: AccountStatus;
          created_at?: string;
        };
        Update: {
          full_name?: string;
          email?: string;
          phone_number?: string | null;
          account_status?: AccountStatus;
        };
        Relationships: [];
      };
      roles: {
        Row: {
          role_id: number;
          role_name: RoleName;
        };
        Insert: {
          role_name: RoleName;
        };
        Update: {
          role_name?: RoleName;
        };
        Relationships: [];
      };
      user_roles: {
        Row: {
          user_id: string;
          role_id: number;
        };
        Insert: {
          user_id: string;
          role_id: number;
        };
        Update: {
          user_id?: string;
          role_id?: number;
        };
        Relationships: [];
      };
      user_addresses: {
        Row: {
          address_id: number;
          user_id: string;
          label: string;
          address_detail: string;
          latitude: number;
          longitude: number;
          is_default: boolean;
        };
        Insert: {
          user_id: string;
          label: string;
          address_detail: string;
          latitude: number;
          longitude: number;
          is_default?: boolean;
        };
        Update: {
          label?: string;
          address_detail?: string;
          latitude?: number;
          longitude?: number;
          is_default?: boolean;
        };
        Relationships: [];
      };
      motorcycles: {
        Row: {
          motorcycle_id: number;
          owner_id: string;
          brand: string;
          model: string;
          plate_number: string;
          production_year: number;
          engine_capacity: number;
          transmission: TransmissionType;
          daily_price: number;
          description: string | null;
          listing_status: ListingStatus;
          created_at: string;
        };
        Insert: {
          owner_id: string;
          brand: string;
          model: string;
          plate_number: string;
          production_year: number;
          engine_capacity: number;
          transmission: TransmissionType;
          daily_price: number;
          description?: string | null;
          listing_status?: ListingStatus;
        };
        Update: {
          brand?: string;
          model?: string;
          plate_number?: string;
          production_year?: number;
          engine_capacity?: number;
          transmission?: TransmissionType;
          daily_price?: number;
          description?: string | null;
          listing_status?: ListingStatus;
        };
        Relationships: [];
      };
      motorcycle_photos: {
        Row: {
          photo_id: number;
          motorcycle_id: number;
          photo_url: string;
          is_primary: boolean;
          uploaded_at: string;
        };
        Insert: {
          motorcycle_id: number;
          photo_url: string;
          is_primary?: boolean;
        };
        Update: {
          photo_url?: string;
          is_primary?: boolean;
        };
        Relationships: [];
      };
      motorcycle_availability: {
        Row: {
          availability_id: number;
          motorcycle_id: number;
          start_date: string;
          end_date: string;
          reason: string | null;
          created_at: string;
        };
        Insert: {
          motorcycle_id: number;
          start_date: string;
          end_date: string;
          reason?: string | null;
        };
        Update: {
          start_date?: string;
          end_date?: string;
          reason?: string | null;
        };
        Relationships: [];
      };
      bookings: {
        Row: {
          booking_id: number;
          customer_id: string;
          motorcycle_id: number;
          start_date: string;
          end_date: string;
          rental_days: number;
          daily_price: number;
          rental_subtotal: number;
          delivery_option: DeliveryOption;
          booking_status: BookingStatus;
          total_amount: number;
          created_at: string;
        };
        Insert: {
          customer_id: string;
          motorcycle_id: number;
          start_date: string;
          end_date: string;
          rental_days: number;
          daily_price: number;
          rental_subtotal: number;
          delivery_option?: DeliveryOption;
          booking_status?: BookingStatus;
          total_amount: number;
        };
        Update: {
          booking_status?: BookingStatus;
        };
        Relationships: [];
      };
      booking_status_history: {
        Row: {
          history_id: number;
          booking_id: number;
          changed_by: string | null;
          old_status: string | null;
          new_status: string;
          notes: string | null;
          changed_at: string;
        };
        Insert: {
          booking_id: number;
          changed_by?: string | null;
          old_status?: string | null;
          new_status: string;
          notes?: string | null;
        };
        Update: {
          notes?: string | null;
        };
        Relationships: [];
      };
      payments: {
        Row: {
          payment_id: number;
          booking_id: number;
          payment_method: PaymentMethod;
          amount: number;
          payment_status: PaymentStatus;
          transaction_reference: string | null;
          paid_at: string | null;
        };
        Insert: {
          booking_id: number;
          payment_method: PaymentMethod;
          amount: number;
          payment_status?: PaymentStatus;
          transaction_reference?: string | null;
          paid_at?: string | null;
        };
        Update: {
          payment_status?: PaymentStatus;
          transaction_reference?: string | null;
          paid_at?: string | null;
        };
        Relationships: [];
      };
      office_locations: {
        Row: {
          office_id: number;
          office_name: string;
          address: string;
          latitude: number;
          longitude: number;
          is_active: boolean;
        };
        Insert: {
          office_name: string;
          address: string;
          latitude: number;
          longitude: number;
          is_active?: boolean;
        };
        Update: {
          office_name?: string;
          address?: string;
          latitude?: number;
          longitude?: number;
          is_active?: boolean;
        };
        Relationships: [];
      };
      delivery_details: {
        Row: {
          delivery_id: number;
          booking_id: number;
          office_id: number;
          address_id: number;
          distance_km: number;
          price_per_km: number;
          delivery_fee: number;
          delivery_status: DeliveryStatus;
          delivered_at: string | null;
        };
        Insert: {
          booking_id: number;
          office_id: number;
          address_id: number;
          distance_km: number;
          price_per_km: number;
          delivery_fee: number;
          delivery_status?: DeliveryStatus;
          delivered_at?: string | null;
        };
        Update: {
          delivery_status?: DeliveryStatus;
          delivered_at?: string | null;
        };
        Relationships: [];
      };
      owner_earnings: {
        Row: {
          earning_id: number;
          booking_id: number;
          owner_id: string;
          rental_income: number;
          platform_fee: number;
          owner_income: number;
          earning_status: EarningStatus;
          created_at: string;
        };
        Insert: {
          booking_id: number;
          owner_id: string;
          rental_income: number;
          platform_fee: number;
          owner_income: number;
          earning_status?: EarningStatus;
        };
        Update: {
          earning_status?: EarningStatus;
        };
        Relationships: [];
      };
      owner_payouts: {
        Row: {
          payout_id: number;
          earning_id: number;
          payout_method: string;
          account_number: string;
          account_name: string;
          payout_amount: number;
          payout_status: PayoutStatus;
          paid_at: string | null;
        };
        Insert: {
          earning_id: number;
          payout_method?: string;
          account_number: string;
          account_name: string;
          payout_amount: number;
          payout_status?: PayoutStatus;
          paid_at?: string | null;
        };
        Update: {
          payout_status?: PayoutStatus;
          paid_at?: string | null;
        };
        Relationships: [];
      };
      reviews: {
        Row: {
          review_id: number;
          booking_id: number;
          customer_id: string;
          rating: number;
          comment: string | null;
          created_at: string;
        };
        Insert: {
          booking_id: number;
          customer_id: string;
          rating: number;
          comment?: string | null;
        };
        Update: {
          rating?: number;
          comment?: string | null;
        };
        Relationships: [];
      };
    };
    Views: {
      v_motorcycle_catalog: {
        Row: {
          motorcycle_id: number;
          owner_id: string;
          owner_name: string;
          brand: string;
          model: string;
          production_year: number;
          engine_capacity: number;
          transmission: TransmissionType;
          daily_price: number;
          description: string | null;
          created_at: string;
          primary_photo: string | null;
          avg_rating: number;
          review_count: number;
        };
        Relationships: [];
      };
      v_motorcycle_reviews: {
        Row: {
          motorcycle_id: number;
          review_id: number;
          rating: number;
          comment: string | null;
          created_at: string;
          reviewer_name: string;
        };
        Relationships: [];
      };
      v_owner_motorcycle_status: {
        Row: {
          motorcycle_id: number;
          brand: string;
          model: string;
          plate_number: string;
          daily_price: number;
          listing_status: ListingStatus;
          rental_status: OwnerRentalStatus;
          active_until: string | null;
          next_booking_start: string | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      create_booking: {
        Args: {
          p_motorcycle_id: number;
          p_start: string;
          p_end: string;
          p_delivery_option?: DeliveryOption;
          p_address_id?: number | null;
          p_office_id?: number | null;
          p_distance_km?: number | null;
          p_price_per_km?: number;
        };
        Returns: Database["public"]["Tables"]["bookings"]["Row"];
      };
      update_booking_status: {
        Args: {
          p_booking_id: number;
          p_new_status: BookingStatus;
          p_notes?: string | null;
        };
        Returns: Database["public"]["Tables"]["bookings"]["Row"];
      };
      get_unavailable_ranges: {
        Args: {
          p_motorcycle_id: number;
        };
        Returns: {
          start_at: string;
          end_at: string;
          source: "booking" | "blocked";
        }[];
      };
      become_owner: {
        Args: Record<string, never>;
        Returns: void;
      };
      admin_dashboard_stats: {
        Args: Record<string, never>;
        Returns: {
          total_users?: number;
          total_motorcycles?: number;
          pending_motorcycles?: number;
          total_bookings?: number;
          active_rentals?: number;
          pending_payments?: number;
          gross_revenue?: number;
          platform_income?: number;
          delivery_income?: number;
        };
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
