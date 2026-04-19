// API Service for Hyderabad Metro Ticket Booking

import axios from 'axios';
import type {
  Station,
  FareResponse,
  Ticket,
  UserTickets,
  CreateTicketRequest,
  HealthResponse,
} from '../types/api';

const API_BASE_URL = 'http://localhost:8080/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Health Check
export const healthCheck = async (): Promise<HealthResponse> => {
  const response = await api.get<HealthResponse>('/health');
  return response.data;
};

// Stations APIs
export const getStations = async (): Promise<Station[]> => {
  const response = await api.get<Station[]>('/stations');
  return response.data;
};

export const searchStations = async (query: string): Promise<Station[]> => {
  const response = await api.get<Station[]>('/stations/search', {
    params: { query },
  });
  return response.data;
};

export const getStationById = async (id: string): Promise<Station> => {
  const response = await api.get<Station>(`/stations/${id}`);
  return response.data;
};

// Fare Calculation
export const calculateFare = async (
  fromStationId: string,
  toStationId: string
): Promise<FareResponse> => {
  const response = await api.get<FareResponse>('/fare', {
    params: { fromStationId, toStationId },
  });
  return response.data;
};

// Tickets APIs
export const createTicket = async (data: CreateTicketRequest): Promise<Ticket> => {
  const response = await api.post<Ticket>('/tickets', data);
  return response.data;
};

export const getTicketById = async (id: string): Promise<Ticket> => {
  const response = await api.get<Ticket>(`/tickets/${id}`);
  return response.data;
};

export const cancelTicket = async (id: string): Promise<Ticket> => {
  const response = await api.put<Ticket>(`/tickets/${id}/cancel`);
  return response.data;
};

export const validateTicket = async (id: string): Promise<Ticket> => {
  const response = await api.post<Ticket>(`/tickets/${id}/validate`);
  return response.data;
};

// User APIs
export const getUserTickets = async (userId: string): Promise<UserTickets> => {
  const response = await api.get<UserTickets>(`/users/${userId}/tickets`);
  return response.data;
};

export default api;