package app

import (
	"fmt"
	"os/exec"
	"runtime"
	"toast/duckutils/backend/carriage"
	"toast/duckutils/backend/debug"

	"github.com/ncruces/zenity"
)

type OpenFileDialogParam struct {
	Title  string                    `json:"title"`
	Filter []OpenDialogFilterOptions `json:"filter,omitempty"`
}

type OpenDialogFilterOptions struct {
	Name     string   `json:"name"`
	Patterns []string `json:"patterns"`
}

func OpenFileDialog(options *OpenFileDialogParam, windowHandle uintptr) (string, error) {
	fileFilters := zenity.FileFilters{}
	for i := 0; i < len(options.Filter); i++ {
		value := options.Filter[i]
		fileFilters = append(fileFilters, zenity.FileFilter{
			Name:     value.Name,
			Patterns: value.Patterns,
		})
	}

	filePath, err := zenity.SelectFile(
		zenity.Title(options.Title),
		fileFilters,
		zenity.Attach(windowHandle),
	)

	if err != nil {
		if err == zenity.ErrCanceled {
			return "", nil
		}

		return "", err
	}

	return filePath, nil
}

func OpenExplorer(path string) error {
	if debug.IS_ENABLED {
		debug.InfoLabelf("explorer", "opening %s", debug.FormatPath(path))
	}
	var cmd *exec.Cmd

	switch runtime.GOOS {
	case "windows":
		cmd = exec.Command("powershell", "ii", path)
	case "darwin":
		cmd = exec.Command("open", "-R", path)
	case "linux":
		cmd = exec.Command("xdg-open", path)
	default:
		return fmt.Errorf("unsupported platform: %s", runtime.GOOS)
	}

	return cmd.Run()
}

// Register all functions that needs OS functionalities.
func registerFileDialogFn(windowHandle uintptr) {
	carriage.JSON2String("openFileDialog", func(options *OpenFileDialogParam) (string, error) {
		filePath, err := OpenFileDialog(options, windowHandle)
		if err != nil {
			return "", err
		}

		return filePath, nil
	})

	carriage.String2None("showFileInExplorer", func(fileOrFolderPath string) error {
		return OpenExplorer(fileOrFolderPath)
	})
}
