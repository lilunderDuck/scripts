package app

import (
	"toast/duckutils/backend/carriage"
	"toast/duckutils/backend/simpledb"
)

type storageSetParam struct {
	Key   string `json:"key"`
	Value string `json:"value"`
}

func registerStorageFn(dataPath string) {
	appStorage := simpledb.New(dataPath + "/storage.db")

	carriage.String2String("storageGet", func(key string) (string, error) {
		value, ok := appStorage.GetString(key)
		if !ok {
			return "null", nil
		}

		return value, nil
	})

	carriage.JSON2None("storageSet", func(data *storageSetParam) error {
		return appStorage.Put(data.Key, []byte(data.Value))
	})

	carriage.String2None("storageDelete", func(key string) error {
		return appStorage.Delete(key)
	})
}
