// Custom hooks for Hyderabad Metro Ticket Booking

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as api from '../services/api';
import type { CreateTicketRequest } from '../types/api';

// Query keys
export const queryKeys = {
  stations: ['stations'] as const,
  stationSearch: (query: string) => ['stations', 'search', query] as const,
  station: (id: string) => ['station', id] as const,
  fare: (fromId: string, toId: string) => ['fare', fromId, toId] as const,
  ticket: (id: string) => ['ticket', id] as const,
  userTickets: (userId: string) => ['userTickets', userId] as const,
};

// Station hooks
export const useStations = () => {
  return useQuery({
    queryKey: queryKeys.stations,
    queryFn: api.getStations,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useStationSearch = (query: string) => {
  return useQuery({
    queryKey: queryKeys.stationSearch(query),
    queryFn: () => api.searchStations(query),
    enabled: query.length > 0,
  });
};

export const useStationById = (id: string) => {
  return useQuery({
    queryKey: queryKeys.station(id),
    queryFn: () => api.getStationById(id),
    enabled: !!id,
  });
};

// Fare hook
export const useFare = (fromStationId: string, toStationId: string) => {
  return useQuery({
    queryKey: queryKeys.fare(fromStationId, toStationId),
    queryFn: () => api.calculateFare(fromStationId, toStationId),
    enabled: !!fromStationId && !!toStationId,
  });
};

// Ticket hooks
export const useCreateTicket = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: CreateTicketRequest) => api.createTicket(data),
    onSuccess: () => {
      // Invalidate user tickets cache
      queryClient.invalidateQueries({ queryKey: ['userTickets'] });
    },
  });
};

export const useTicketById = (id: string) => {
  return useQuery({
    queryKey: queryKeys.ticket(id),
    queryFn: () => api.getTicketById(id),
    enabled: !!id,
  });
};

export const useCancelTicket = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => api.cancelTicket(id),
    onSuccess: (data) => {
      // Update ticket cache
      queryClient.setQueryData(queryKeys.ticket(data.id), data);
      // Invalidate user tickets
      queryClient.invalidateQueries({ queryKey: ['userTickets'] });
    },
  });
};

export const useValidateTicket = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => api.validateTicket(id),
    onSuccess: (data) => {
      // Update ticket cache
      queryClient.setQueryData(queryKeys.ticket(data.id), data);
    },
  });
};

// User tickets hook
export const useUserTickets = (userId: string) => {
  return useQuery({
    queryKey: queryKeys.userTickets(userId),
    queryFn: () => api.getUserTickets(userId),
    enabled: !!userId,
  });
};

// Health check hook
export const useHealthCheck = () => {
  return useQuery({
    queryKey: ['health'],
    queryFn: api.healthCheck,
    retry: 1,
  });
};