package core

import (
	"embed"
	"io/fs"
	"net/http"
	"toast/duckutils/backend/assets"
	"toast/duckutils/backend/carriage"
	"toast/duckutils/backend/debug"
	"toast/duckutils/backend/heartbeed"
)

type BrowserApp struct {
	heartbeat           heartbeed.Instance
	browserWindowHandle uintptr
}

func NewApp(appName string) *BrowserApp {
	return &BrowserApp{
		heartbeat:           heartbeed.New(),
		browserWindowHandle: getBrowserWindowHandle(),
	}
}

func (this *BrowserApp) Init(appAssets embed.FS, subDirectory string, appLocalhostUrl string) {
	publicFS, err := fs.Sub(appAssets, subDirectory)
	if err != nil {
		panic(err)
	}

	// native.RegisterNativeDialogPickerCalls(this.browserWindowHandle)

	if !debug.IS_ENABLED {
		http.Handle("/", http.FileServer(
			http.FS(publicFS),
		))

		OpenBrowser(200, appLocalhostUrl)
	}
}

func (this *BrowserApp) Start(port string) {
	serverInstance := carriage.CreateServer(port)
	assets.Register()
	carriage.StartServer(serverInstance)
}
