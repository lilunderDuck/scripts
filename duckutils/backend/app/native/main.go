package native

import (
	"toast/duckutils/backend/carriage"
)

// Register all functions that needs OS functionalities.
func Register(windowHandle uintptr) {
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
