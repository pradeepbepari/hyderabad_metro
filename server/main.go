package main

import (
	"context"
	"fmt"
	handlers "hyderabad_metro/handler"
	"hyderabad_metro/repository"
	"hyderabad_metro/routes"
	"hyderabad_metro/service"
	"log"
	"os"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
	"go.uber.org/zap"
)

func main() {
	// Env variables
	mongoURI := os.Getenv("MONGO_URI")
	mongoDBName := os.Getenv("DB_NAME")
	port := os.Getenv("PORT")

	if port == "" {
		port = "8080"
	}

	// Validate env
	if mongoURI == "" || mongoDBName == "" {
		log.Fatal("Missing required environment variables")
	}

	// Logger
	logger, err := zap.NewDevelopment()
	if err != nil {
		log.Fatal(err)
	}
	defer logger.Sync()

	// MongoDB Connection
	clientOptions := options.Client().ApplyURI(mongoURI)
	ctx := context.Background()
	mongoClient, err := mongo.Connect(ctx, clientOptions)
	if err != nil {
		log.Fatal(err)
	}
	defer mongoClient.Disconnect(context.Background())

	db := mongoClient.Database(mongoDBName)

	pingCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	// Verify connection
	if err := mongoClient.Ping(pingCtx, nil); err != nil {
		log.Fatal("MongoDB connection failed:", err)
	}
	logger.Info("Connected to MongoDB")

	// Initialize repository - it handles seeding automatically
	repo := repository.NewRepository(db)
	svc := service.NewService(repo, logger)
	handler := handlers.NewHandler(svc)

	app := fiber.New()

	// CORS middleware - allow all origins for development
	app.Use(cors.New(cors.Config{
		AllowOrigins: "*",
		AllowMethods: "GET,POST,PUT,DELETE,OPTIONS",
		AllowHeaders: "Origin, Content-Type, Accept, Authorization",
	}))

	// Middleware
	app.Use(func(c *fiber.Ctx) error {
		logger.Info("Request",
			zap.String("method", c.Method()),
			zap.String("path", c.Path()),
		)
		return c.Next()
	})

	dependencies := routes.Dependencies{
		Handler: handler,
	}
	routes.RegisteredApiRoutes(app, dependencies)

	logger.Info("Server running on port " + port)
	log.Fatal(app.Listen(fmt.Sprintf(":%s", port)))
}
