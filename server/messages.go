package server

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"net/mail"
	"strings"
	"unicode"
	"unicode/utf8"
)

// The address only sends; nobody reads mail sent to it.
const sender = "raflynagachi.id <site@raflynagachi.id>"

// Message is what a visitor wrote on /say-hi.
type Message struct {
	ID    string `json:"id"`
	Name  string `json:"name"`
	Email string `json:"email"`
	Body  string `json:"body"`
}

func (m Message) valid() bool {
	address, err := mail.ParseAddress(m.Email)
	return fits(m.Name, 100) && oneLine(m.Name) &&
		err == nil && address.Address == m.Email && len(m.Email) <= 254 && oneLine(m.Email) &&
		fits(m.Body, 5000) && !strings.ContainsRune(m.Body, 0)
}

func fits(text string, limit int) bool { return text != "" && utf8.RuneCountInString(text) <= limit }

func oneLine(text string) bool { return !strings.ContainsFunc(text, unicode.IsControl) }

func (s Server) canEmail() bool { return s.ResendKey != "" && s.MessagesTo != "" }

// Messages saves a visitor's message and emails it to Naga.
func (s Server) Messages(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		w.Header().Set("Allow", "POST")
		fail(w, http.StatusMethodNotAllowed)
		return
	}
	if !s.ready() || !s.canEmail() {
		fail(w, http.StatusServiceUnavailable)
		return
	}
	var in struct {
		Message
		Extra string `json:"extra"`
	}
	if !readJSON(w, r, &in) {
		return
	}
	// People can't see this field. A bot that filled it in is told that all went well.
	if in.Extra != "" {
		writeJSON(w, map[string]bool{"ok": true})
		return
	}
	m := Message{Name: strings.TrimSpace(in.Name), Email: strings.TrimSpace(in.Email), Body: strings.TrimSpace(in.Body)}
	if !m.valid() {
		fail(w, http.StatusBadRequest)
		return
	}
	var id *string
	err := s.call(r.Context(), "save_message", map[string]string{
		"name": m.Name, "email": m.Email, "body": m.Body, "ip": s.scrambledIP(r),
	}, &id)
	if err != nil {
		log.Print(err)
		fail(w, http.StatusBadGateway)
		return
	}
	if id == nil {
		fail(w, http.StatusTooManyRequests)
		return
	}
	// It is saved, so the visitor is done even when the email fails. The daily job tries that again.
	m.ID = *id
	if err := s.email(r.Context(), m); err != nil {
		log.Print(err)
	}
	w.Header().Set("Cache-Control", "no-store")
	writeJSON(w, map[string]bool{"ok": true})
}

// email sends the message to Naga, whose reply goes to the visitor, and notes that it went out.
func (s Server) email(ctx context.Context, m Message) error {
	body, err := json.Marshal(map[string]any{
		"from":     sender,
		"to":       []string{s.MessagesTo},
		"reply_to": m.Email,
		"subject":  "Message from " + m.Name,
		"text":     fmt.Sprintf("%s\n\n%s\n%s", m.Body, m.Name, m.Email),
	})
	if err != nil {
		return err
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, s.ResendURL+"/emails", bytes.NewReader(body))
	if err != nil {
		return err
	}
	req.Header.Set("Authorization", "Bearer "+s.ResendKey)
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Idempotency-Key", m.ID) // Trying again never sends it twice.
	res, err := client.Do(req)
	if err != nil {
		return err
	}
	defer res.Body.Close()
	if res.StatusCode >= 300 {
		detail, _ := io.ReadAll(io.LimitReader(res.Body, 500))
		return fmt.Errorf("email: %s: %s", res.Status, detail)
	}
	return s.call(ctx, "message_emailed", map[string]string{"message": m.ID}, nil)
}

// emailAgain sends the messages whose email failed earlier.
func (s Server) emailAgain(ctx context.Context) error {
	var waiting []Message
	if err := s.call(ctx, "messages_to_email", struct{}{}, &waiting); err != nil {
		return err
	}
	for _, m := range waiting {
		if err := s.email(ctx, m); err != nil {
			return err
		}
	}
	return nil
}
