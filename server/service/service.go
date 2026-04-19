package service

import (
	"context"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"hyderabad_metro/models"
	"hyderabad_metro/repository"
	"math"
	"os"
	"path/filepath"
	"time"

	"github.com/skip2/go-qrcode"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.uber.org/zap"
)

type service struct {
	repo   repository.Repository
	logger *zap.Logger
}

func NewService(repo repository.Repository, logger *zap.Logger) MetroService {
	return &service{
		repo:   repo,
		logger: logger,
	}
}

// Stations

func (s *service) GetAllStations(ctx context.Context) ([]models.Station, error) {
	// Clean up any malformed documents first
	deletedCount, err := s.repo.CleanupMalformedStations(ctx)
	if err != nil {
		s.logger.Warn("failed to cleanup malformed stations", zap.Error(err))
	}
	if deletedCount > 0 {
		s.logger.Info("cleaned up malformed station documents", zap.Int64("count", deletedCount))
	}

	stations, err := s.repo.GetAllStations(ctx)
	if err != nil {
		s.logger.Error("failed to get all stations", zap.Error(err))
		return nil, errors.New("failed to fetch stations")
	}
	return stations, nil
}

func (s *service) GetStationByID(ctx context.Context, id string) (models.Station, error) {
	if id == "" {
		return models.Station{}, errors.New("station ID is required")
	}

	objectID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return models.Station{}, errors.New("invalid station ID format")
	}

	station, err := s.repo.GetStationByID(ctx, objectID)
	if err != nil {
		if errors.Is(err, repository.ErrStationNotFound) {
			return models.Station{}, errors.New("station not found")
		}
		s.logger.Error("failed to get station by ID", zap.Error(err))
		return models.Station{}, errors.New("failed to fetch station")
	}

	return station, nil
}

func (s *service) SearchStations(ctx context.Context, query string) ([]models.Station, error) {
	if query == "" {
		return nil, errors.New("search query is required")
	}

	stations, err := s.repo.SearchStations(ctx, query)
	if err != nil {
		s.logger.Error("failed to search stations", zap.Error(err))
		return nil, errors.New("failed to search stations")
	}

	if len(stations) == 0 {
		return []models.Station{}, nil
	}

	return stations, nil
}

// Fare

func (s *service) CalculateFare(ctx context.Context, sourceID, destinationID string) (models.FareResponse, error) {
	var response models.FareResponse

	// Validate input
	if sourceID == "" || destinationID == "" {
		return response, errors.New("fromStationId and toStationId are required")
	}

	s.logger.Info("calculating fare", zap.String("sourceID", sourceID), zap.String("destID", destinationID))

	if sourceID == destinationID {
		return response, errors.New("source and destination cannot be the same")
	}

	// Convert IDs
	sourceObjID, err := primitive.ObjectIDFromHex(sourceID)
	if err != nil {
		return response, errors.New("invalid source_id format")
	}

	destObjID, err := primitive.ObjectIDFromHex(destinationID)
	if err != nil {
		return response, errors.New("invalid destination_id format")
	}

	// Get stations
	source, err := s.repo.GetStationByID(ctx, sourceObjID)
	if err != nil {
		s.logger.Error("failed to get source station", zap.Error(err), zap.String("sourceID", sourceID))
		if errors.Is(err, repository.ErrStationNotFound) {
			return response, errors.New("source station not found")
		}
		return response, errors.New("failed to fetch source station")
	}

	dest, err := s.repo.GetStationByID(ctx, destObjID)
	if err != nil {
		s.logger.Error("failed to get destination station", zap.Error(err), zap.String("destID", destinationID))
		if errors.Is(err, repository.ErrStationNotFound) {
			return response, errors.New("destination station not found")
		}
		return response, errors.New("failed to fetch destination station")
	}

	// Calculate distance (in sequence stops for MVP, can be enhanced with actual geo distance)
	distance := math.Abs(float64(source.Sequence - dest.Sequence))

	// Get fare rule
	fareRule, err := s.repo.GetFareByDistance(ctx, distance)
	if err != nil {
		if errors.Is(err, repository.ErrFareRuleNotFound) {
			return response, errors.New("fare rule not found for the given distance")
		}
		s.logger.Error("failed to get fare rule", zap.Error(err))
		return response, errors.New("failed to calculate fare")
	}

	return models.FareResponse{
		FromStationId: source.ID.Hex(),
		ToStationId:   dest.ID.Hex(),
		Distance:      distance,
		Fare:          fareRule.Price,
	}, nil
}

func (s *service) GetFareRules(ctx context.Context) ([]models.FareRule, error) {
	rules, err := s.repo.GetFareRules(ctx)
	if err != nil {
		s.logger.Error("failed to get fare rules", zap.Error(err))
		return nil, errors.New("failed to fetch fare rules")
	}
	return rules, nil
}

// Tickets

func (s *service) CreateTicket(ctx context.Context, req models.CreateTicketRequest) (models.Ticket, error) {
	// Validate input
	if req.SourceID == "" {
		return models.Ticket{}, errors.New("source_id is required")
	}
	if req.DestinationID == "" {
		return models.Ticket{}, errors.New("destination_id is required")
	}

	// Handle user ID - for guest mode, generate a new ObjectID if not a valid hex string
	var userID primitive.ObjectID
	if req.UserID != "" {
		parsedID, err := primitive.ObjectIDFromHex(req.UserID)
		if err != nil {
			// Invalid ObjectID provided, generate a new one for guest
			userID = primitive.NewObjectID()
		} else {
			userID = parsedID
		}
	} else {
		// No user ID provided, generate a new one for guest
		userID = primitive.NewObjectID()
	}

	if req.SourceID == req.DestinationID {
		return models.Ticket{}, errors.New("source and destination cannot be the same")
	}

	// Convert station IDs
	sourceObjID, err := primitive.ObjectIDFromHex(req.SourceID)
	if err != nil {
		return models.Ticket{}, errors.New("invalid source_id format")
	}

	destObjID, err := primitive.ObjectIDFromHex(req.DestinationID)
	if err != nil {
		return models.Ticket{}, errors.New("invalid destination_id format")
	}

	// Get stations
	source, err := s.repo.GetStationByID(ctx, sourceObjID)
	if err != nil {
		if errors.Is(err, repository.ErrStationNotFound) {
			return models.Ticket{}, errors.New("source station not found")
		}
		return models.Ticket{}, errors.New("failed to fetch source station")
	}

	dest, err := s.repo.GetStationByID(ctx, destObjID)
	if err != nil {
		if errors.Is(err, repository.ErrStationNotFound) {
			return models.Ticket{}, errors.New("destination station not found")
		}
		return models.Ticket{}, errors.New("failed to fetch destination station")
	}

	// Same line check (MVP - can be enhanced for interchange)
	if source.Line != dest.Line {
		return models.Ticket{}, errors.New("interchange not supported yet - source and destination must be on the same line")
	}

	// Calculate distance
	distance := math.Abs(float64(source.Sequence - dest.Sequence))

	// Get fare rule
	fareRule, err := s.repo.GetFareByDistance(ctx, distance)
	if err != nil {
		if errors.Is(err, repository.ErrFareRuleNotFound) {
			return models.Ticket{}, errors.New("fare rule not found for the given distance")
		}
		s.logger.Error("failed to get fare rule", zap.Error(err))
		return models.Ticket{}, errors.New("failed to calculate fare")
	}
	ticketID := primitive.NewObjectID()
	expiresAt := time.Now().Add(2 * time.Hour)
	_, qrBase64, err := generateQRCode(ticketID, expiresAt, 2)

	if err != nil {
		s.logger.Error("failed to generate QR", zap.Error(err))
		return models.Ticket{}, errors.New("failed to generate QR code")
	}
	// Create ticket
	ticket := models.Ticket{
		ID:              ticketID,
		UserID:          userID,
		SourceID:        sourceObjID,
		DestinationID:   destObjID,
		FromStationName: source.Name,
		ToStationName:   dest.Name,
		Fare:            fareRule.Price,
		Status:          models.TicketActive,
		QRCode:          qrBase64,
		ExpiresAt:       expiresAt,
		MaxScans:        2,
		UsedScans:       0,
		CreatedAt:       time.Now(),
	}
	// Save to DB
	if err := s.repo.CreateTicket(ctx, ticket); err != nil {
		s.logger.Error("failed to create ticket", zap.Error(err))
		return models.Ticket{}, errors.New("failed to create ticket")
	}

	return ticket, nil
}

func (s *service) GetTicketByID(ctx context.Context, id string) (models.Ticket, error) {
	if id == "" {
		return models.Ticket{}, errors.New("ticket ID is required")
	}

	objectID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return models.Ticket{}, errors.New("invalid ticket ID format")
	}

	ticket, err := s.repo.GetTicketByID(ctx, objectID)
	if err != nil {
		if errors.Is(err, repository.ErrTicketNotFound) {
			return models.Ticket{}, errors.New("ticket not found")
		}
		s.logger.Error("failed to get ticket by ID", zap.Error(err))
		return models.Ticket{}, errors.New("failed to fetch ticket")
	}

	// Enrich with station names if missing
	if ticket.FromStationName == "" {
		station, err := s.repo.GetStationByID(ctx, ticket.SourceID)
		if err == nil {
			ticket.FromStationName = station.Name
		}
	}
	if ticket.ToStationName == "" {
		station, err := s.repo.GetStationByID(ctx, ticket.DestinationID)
		if err == nil {
			ticket.ToStationName = station.Name
		}
	}

	return ticket, nil
}

func (s *service) CancelTicket(ctx context.Context, id string) (models.Ticket, error) {
	if id == "" {
		return models.Ticket{}, errors.New("ticket ID is required")
	}

	objectID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return models.Ticket{}, errors.New("invalid ticket ID format")
	}

	ticket, err := s.repo.GetTicketByID(ctx, objectID)
	if err != nil {
		if errors.Is(err, repository.ErrTicketNotFound) {
			return models.Ticket{}, errors.New("ticket not found")
		}
		s.logger.Error("failed to get ticket for cancellation", zap.Error(err))
		return models.Ticket{}, errors.New("failed to process cancellation")
	}

	// Check if already cancelled
	if ticket.Status == models.TicketCancelled {
		return models.Ticket{}, errors.New("ticket is already cancelled")
	}

	// Update ticket status
	ticket.Status = models.TicketCancelled
	if err := s.repo.UpdateTicket(ctx, ticket); err != nil {
		s.logger.Error("failed to cancel ticket", zap.Error(err))
		return models.Ticket{}, errors.New("failed to cancel ticket")
	}

	return ticket, nil
}

func (s *service) ValidateTicket(ctx context.Context, id string) (models.Ticket, error) {

	if id == "" {
		return models.Ticket{}, errors.New("ticket ID is required")
	}

	objectID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return models.Ticket{}, errors.New("invalid ticket ID format")
	}

	ticket, err := s.repo.GetTicketByID(ctx, objectID)
	if err != nil {
		if errors.Is(err, repository.ErrTicketNotFound) {
			return models.Ticket{}, errors.New("ticket not found")
		}
		s.logger.Error("failed to get ticket", zap.Error(err))
		return models.Ticket{}, errors.New("failed to validate ticket")
	}

	// Check if already expired
	if ticket.Status == models.TicketExpired {
		return models.Ticket{}, errors.New("ticket is expired and can no longer be scanned")
	}

	// Check if already cancelled
	if ticket.Status == models.TicketCancelled {
		return models.Ticket{}, errors.New("ticket is cancelled")
	}

	// Attempt to increment scan (repository handles all validation)
	err = s.repo.IncrementScan(ctx, objectID, ticket.MaxScans)
	if err != nil {
		return models.Ticket{}, err
	}

	// Get updated ticket to return
	updatedTicket, err := s.repo.GetTicketByID(ctx, objectID)
	if err != nil {
		return models.Ticket{}, errors.New("failed to fetch updated ticket")
	}

	// Enrich with station names if missing
	if updatedTicket.FromStationName == "" {
		station, err := s.repo.GetStationByID(ctx, updatedTicket.SourceID)
		if err == nil {
			updatedTicket.FromStationName = station.Name
		}
	}
	if updatedTicket.ToStationName == "" {
		station, err := s.repo.GetStationByID(ctx, updatedTicket.DestinationID)
		if err == nil {
			updatedTicket.ToStationName = station.Name
		}
	}

	return updatedTicket, nil
}

func (s *service) GetUserTickets(ctx context.Context, userID string) ([]models.Ticket, error) {
	if userID == "" {
		return nil, errors.New("user ID is required")
	}

	userObjID, err := primitive.ObjectIDFromHex(userID)
	if err != nil {
		return nil, errors.New("invalid user ID format")
	}

	tickets, err := s.repo.GetUserTickets(ctx, userObjID)
	if err != nil {
		s.logger.Error("failed to get user tickets", zap.Error(err))
		return nil, errors.New("failed to fetch user tickets")
	}

	// Enrich tickets with station names if missing
	for i := range tickets {
		if tickets[i].FromStationName == "" {
			station, err := s.repo.GetStationByID(ctx, tickets[i].SourceID)
			if err == nil {
				tickets[i].FromStationName = station.Name
			}
		}
		if tickets[i].ToStationName == "" {
			station, err := s.repo.GetStationByID(ctx, tickets[i].DestinationID)
			if err == nil {
				tickets[i].ToStationName = station.Name
			}
		}
	}

	return tickets, nil
}

// Helper function to generate a simple QR code string
func generateQRCode(ticketID primitive.ObjectID, expiresAt time.Time, maxScans int) (string, string, error) {

	payload := models.QRPayload{
		TicketID:  ticketID.Hex(),
		ExpiresAt: expiresAt,
		MaxScans:  maxScans,
	}

	data, err := json.Marshal(payload)
	if err != nil {
		return "", "", err
	}

	// Ensure directory exists
	dir := "qrcode"
	if err := os.MkdirAll(dir, os.ModePerm); err != nil {
		return "", "", err
	}

	fileName := fmt.Sprintf("ticket_%s.png", ticketID.Hex())
	filePath := filepath.Join(dir, fileName)

	// Write QR to file
	err = qrcode.WriteFile(string(data), qrcode.Medium, 256, filePath)
	if err != nil {
		return "", "", err
	}

	// Read file → convert to base64
	fileBytes, err := os.ReadFile(filePath)
	if err != nil {
		return "", "", err
	}

	base64QR := base64.StdEncoding.EncodeToString(fileBytes)

	return filePath, base64QR, nil
}
