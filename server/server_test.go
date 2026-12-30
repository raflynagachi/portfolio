package server

import (
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

const visitor = "3f0c1f9e-8a51-4b8e-9d3a-0a4b6f1f2c11"

// fakeSupabase answers every database call with the same JSON, and remembers the calls.
func fakeSupabase(t *testing.T, status int, answer string) (Server, *[]string) {
	t.Helper()
	calls := []string{}
	db := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("apikey") != "key" {
			t.Error("the key is missing")
		}
		body, _ := io.ReadAll(r.Body)
		calls = append(calls, strings.TrimPrefix(r.URL.Path, "/rest/v1/rpc/")+" "+string(body))
		w.WriteHeader(status)
		io.WriteString(w, answer)
	}))
	t.Cleanup(db.Close)
	return Server{SupabaseURL: db.URL, SupabaseKey: "key", CronSecret: "secret"}, &calls
}

func post(body string) *http.Request {
	r := httptest.NewRequest("POST", "/api/thumbs-up", strings.NewReader(body))
	r.Header.Set("Content-Type", "application/json")
	r.Header.Set("X-Real-Ip", "203.0.113.7")
	return r
}

func give(subject string) string {
	return `{"subject":"` + subject + `","visitor":"` + visitor + `","given":true}`
}

func TestSmallCountsStayPrivate(t *testing.T) {
	s, _ := fakeSupabase(t, 200, `[{"subject":"project/a","count":9},{"subject":"post/b","count":10}]`)
	w := httptest.NewRecorder()
	s.ThumbsUp(w, httptest.NewRequest("GET", "/api/thumbs-up?subject=project/a&subject=post/b", nil))
	if got := strings.TrimSpace(w.Body.String()); got != `{"counts":{"post/b":10}}` {
		t.Errorf("got %s", got)
	}
	for answer, want := range map[string]string{"9": `{"count":0}`, "10": `{"count":10}`} {
		s, _ := fakeSupabase(t, 200, answer)
		w := httptest.NewRecorder()
		s.ThumbsUp(w, post(give("project/a")))
		if got := strings.TrimSpace(w.Body.String()); got != want {
			t.Errorf("count %s: got %s, want %s", answer, got, want)
		}
	}
}

func TestTheAddressIsScrambled(t *testing.T) {
	s, calls := fakeSupabase(t, 200, "1")
	s.ThumbsUp(httptest.NewRecorder(), post(give("project/a")))
	if len(*calls) != 1 || strings.Contains((*calls)[0], "203.0.113.7") {
		t.Fatalf("calls: %v", *calls)
	}
	var sent struct{ IP string }
	json.Unmarshal([]byte(strings.TrimPrefix((*calls)[0], "set_thumbs_up ")), &sent)
	if len(sent.IP) != 64 {
		t.Errorf("ip = %q", sent.IP)
	}
}

func TestAnswers(t *testing.T) {
	plain := post(give("project/a"))
	plain.Header.Set("Content-Type", "text/plain")
	cron := httptest.NewRequest("GET", "/api/daily", nil)
	cron.Header.Set("Authorization", "Bearer secret")

	for name, test := range map[string]struct {
		status int
		answer string
		path   func(Server) http.HandlerFunc
		r      *http.Request
		want   int
	}{
		"too many attempts":   {200, "null", thumbsUp, post(give("project/a")), 429},
		"database down":       {500, "", thumbsUp, post(give("project/a")), 502},
		"unknown subject":     {200, "1", thumbsUp, post(give("page/a")), 400},
		"not a visitor id":    {200, "1", thumbsUp, post(`{"subject":"project/a","visitor":"x"}`), 400},
		"not JSON":            {200, "1", thumbsUp, post("{"), 400},
		"form from elsewhere": {200, "1", thumbsUp, plain, 415},
		"no subject":          {200, "[]", thumbsUp, httptest.NewRequest("GET", "/api/thumbs-up", nil), 400},
		"other method":        {200, "1", thumbsUp, httptest.NewRequest("DELETE", "/api/thumbs-up", nil), 405},
		"daily":               {204, "", daily, cron, 200},
		"daily by a stranger": {204, "", daily, httptest.NewRequest("GET", "/api/daily", nil), 401},
	} {
		s, _ := fakeSupabase(t, test.status, test.answer)
		w := httptest.NewRecorder()
		test.path(s)(w, test.r)
		if w.Code != test.want {
			t.Errorf("%s: got %d, want %d", name, w.Code, test.want)
		}
	}
}

func TestWithoutSettings(t *testing.T) {
	w := httptest.NewRecorder()
	Server{}.ThumbsUp(w, httptest.NewRequest("GET", "/api/thumbs-up?subject=project/a", nil))
	if w.Code != 503 {
		t.Errorf("thumbs up: got %d", w.Code)
	}
	w = httptest.NewRecorder()
	r := httptest.NewRequest("GET", "/api/daily", nil)
	r.Header.Set("Authorization", "Bearer ")
	Server{}.Daily(w, r)
	if w.Code != 401 {
		t.Errorf("daily with an empty secret: got %d", w.Code)
	}
}

func thumbsUp(s Server) http.HandlerFunc { return s.ThumbsUp }
func daily(s Server) http.HandlerFunc    { return s.Daily }

// withEmail adds a fake Resend that answers with status, and remembers the emails.
func withEmail(t *testing.T, s Server, status int) (Server, *[]string) {
	t.Helper()
	emails := []string{}
	resend := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		body, _ := io.ReadAll(r.Body)
		emails = append(emails, r.Header.Get("Idempotency-Key")+" "+string(body))
		w.WriteHeader(status)
	}))
	t.Cleanup(resend.Close)
	s.ResendURL, s.ResendKey, s.MessagesTo = resend.URL, "resend", "naga@example.com"
	return s, &emails
}

const hello = `{"name":"Sari","email":"sari@example.com","body":"Hello"}`

func TestAMessageIsSavedAndEmailed(t *testing.T) {
	s, calls := fakeSupabase(t, 200, `"id-1"`)
	s, emails := withEmail(t, s, 200)
	w := httptest.NewRecorder()
	s.Messages(w, post(hello))
	if w.Code != 200 || len(*emails) != 1 || len(*calls) != 2 {
		t.Fatalf("got %d, emails %v, calls %v", w.Code, *emails, *calls)
	}
	for _, part := range []string{"id-1 ", `"reply_to":"sari@example.com"`, `"to":["naga@example.com"]`, "Hello"} {
		if !strings.Contains((*emails)[0], part) {
			t.Errorf("%s is missing from %s", part, (*emails)[0])
		}
	}
	if !strings.HasPrefix((*calls)[1], "message_emailed ") {
		t.Errorf("calls: %v", *calls)
	}
}

func TestAFailedEmailDoesNotFailTheVisitor(t *testing.T) {
	s, calls := fakeSupabase(t, 200, `"id-1"`)
	s, _ = withEmail(t, s, 500)
	w := httptest.NewRecorder()
	s.Messages(w, post(hello))
	if w.Code != 200 || len(*calls) != 1 {
		t.Errorf("got %d, calls %v; it must stay marked as not emailed", w.Code, *calls)
	}
}

func TestMessageAnswers(t *testing.T) {
	for name, test := range map[string]struct {
		answer, body string
		want, calls  int
	}{
		"too many attempts": {"null", hello, 429, 1},
		"a bot":             {`"id"`, `{"name":"x","email":"x@example.com","body":"x","extra":"x"}`, 200, 0},
		"no name":           {`"id"`, `{"name":" ","email":"x@example.com","body":"x"}`, 400, 0},
		"no email":          {`"id"`, `{"name":"x","email":"x","body":"x"}`, 400, 0},
		"two emails":        {`"id"`, `{"name":"x","email":"a@example.com, b@example.com","body":"x"}`, 400, 0},
		"email with a name": {`"id"`, `{"name":"x","email":"A <a@example.com>","body":"x"}`, 400, 0},
		"name on two lines": {`"id"`, `{"name":"x\ny","email":"a@example.com","body":"x"}`, 400, 0},
		"too long":          {`"id"`, `{"name":"x","email":"a@example.com","body":"` + strings.Repeat("x", 5001) + `"}`, 400, 0},
	} {
		s, calls := fakeSupabase(t, 200, test.answer)
		s, emails := withEmail(t, s, 200)
		w := httptest.NewRecorder()
		s.Messages(w, post(test.body))
		if w.Code != test.want || len(*calls) != test.calls || len(*emails) != 0 {
			t.Errorf("%s: got %d, calls %v, emails %v", name, w.Code, *calls, *emails)
		}
	}
	s, _ := fakeSupabase(t, 200, "")
	w := httptest.NewRecorder()
	s.Messages(w, post(hello))
	if w.Code != 503 {
		t.Errorf("without email settings: got %d", w.Code)
	}
}
