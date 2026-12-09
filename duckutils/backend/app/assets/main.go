package assets

import (
	"net/http"
	"path/filepath"
	"toast/duckutils/backend/carriage"
	"toast/duckutils/backend/common"
)

func Register() {
	execDir := common.GetCurrentExecDir()
	carriage.Register("/local-assets/{anything...}", func(res http.ResponseWriter, req *http.Request) {
		serveFile(res, req, filepath.Join(execDir, "data", req.PathValue("anything")))
	})

	carriage.Register("/preview", func(res http.ResponseWriter, req *http.Request) {
		requestedFile := req.URL.Query().Get("path")
		// ... maybe I should code a path filter here ...
		// you don't want a random app like this one to randomly access places
		// like System32, AppData, ... right?
		serveFile(res, req, requestedFile)
	})
}

func serveFile(res http.ResponseWriter, req *http.Request, filePath string) {
	res.Header().Set("Access-Control-Allow-Origin", "*")
	http.ServeFile(res, req, filePath)
}
