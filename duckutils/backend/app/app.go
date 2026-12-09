package core

import (
	"embed"
	"io/fs"
	"net/http"
	"syscall"
	"toast/duckutils/backend/assets"
	"toast/duckutils/backend/carriage"
	"toast/duckutils/backend/debug"
	"toast/duckutils/backend/heartbeed"
)

type BrowserApp struct {
	assetsServer        assets.Server
	heartbeat           heartbeed.Instance
	browserWindowHandle uintptr
}

func NewApp(appName string) *BrowserApp {
	return &BrowserApp{
		assetsServer: assets.Server{
			Dll:     syscall.NewLazyDLL("libquackity_packet_loss_sim.dll"),
			AppName: appName,
		},
		heartbeat:           heartbeed.New(),
		browserWindowHandle: getBrowserWindowHandle(),
	}
}

func (this *BrowserApp) Init(appAssets embed.FS, subDirectory string, appLocalhostUrl string) {
	this.assetsServer.MustOpen()

	publicFS, err := fs.Sub(appAssets, subDirectory)
	if err != nil {
		panic(err)
	}

	// native.RegisterNativeDialogPickerCalls(this.browserWindowHandle)

	if !debug.IS_ENABLED {
		http.Handle("/", http.FileServer(
			http.FS(publicFS),
		))

		this.heartbeat.RegisterRouteAndStart(this.assetsServer.Close)

		OpenBrowser(200, appLocalhostUrl)
	}
}

func (this *BrowserApp) Start(port string) {
	serverInstance := carriage.CreateServer(port)
	carriage.StartServer(serverInstance)
}
