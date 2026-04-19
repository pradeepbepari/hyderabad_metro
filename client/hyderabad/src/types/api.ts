// API Types for Hyderabad Metro Ticket Booking

export interface Station {
  id: string;
  name: string;
  line?: string;
  order?: number;
}

export interface FareResponse {
  fromStationId: string;
  toStationId: string;
  fare: number;
  distance?: number;
}

export type TicketStatus = 'ACTIVE' | 'CANCELLED' | 'VALIDATED' | 'EXPIRED';

export interface Ticket {
  id: string;
  userId: string;
  fromStationId: string;
  toStationId: string;
  fromStationName?: string;
  toStationName?: string;
  fare: number;
  status: TicketStatus;
  qrCode?: string; // Base64-encoded PNG QR code
  expiresAt?: string;
  usedScans?: number;
  maxScans?: number;
  createdAt: string;
  validatedAt?: string;
}

export interface UserTickets {
  userId: string;
  tickets: Ticket[];
}

export interface CreateTicketRequest {
  fromStationId: string;
  toStationId: string;
  userId: string;
}

export interface HealthResponse {
  status: string;
  message?: string;
}

export interface ApiError {
  message: string;
  code?: string;
}