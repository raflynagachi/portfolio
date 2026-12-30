package handler

import (
	"net/http"

	"github.com/raflynagachi/portfolio/server"
)

// Messages answers /api/messages.
func Messages(w http.ResponseWriter, r *http.Request) {
	server.FromEnv().Messages(w, r)
}
