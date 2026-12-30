package server

import (
	"crypto/subtle"
	"log"
	"net/http"
)

// Supabase pauses a free project after a week without "a few user requests to the database each day".
const wakeUpCalls = 5

// Daily deletes what is too old to keep, keeps the database awake and sends emails that failed before.
func (s Server) Daily(w http.ResponseWriter, r *http.Request) {
	want := "Bearer " + s.CronSecret
	if s.CronSecret == "" || subtle.ConstantTimeCompare([]byte(r.Header.Get("Authorization")), []byte(want)) != 1 {
		fail(w, http.StatusUnauthorized)
		return
	}
	if !s.ready() {
		fail(w, http.StatusServiceUnavailable)
		return
	}
	for range wakeUpCalls {
		if err := s.call(r.Context(), "clean_up", struct{}{}, nil); err != nil {
			log.Print(err)
			fail(w, http.StatusBadGateway)
			return
		}
	}
	if s.canEmail() {
		if err := s.emailAgain(r.Context()); err != nil {
			log.Print(err)
			fail(w, http.StatusBadGateway)
			return
		}
	}
	w.Header().Set("Cache-Control", "no-store")
	writeJSON(w, map[string]bool{"ok": true})
}
