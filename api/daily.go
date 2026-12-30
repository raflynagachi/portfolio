package handler

import (
	"net/http"

	"github.com/raflynagachi/portfolio/server"
)

// Daily answers /api/daily. Vercel calls it once a day; see "crons" in vercel.json.
func Daily(w http.ResponseWriter, r *http.Request) {
	server.FromEnv().Daily(w, r)
}
