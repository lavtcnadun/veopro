export type Role = 'user' | 'admin';

export interface Profile {
  id: string;
  username: string;
  role: Role;
  created_at: string;
}

export type OrderStatus = 'pending' | 'active' | 'rejected';

export interface Order {
  id: string;
  user_id: string;
  status: OrderStatus;
  payment_slip_url?: string;
  email: string;
  expires_at?: string;
  created_at: string;
  username?: string; // Joined from profiles
}
