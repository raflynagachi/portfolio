// Command dev serves /api on this computer; the Vite dev server passes those requests on to it. Start it with `npm run dev:api`.
package main

import (
	"log"
	"net/http"

	"github.com/raflynagachi/portfolio/server"
)

func main() {
	s := server.FromEnv()
	http.HandleFunc("/api/thumbs-up", s.ThumbsUp)
	http.HandleFunc("/api/daily", s.Daily)
	log.Print("serving /api on http://localhost:3001")
	log.Fatal(http.ListenAndServe("localhost:3001", nil))
}
