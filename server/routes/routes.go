package routes

import (
	"hyderabad_metro/handler"

	"github.com/gofiber/fiber/v2"
)

type Dependencies struct {
	Handler handler.Handler
}

func RegisteredApiRoutes(app *fiber.App, di Dependencies) {

	// API versioning
	api := app.Group("/api")
	v1 := api.Group("/v1")

	// Health Check
	v1.Get("/health", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{
			"status": "ok",
		})
	})

	// Debug endpoint to check station IDs
	v1.Get("/debug/stations", di.Handler.GetAllStations)

	stations := v1.Group("/stations")

	stations.Get("/", di.Handler.GetAllStations)
	stations.Get("/search", di.Handler.SearchStations)
	stations.Get("/:id", di.Handler.GetStationByID)

	fare := v1.Group("/fare")

	fare.Get("/", di.Handler.CalculateFare)

	tickets := v1.Group("/tickets")

	tickets.Post("/", di.Handler.CreateTicket)
	tickets.Get("/:id", di.Handler.GetTicketByID)
	tickets.Put("/:id/cancel", di.Handler.CancelTicket)

	// Optional
	tickets.Post("/:id/validate", di.Handler.ValidateTicket)

	users := v1.Group("/users")

	users.Get("/:id/tickets", di.Handler.GetUserTickets)

}
