package repository

import (
	"context"
	"errors"
	"fmt"
	"hyderabad_metro/models"
	"sort"
	"time"

	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

type repository struct {
	db *mongo.Database
}

func NewRepository(db *mongo.Database) Repository {
	return &repository{
		db: db,
	}
}

// Stations

func (r *repository) GetAllStations(ctx context.Context) ([]models.Station, error) {
	collection := r.db.Collection(models.CollectionStations)

	// Check if collection is empty, seed if needed
	count, err := collection.CountDocuments(ctx, bson.M{})
	if err != nil {
		return nil, err
	}

	if count == 0 {
		if err := r.seedStations(ctx); err != nil {
			return nil, err
		}
	}

	cursor, err := collection.Find(ctx, bson.M{})
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)

	var stations []models.Station
	if err := cursor.All(ctx, &stations); err != nil {
		return nil, err
	}

	// Sort by line and sequence
	sort.Slice(stations, func(i, j int) bool {
		if stations[i].Line != stations[j].Line {
			return stations[i].Line < stations[j].Line
		}
		return stations[i].Sequence < stations[j].Sequence
	})

	return stations, nil
}

func (r *repository) GetStationByID(ctx context.Context, id primitive.ObjectID) (models.Station, error) {
	collection := r.db.Collection(models.CollectionStations)

	var station models.Station
	err := collection.FindOne(ctx, bson.M{"_id": id}).Decode(&station)
	if err != nil {
		if err == mongo.ErrNoDocuments {
			return station, ErrStationNotFound
		}
		return station, err
	}

	return station, nil
}

func (r *repository) SearchStations(ctx context.Context, query string) ([]models.Station, error) {
	collection := r.db.Collection(models.CollectionStations)

	// Case-insensitive regex search on name and code
	filter := bson.M{
		"$or": []bson.M{
			{"name": bson.M{"$regex": primitive.Regex{Pattern: query, Options: "i"}}},
			{"code": bson.M{"$regex": primitive.Regex{Pattern: query, Options: "i"}}},
		},
	}

	cursor, err := collection.Find(ctx, filter)
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)

	var stations []models.Station
	if err := cursor.All(ctx, &stations); err != nil {
		return nil, err
	}

	return stations, nil
}

// Tickets

func (r *repository) GetTicketByID(ctx context.Context, id primitive.ObjectID) (models.Ticket, error) {
	collection := r.db.Collection(models.CollectionTickets)

	var ticket models.Ticket
	err := collection.FindOne(ctx, bson.M{"_id": id}).Decode(&ticket)
	if err != nil {
		if err == mongo.ErrNoDocuments {
			return ticket, ErrTicketNotFound
		}
		return ticket, err
	}

	return ticket, nil
}

func (r *repository) CreateTicket(ctx context.Context, ticket models.Ticket) error {
	collection := r.db.Collection(models.CollectionTickets)

	_, err := collection.InsertOne(ctx, ticket)
	return err
}

func (r *repository) UpdateTicket(ctx context.Context, ticket models.Ticket) error {
	collection := r.db.Collection(models.CollectionTickets)

	_, err := collection.ReplaceOne(ctx, bson.M{"_id": ticket.ID}, ticket)
	return err
}

func (r *repository) GetUserTickets(ctx context.Context, userID primitive.ObjectID) ([]models.Ticket, error) {
	collection := r.db.Collection(models.CollectionTickets)

	filter := bson.M{"user_id": userID}

	opts := options.Find().SetSort(bson.M{"created_at": -1})

	cursor, err := collection.Find(ctx, filter, opts)
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)

	var tickets []models.Ticket
	if err := cursor.All(ctx, &tickets); err != nil {
		return nil, err
	}

	return tickets, nil
}

// Fare Rules

func (r *repository) GetFareRules(ctx context.Context) ([]models.FareRule, error) {
	collection := r.db.Collection(models.CollectionFareRules)

	// Check if collection is empty, seed if needed
	count, err := collection.CountDocuments(ctx, bson.M{})
	if err != nil {
		return nil, err
	}

	if count == 0 {
		if err := r.seedFareRules(ctx); err != nil {
			return nil, err
		}
	} else {
		// Ensure all fare rules exist (in case we added new ones)
		if err := r.ensureFareRules(ctx); err != nil {
			// Log but don't fail
			fmt.Printf("Warning: failed to ensure fare rules: %v\n", err)
		}
	}

	cursor, err := collection.Find(ctx, bson.M{})
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)

	var fareRules []models.FareRule
	if err := cursor.All(ctx, &fareRules); err != nil {
		return nil, err
	}

	return fareRules, nil
}

// ensureFareRules adds any missing fare rules
func (r *repository) ensureFareRules(ctx context.Context) error {
	collection := r.db.Collection(models.CollectionFareRules)

	existingRules, err := collection.Find(ctx, bson.M{})
	if err != nil {
		return err
	}
	defer existingRules.Close(ctx)

	existingMap := make(map[string]bool)
	var existing []models.FareRule
	if err := existingRules.All(ctx, &existing); err != nil {
		return err
	}
	for _, rule := range existing {
		key := fmt.Sprintf("%.0f-%.0f", rule.MinKM, rule.MaxKM)
		existingMap[key] = true
	}

	// Insert missing rules
	var toInsert []models.FareRule
	for _, rule := range models.SeedFareRules {
		key := fmt.Sprintf("%.0f-%.0f", rule.MinKM, rule.MaxKM)
		if !existingMap[key] {
			rule.CreatedAt = time.Now()
			toInsert = append(toInsert, rule)
		}
	}

	if len(toInsert) > 0 {
		_, err := collection.InsertMany(ctx, toInterfaceSlice(toInsert))
		return err
	}

	return nil
}

func (r *repository) GetFareByDistance(ctx context.Context, distanceKM float64) (models.FareRule, error) {
	collection := r.db.Collection(models.CollectionFareRules)

	// Ensure all fare rules exist before querying
	if err := r.ensureFareRules(ctx); err != nil {
		// Log but continue - might still have existing rules
		fmt.Printf("Warning: failed to ensure fare rules: %v\n", err)
	}

	// Find fare rule where min_km < distance <= max_km
	filter := bson.M{
		"min_km": bson.M{"$lt": distanceKM},
		"max_km": bson.M{"$gte": distanceKM},
	}

	var fareRule models.FareRule
	err := collection.FindOne(ctx, filter).Decode(&fareRule)
	if err != nil {
		if err == mongo.ErrNoDocuments {
			return fareRule, ErrFareRuleNotFound
		}
		return fareRule, err
	}

	return fareRule, nil
}

// Users

func (r *repository) UserExists(ctx context.Context, id primitive.ObjectID) (bool, error) {
	collection := r.db.Collection(models.CollectionUsers)

	count, err := collection.CountDocuments(ctx, bson.M{"_id": id})
	if err != nil {
		return false, err
	}

	return count > 0, nil
}

// Seed data

func (r *repository) seedStations(ctx context.Context) error {
	collection := r.db.Collection(models.CollectionStations)

	// Set timestamps
	for i := range models.SeedStations {
		models.SeedStations[i].CreatedAt = time.Now()
		models.SeedStations[i].UpdatedAt = time.Now()
	}

	_, err := collection.InsertMany(ctx, toInterfaceSlice(models.SeedStations))
	return err
}

// CleanupMalformedStations removes documents with malformed _id field
func (r *repository) CleanupMalformedStations(ctx context.Context) (int64, error) {
	collection := r.db.Collection(models.CollectionStations)

	// Delete documents where _id is an array (malformed)
	result, err := collection.DeleteMany(ctx, bson.M{
		"_id": bson.M{"$type": "array"},
	})

	if err != nil {
		return 0, err
	}

	return result.DeletedCount, nil
}

func (r *repository) seedFareRules(ctx context.Context) error {
	collection := r.db.Collection(models.CollectionFareRules)

	// Set timestamps
	for i := range models.SeedFareRules {
		models.SeedFareRules[i].CreatedAt = time.Now()
	}

	_, err := collection.InsertMany(ctx, toInterfaceSlice(models.SeedFareRules))
	return err
}

// Helper function to convert typed slice to interface slice
func toInterfaceSlice[T any](s []T) []interface{} {
	result := make([]interface{}, len(s))
	for i, v := range s {
		result[i] = v
	}
	return result
}
func (r *repository) IncrementScan(ctx context.Context, id primitive.ObjectID, maxScans int) error {
	collection := r.db.Collection(models.CollectionTickets)

	// First, check the current scan count
	var ticket models.Ticket
	err := collection.FindOne(ctx, bson.M{"_id": id}).Decode(&ticket)
	if err != nil {
		if err == mongo.ErrNoDocuments {
			return errors.New("ticket not found")
		}
		return err
	}

	// Validate ticket state before scanning
	if ticket.UsedScans >= maxScans {
		return errors.New("ticket has reached maximum scans - ticket is expired")
	}

	if ticket.Status == models.TicketCancelled {
		return errors.New("ticket is cancelled and cannot be scanned")
	}

	if time.Now().After(ticket.ExpiresAt) {
		return errors.New("ticket has expired")
	}

	// Determine the new status after this scan
	newStatus := models.TicketValidated
	if ticket.UsedScans+1 >= maxScans {
		newStatus = models.TicketExpired
	}

	// Update the ticket with incremented scans and appropriate status
	result, err := collection.UpdateOne(
		ctx,
		bson.M{
			"_id":        id,
			"used_scans": ticket.UsedScans, // Ensure we're at the expected count
			"status":     models.TicketActive,
		},
		bson.M{
			"$inc": bson.M{"used_scans": 1},
			"$set": bson.M{"status": newStatus},
		},
	)

	if err != nil {
		return err
	}

	if result.MatchedCount == 0 {
		return errors.New("ticket state changed - please retry scan")
	}

	return nil
}

// Custom errors

type RepositoryError struct {
	Code    string
	Message string
}

func (e *RepositoryError) Error() string {
	return e.Message
}

var (
	ErrStationNotFound  = &RepositoryError{Code: "STATION_NOT_FOUND", Message: "station not found"}
	ErrTicketNotFound   = &RepositoryError{Code: "TICKET_NOT_FOUND", Message: "ticket not found"}
	ErrFareRuleNotFound = &RepositoryError{Code: "FARE_RULE_NOT_FOUND", Message: "fare rule not found for given distance"}
)
