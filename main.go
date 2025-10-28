package main

import (
	"context"
	"html/template"
	"log"
	"net/http"
	"os"
	"os/signal"
	"time"
)

var homeTmpl = template.Must(template.New("home").Parse(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>{{.Title}}</title>
  <style>
	body { font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial; margin: 0; padding: 48px; background:#f7fafc; color:#111827; }
	.container { max-width: 900px; margin: 0 auto; background: #fff; padding: 32px; border-radius: 8px; box-shadow: 0 6px 18px rgba(15,23,42,0.08); }
	h1 { margin: 0 0 8px 0; font-size: 28px; }
	p { margin: 0 0 16px 0; color: #374151; }
	.meta { color: #6b7280; font-size: 13px; }
	a.button { display:inline-block; margin-top:12px; padding:8px 14px; background:#2563eb; color:#fff; text-decoration:none; border-radius:6px; }
  </style>
</head>
<body>
  <div class="container">
	<h1>{{.Title}}</h1>
	<p>{{.Message}}</p>
	<p class="meta">Built with Go. Server time: {{.Now}}</p>
	<a class="button" href="/about">About</a>
  </div>
</body>
</html>`))

type Page struct {
	Title   string
	Message string
	Now     string
}

func homeHandler(w http.ResponseWriter, r *http.Request) {
	data := Page{
		Title:   "Welcome to My Go App",
		Message: "This is the home page. Replace this content with your app's introduction.",
		Now:     time.Now().Format(time.RFC1123),
	}
	if err := homeTmpl.Execute(w, data); err != nil {
		http.Error(w, "failed to render page", http.StatusInternalServerError)
	}
}

func main() {
	mux := http.NewServeMux()
	mux.HandleFunc("/", homeHandler)

	srv := &http.Server{
		Addr:    ":8080",
		Handler: mux,
	}

	// start server
	go func() {
		log.Printf("starting server on %s", srv.Addr)
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("listen: %v", err)
		}
	}()

	// graceful shutdown on interrupt
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, os.Interrupt)
	<-quit
	log.Println("shutting down server...")

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	if err := srv.Shutdown(ctx); err != nil {
		log.Fatalf("server forced to shutdown: %v", err)
	}
	log.Println("server stopped")
}
