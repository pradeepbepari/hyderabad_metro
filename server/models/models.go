package models

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

const (
	CollectionStations  = "stations"
	CollectionTickets   = "tickets"
	CollectionFareRules = "fare_rules"
	CollectionUsers     = "users"
)

type TicketStatus string

const (
	TicketActive    TicketStatus = "ACTIVE"
	TicketValidated TicketStatus = "VALIDATED"
	TicketExpired   TicketStatus = "EXPIRED"
	TicketCancelled TicketStatus = "CANCELLED"
)

type Station struct {
	ID        primitive.ObjectID `bson:"_id,omitempty" json:"id"`
	Name      string             `bson:"name" json:"name"`
	Code      string             `bson:"code" json:"code"`
	Line      string             `bson:"line" json:"line"`
	Sequence  int                `bson:"sequence" json:"sequence"`
	Latitude  float64            `bson:"latitude" json:"latitude"`
	Longitude float64            `bson:"longitude" json:"longitude"`
	CreatedAt time.Time          `bson:"created_at" json:"created_at"`
	UpdatedAt time.Time          `bson:"updated_at" json:"updated_at"`
}

type Ticket struct {
	ID              primitive.ObjectID `bson:"_id,omitempty" json:"id"`
	UserID          primitive.ObjectID `bson:"user_id,omitempty" json:"userId"`
	SourceID        primitive.ObjectID `bson:"source_id" json:"fromStationId"`
	DestinationID   primitive.ObjectID `bson:"destination_id" json:"toStationId"`
	FromStationName string             `bson:"from_station_name,omitempty" json:"fromStationName"`
	ToStationName   string             `bson:"to_station_name,omitempty" json:"toStationName"`
	Fare            float64            `bson:"fare" json:"fare"`
	Status          TicketStatus       `bson:"status" json:"status"` // ACTIVE, VALIDATED, CANCELLED
	QRCode          string             `bson:"qr_code,omitempty" json:"qrCode"`
	ExpiresAt       time.Time          `bson:"expires_at" json:"expiresAt"`
	MaxScans        int                `bson:"max_scans" json:"maxScans"`
	UsedScans       int                `bson:"used_scans" json:"usedScans"`
	CreatedAt       time.Time          `bson:"created_at" json:"createdAt"`
}
type FareRule struct {
	ID        primitive.ObjectID `bson:"_id,omitempty" json:"id"`
	MinKM     float64            `bson:"min_km" json:"min_km"`
	MaxKM     float64            `bson:"max_km" json:"max_km"`
	Price     float64            `bson:"price" json:"price"`
	CreatedAt time.Time          `bson:"created_at" json:"created_at"`
}
type User struct {
	ID        primitive.ObjectID `bson:"_id,omitempty" json:"id"`
	Name      string             `bson:"name" json:"name"`
	Email     string             `bson:"email" json:"email"`
	CreatedAt time.Time          `bson:"created_at" json:"created_at"`
}

type CreateTicketRequest struct {
	UserID        string `json:"userId"`
	SourceID      string `json:"fromStationId"`
	DestinationID string `json:"toStationId"`
}

type FareResponse struct {
	FromStationId string  `json:"fromStationId"`
	ToStationId   string  `json:"toStationId"`
	Distance      float64 `json:"distance,omitempty"`
	Fare          float64 `json:"fare"`
}

type UserTickets struct {
	UserID  string   `json:"userId"`
	Tickets []Ticket `json:"tickets"`
}
type QRPayload struct {
	TicketID  string    `json:"ticket_id"`
	ExpiresAt time.Time `json:"expires_at"`
	MaxScans  int       `json:"max_scans"`
}

var SeedStations = []Station{
	{Name: "Miyapur", Code: "MYP", Line: "Red", Sequence: 1, Latitude: 17.4948, Longitude: 78.3915, CreatedAt: time.Now(), UpdatedAt: time.Now()},
	{Name: "JNTU College", Code: "JNTU", Line: "Red", Sequence: 2, Latitude: 17.4933, Longitude: 78.3953, CreatedAt: time.Now(), UpdatedAt: time.Now()},
	{Name: "KPHB Colony", Code: "KPHB", Line: "Red", Sequence: 3, Latitude: 17.4875, Longitude: 78.3995, CreatedAt: time.Now(), UpdatedAt: time.Now()},
	{Name: "Ameerpet", Code: "AMP", Line: "Red", Sequence: 10, Latitude: 17.4375, Longitude: 78.4483, CreatedAt: time.Now(), UpdatedAt: time.Now()},
	{Name: "Punjagutta", Code: "PJT", Line: "Red", Sequence: 11, Latitude: 17.4316, Longitude: 78.4563, CreatedAt: time.Now(), UpdatedAt: time.Now()},
	{Name: "Irrum Manzil", Code: "IRM", Line: "Red", Sequence: 12, Latitude: 17.4250, Longitude: 78.4620, CreatedAt: time.Now(), UpdatedAt: time.Now()},
	{Name: "LB Nagar", Code: "LBN", Line: "Red", Sequence: 20, Latitude: 17.3457, Longitude: 78.5520, CreatedAt: time.Now(), UpdatedAt: time.Now()},

	{Name: "Nagole", Code: "NGL", Line: "Blue", Sequence: 1, Latitude: 17.3715, Longitude: 78.5695, CreatedAt: time.Now(), UpdatedAt: time.Now()},
	{Name: "Uppal", Code: "UPL", Line: "Blue", Sequence: 3, Latitude: 17.4015, Longitude: 78.5591, CreatedAt: time.Now(), UpdatedAt: time.Now()},
	{Name: "Stadium", Code: "STD", Line: "Blue", Sequence: 4, Latitude: 17.4082, Longitude: 78.5525, CreatedAt: time.Now(), UpdatedAt: time.Now()},
	{Name: "Ameerpet", Code: "AMP", Line: "Blue", Sequence: 12, Latitude: 17.4375, Longitude: 78.4483, CreatedAt: time.Now(), UpdatedAt: time.Now()},
	{Name: "Madhapur", Code: "MDP", Line: "Blue", Sequence: 18, Latitude: 17.4483, Longitude: 78.3915, CreatedAt: time.Now(), UpdatedAt: time.Now()},
	{Name: "Hitech City", Code: "HTC", Line: "Blue", Sequence: 19, Latitude: 17.4435, Longitude: 78.3772, CreatedAt: time.Now(), UpdatedAt: time.Now()},
	{Name: "Raidurg", Code: "RDG", Line: "Blue", Sequence: 20, Latitude: 17.4399, Longitude: 78.3734, CreatedAt: time.Now(), UpdatedAt: time.Now()},

	{Name: "JBS Parade Ground", Code: "JBS", Line: "Green", Sequence: 1, Latitude: 17.4542, Longitude: 78.4984, CreatedAt: time.Now(), UpdatedAt: time.Now()},
	{Name: "Secunderabad East", Code: "SCE", Line: "Green", Sequence: 2, Latitude: 17.4399, Longitude: 78.4983, CreatedAt: time.Now(), UpdatedAt: time.Now()},
	{Name: "Parade Ground", Code: "PGD", Line: "Green", Sequence: 3, Latitude: 17.4435, Longitude: 78.4980, CreatedAt: time.Now(), UpdatedAt: time.Now()},
	{Name: "MGBS", Code: "MGB", Line: "Green", Sequence: 9, Latitude: 17.3793, Longitude: 78.4752, CreatedAt: time.Now(), UpdatedAt: time.Now()},
}
var SeedFareRules = []FareRule{
	{MinKM: 0, MaxKM: 2, Price: 10, CreatedAt: time.Now()},
	{MinKM: 2, MaxKM: 5, Price: 20, CreatedAt: time.Now()},
	{MinKM: 5, MaxKM: 10, Price: 30, CreatedAt: time.Now()},
	{MinKM: 10, MaxKM: 20, Price: 40, CreatedAt: time.Now()},
	{MinKM: 20, MaxKM: 50, Price: 60, CreatedAt: time.Now()},
}
