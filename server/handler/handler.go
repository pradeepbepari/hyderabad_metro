package handler

import (
	"hyderabad_metro/models"
	"hyderabad_metro/service"

	"github.com/gofiber/fiber/v2"
)

type handler struct {
	svc service.MetroService
}

func NewHandler(svc service.MetroService) Handler {
	return &handler{
		svc: svc,
	}
}

func (h *handler) GetAllStations(c *fiber.Ctx) error {
	data, err := h.svc.GetAllStations(c.Context())
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}
	return c.JSON(data)
}

func (h *handler) GetStationByID(c *fiber.Ctx) error {
	id := c.Params("id")

	data, err := h.svc.GetStationByID(c.Context(), id)
	if err != nil {
		return c.Status(404).JSON(fiber.Map{"error": "station not found"})
	}
	return c.JSON(data)
}

func (h *handler) SearchStations(c *fiber.Ctx) error {
	query := c.Query("q")

	data, err := h.svc.SearchStations(c.Context(), query)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}
	return c.JSON(data)
}

func (h *handler) CalculateFare(c *fiber.Ctx) error {
	sourceID := c.Query("fromStationId")
	destID := c.Query("toStationId")

	if sourceID == "" || destID == "" {
		return c.Status(400).JSON(fiber.Map{"error": "fromStationId and toStationId are required"})
	}

	data, err := h.svc.CalculateFare(c.Context(), sourceID, destID)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(data)
}

func (h *handler) GetFareRules(c *fiber.Ctx) error {
	data, err := h.svc.GetFareRules(c.Context())
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}
	return c.JSON(data)
}

func (h *handler) CreateTicket(c *fiber.Ctx) error {
	var req models.CreateTicketRequest

	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "invalid request"})
	}

	// Validate required fields
	if req.SourceID == "" || req.DestinationID == "" {
		return c.Status(400).JSON(fiber.Map{"error": "fromStationId and toStationId are required"})
	}

	ticket, err := h.svc.CreateTicket(c.Context(), req)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}

	return c.Status(201).JSON(ticket)
}

func (h *handler) GetTicketByID(c *fiber.Ctx) error {
	id := c.Params("id")

	data, err := h.svc.GetTicketByID(c.Context(), id)
	if err != nil {
		return c.Status(404).JSON(fiber.Map{"error": "ticket not found"})
	}

	return c.JSON(data)
}

func (h *handler) CancelTicket(c *fiber.Ctx) error {
	id := c.Params("id")

	ticket, err := h.svc.CancelTicket(c.Context(), id)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(ticket)
}

func (h *handler) ValidateTicket(c *fiber.Ctx) error {
	id := c.Params("id")

	ticket, err := h.svc.ValidateTicket(c.Context(), id)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(ticket)
}

func (h *handler) GetUserTickets(c *fiber.Ctx) error {
	userID := c.Params("id")

	tickets, err := h.svc.GetUserTickets(c.Context(), userID)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}

	response := models.UserTickets{
		UserID:  userID,
		Tickets: tickets,
	}

	return c.JSON(response)
}
