# Build stage
FROM golang:1.24-alpine AS builder

WORKDIR /app

# Install git (required for dependencies)
RUN apk add --no-cache git

# Copy go mod files first (better caching)
COPY go.mod go.sum ./
RUN go mod download

# Copy full project
COPY . .

# Build binary
RUN go build -o app ./main.go


# Run stage (lightweight)
FROM alpine:latest

WORKDIR /root/

# Copy binary from builder
COPY --from=builder /app/app .

# Expose port
EXPOSE 8080

# Run app
CMD ["./app"]