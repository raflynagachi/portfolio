// Package handler holds the site's Vercel Functions, one per file. The work happens in server/.
package handler

import (
	"net/http"

	"github.com/raflynagachi/portfolio/server"
)

// ThumbsUp answers /api/thumbs-up.
func ThumbsUp(w http.ResponseWriter, r *http.Request) {
	server.FromEnv().ThumbsUp(w, r)
}
