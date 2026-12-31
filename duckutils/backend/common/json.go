package common

import (
	"encoding/json"
	"os"
	"toast/duckutils/backend/debug"
)

func ParseJson[T any](jsonByteData []byte) (T, error) {
	var out T
	err := json.Unmarshal(jsonByteData, &out)
	return out, err
}

func ParseJsonString[T any](jsonString string) (T, error) {
	var out T
	err := json.Unmarshal([]byte(jsonString), &out)
	return out, err
}

func StringifyJson(anyJson any) string {
	rawData, err := json.Marshal(anyJson)
	if err != nil {
		panic("Not a json data")
	}

	return string(rawData)
}

func WriteJsonFile(path string, anyJson any) error {
	if debug.IS_ENABLED {
		debug.InfoLabelf("json", "writing file to %s", path)
	}

	rawData, err := json.Marshal(anyJson)
	if err != nil {
		return err
	}

	return os.WriteFile(path, rawData, 0667)
}

func ReadJsonFile[T any](path string) (T, error) {
	if debug.IS_ENABLED {
		debug.InfoLabelf("json", "reading file at %s", path)
	}

	dataInDisk, err := os.ReadFile(path)
	var dummy T
	if err != nil {
		return dummy, err
	}

	return ParseJson[T](dataInDisk)
}
