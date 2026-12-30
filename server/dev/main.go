// Command dev serves /api on this computer; the Vite dev server passes those requests on to it. Start it with `npm run dev:api`.
package main

import (
	"io"
	"log"
	"net/http"

	"github.com/raflynagachi/portfolio/server"
)

func main() {
	s := server.FromEnv()
	// Emails are printed here instead of sent.
	s.ResendURL, s.ResendKey, s.MessagesTo = "http://localhost:3001", "local", "naga@example.com"
	http.HandleFunc("/emails", func(_ http.ResponseWriter, r *http.Request) {
		body, _ := io.ReadAll(r.Body)
		log.Printf("email: %s", body)
	})
	http.HandleFunc("/api/messages", s.Messages)
	http.HandleFunc("/api/thumbs-up", s.ThumbsUp)
	http.HandleFunc("/api/daily", s.Daily)
	log.Print("serving /api on http://localhost:3001")
	log.Fatal(http.ListenAndServe("localhost:3001", nil))
}
