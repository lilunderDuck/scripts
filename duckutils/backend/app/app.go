package app

import (
	"embed"
	"fmt"
	"io/fs"
	"net/http"
	"path/filepath"
	"toast/duckutils/backend/app/assets"
	"toast/duckutils/backend/app/heartbeed"
	"toast/duckutils/backend/carriage"
	"toast/duckutils/backend/common"
	"toast/duckutils/backend/debug"
)

type BrowserApp struct {
	DataFolderPath string
	appName        string
	// Just to track if you've closed the browser tab.
	heartbeat heartbeed.Instance
	// The browser window handle, this is used for "attaching" the file dialog
	// into the browser itself.
	browserWindowHandle uintptr
}

func NewApp(appName string) *BrowserApp {
	return &BrowserApp{
		heartbeat:           heartbeed.New(),
		browserWindowHandle: getBrowserWindowHandle(),
		appName:             appName,
		DataFolderPath:      filepath.Join(common.GetCurrentExecDir(), "data", appName),
	}
}

func (this *BrowserApp) Init(appAssets embed.FS, subDirectory string) {
	publicFS, err := fs.Sub(appAssets, subDirectory)
	if err != nil {
		panic(err)
	}

	if !debug.IS_ENABLED {
		http.Handle("/", http.FileServer(
			http.FS(publicFS),
		))
	}
}

func (this *BrowserApp) Start(port string) {
	serverInstance := carriage.CreateServer(port)
	assets.Register()

	registerFileDialogFn(this.browserWindowHandle)
	registerStorageFn(this.DataFolderPath)

	if !debug.IS_ENABLED {
		OpenBrowser(200, fmt.Sprintf("http://localhost%s", port))
	}

	carriage.StartServer(serverInstance)
}
