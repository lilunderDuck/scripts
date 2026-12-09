package core

import (
	"embed"
	"io/fs"
	"net/http"
	"toast/duckutils/backend/app/assets"
	"toast/duckutils/backend/app/heartbeed"
	"toast/duckutils/backend/app/native"
	"toast/duckutils/backend/carriage"
	"toast/duckutils/backend/debug"
)

type BrowserApp struct {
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
	native.Register(this.browserWindowHandle)
	carriage.StartServer(serverInstance)
}
