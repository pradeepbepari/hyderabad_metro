package handler

import "github.com/gofiber/fiber/v2"

type Handler interface {
	GetAllStations(ctx *fiber.Ctx) error
	GetStationByID(ctx *fiber.Ctx) error
	SearchStations(ctx *fiber.Ctx) error

	CalculateFare(ctx *fiber.Ctx) error
	GetFareRules(ctx *fiber.Ctx) error

	CreateTicket(ctx *fiber.Ctx) error
	GetTicketByID(ctx *fiber.Ctx) error
	CancelTicket(ctx *fiber.Ctx) error
	ValidateTicket(ctx *fiber.Ctx) error

	GetUserTickets(ctx *fiber.Ctx) error
}
