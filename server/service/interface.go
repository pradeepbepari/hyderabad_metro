package service

import (
	"context"
	"hyderabad_metro/models"
)

type MetroService interface {
	// Stations
	GetAllStations(ctx context.Context) ([]models.Station, error)
	GetStationByID(ctx context.Context, id string) (models.Station, error)
	SearchStations(ctx context.Context, query string) ([]models.Station, error)

	// Fare
	CalculateFare(ctx context.Context, sourceID, destinationID string) (models.FareResponse, error)
	GetFareRules(ctx context.Context) ([]models.FareRule, error)

	// Tickets
	CreateTicket(ctx context.Context, req models.CreateTicketRequest) (models.Ticket, error)
	GetTicketByID(ctx context.Context, id string) (models.Ticket, error)
	CancelTicket(ctx context.Context, id string) (models.Ticket, error)
	ValidateTicket(ctx context.Context, id string) (models.Ticket, error)
	GetUserTickets(ctx context.Context, userID string) ([]models.Ticket, error)
}
