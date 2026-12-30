// Package server is what runs behind the site's /api addresses. It keeps its data in Supabase.
package server

import (
	"bytes"
	"context"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"strings"
	"time"
)

const maxBody = 64 << 10

// Server answers the requests. Without a database it answers 503, and the pages hide what needs one.
type Server struct {
	SupabaseURL string
	SupabaseKey string
	CronSecret  string
	ResendURL   string
	ResendKey   string
	MessagesTo  string
}

var client = &http.Client{Timeout: 8 * time.Second}

// FromEnv reads the settings. On Vercel only the live site has them, so previews never touch real data.
func FromEnv() Server {
	return Server{
		SupabaseURL: strings.TrimRight(os.Getenv("SUPABASE_URL"), "/"),
		SupabaseKey: os.Getenv("SUPABASE_SECRET_KEY"),
		CronSecret:  os.Getenv("CRON_SECRET"),
		ResendURL:   "https://api.resend.com",
		ResendKey:   os.Getenv("RESEND_API_KEY"),
		MessagesTo:  os.Getenv("MESSAGES_TO"),
	}
}

func (s Server) ready() bool { return s.SupabaseURL != "" && s.SupabaseKey != "" }

// call runs a database function and decodes its answer into result, unless that is nil.
func (s Server) call(ctx context.Context, function string, args, result any) error {
	body, err := json.Marshal(args)
	if err != nil {
		return err
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, s.SupabaseURL+"/rest/v1/rpc/"+function, bytes.NewReader(body))
	if err != nil {
		return err
	}
	req.Header.Set("apikey", s.SupabaseKey)
	req.Header.Set("Content-Type", "application/json")
	res, err := client.Do(req)
	if err != nil {
		return err
	}
	defer res.Body.Close()
	if res.StatusCode >= 300 {
		detail, _ := io.ReadAll(io.LimitReader(res.Body, 500))
		return fmt.Errorf("%s: %s: %s", function, res.Status, detail)
	}
	if result == nil {
		return nil
	}
	return json.NewDecoder(res.Body).Decode(result)
}

// scrambledIP tells visitors apart without keeping their address.
func (s Server) scrambledIP(r *http.Request) string {
	mac := hmac.New(sha256.New, []byte(s.SupabaseKey))
	mac.Write([]byte(r.Header.Get("X-Real-Ip"))) // Vercel sets it; visitors can't.
	return hex.EncodeToString(mac.Sum(nil))
}

// readJSON accepts only JSON. Other sites can't make a visitor's browser send that here without asking first.
func readJSON(w http.ResponseWriter, r *http.Request, into any) bool {
	if kind, _, _ := strings.Cut(r.Header.Get("Content-Type"), ";"); strings.TrimSpace(kind) != "application/json" {
		fail(w, http.StatusUnsupportedMediaType)
		return false
	}
	if json.NewDecoder(http.MaxBytesReader(w, r.Body, maxBody)).Decode(into) != nil {
		fail(w, http.StatusBadRequest)
		return false
	}
	return true
}

func writeJSON(w http.ResponseWriter, value any) {
	w.Header().Set("Content-Type", "application/json")
	if err := json.NewEncoder(w).Encode(value); err != nil {
		log.Print(err)
	}
}

func fail(w http.ResponseWriter, status int) {
	w.Header().Set("Cache-Control", "no-store")
	http.Error(w, http.StatusText(status), status)
}
