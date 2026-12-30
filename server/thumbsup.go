package server

import (
	"log"
	"net/http"
	"regexp"
)

// A smaller count stays private: "1" looks worse than nothing.
const minShown = 10

const maxSubjects = 50

var (
	subjectShape = regexp.MustCompile(`^(project|post)/[a-z0-9-]{1,100}$`)
	uuidShape    = regexp.MustCompile(`^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$`)
)

func shown(count int) int {
	if count < minShown {
		return 0
	}
	return count
}

// ThumbsUp reads counts (GET ?subject=project/x&subject=post/y) and gives or takes back a thumbs up (POST).
func (s Server) ThumbsUp(w http.ResponseWriter, r *http.Request) {
	if !s.ready() {
		fail(w, http.StatusServiceUnavailable)
		return
	}
	switch r.Method {
	case http.MethodGet:
		s.countThumbsUp(w, r)
	case http.MethodPost:
		s.setThumbsUp(w, r)
	default:
		w.Header().Set("Allow", "GET, POST")
		fail(w, http.StatusMethodNotAllowed)
	}
}

func (s Server) countThumbsUp(w http.ResponseWriter, r *http.Request) {
	subjects := r.URL.Query()["subject"]
	if len(subjects) == 0 || len(subjects) > maxSubjects {
		fail(w, http.StatusBadRequest)
		return
	}
	for _, subject := range subjects {
		if !subjectShape.MatchString(subject) {
			fail(w, http.StatusBadRequest)
			return
		}
	}
	var rows []struct {
		Subject string
		Count   int
	}
	if err := s.call(r.Context(), "count_thumbs_up", map[string]any{"subjects": subjects}, &rows); err != nil {
		log.Print(err)
		fail(w, http.StatusBadGateway)
		return
	}
	counts := map[string]int{}
	for _, row := range rows {
		if shown(row.Count) > 0 {
			counts[row.Subject] = row.Count
		}
	}
	w.Header().Set("Cache-Control", "public, max-age=0, s-maxage=60")
	writeJSON(w, map[string]any{"counts": counts})
}

func (s Server) setThumbsUp(w http.ResponseWriter, r *http.Request) {
	var in struct {
		Subject string `json:"subject"`
		Visitor string `json:"visitor"`
		Given   bool   `json:"given"`
	}
	if !readJSON(w, r, &in) {
		return
	}
	if !subjectShape.MatchString(in.Subject) || !uuidShape.MatchString(in.Visitor) {
		fail(w, http.StatusBadRequest)
		return
	}
	var count *int
	err := s.call(r.Context(), "set_thumbs_up", map[string]any{
		"subject": in.Subject, "visitor": in.Visitor, "given": in.Given, "ip": s.scrambledIP(r),
	}, &count)
	switch {
	case err != nil:
		log.Print(err)
		fail(w, http.StatusBadGateway)
	case count == nil:
		fail(w, http.StatusTooManyRequests)
	default:
		w.Header().Set("Cache-Control", "no-store")
		writeJSON(w, map[string]int{"count": shown(*count)})
	}
}
