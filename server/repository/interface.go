package repository

import (
	"context"
	"hyderabad_metro/models"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

type Repository interface {
	// Stations
	GetAllStations(ctx context.Context) ([]models.Station, error)
	GetStationByID(ctx context.Context, id primitive.ObjectID) (models.Station, error)
	SearchStations(ctx context.Context, query string) ([]models.Station, error)
	CleanupMalformedStations(ctx context.Context) (int64, error)

	// Tickets
	GetTicketByID(ctx context.Context, id primitive.ObjectID) (models.Ticket, error)
	CreateTicket(ctx context.Context, ticket models.Ticket) error
	UpdateTicket(ctx context.Context, ticket models.Ticket) error
	GetUserTickets(ctx context.Context, userID primitive.ObjectID) ([]models.Ticket, error)

	// Fare Rules
	GetFareRules(ctx context.Context) ([]models.FareRule, error)
	GetFareByDistance(ctx context.Context, distanceKM float64) (models.FareRule, error)

	// Users
	UserExists(ctx context.Context, id primitive.ObjectID) (bool, error)
	IncrementScan(ctx context.Context, id primitive.ObjectID, maxScans int) error
}
