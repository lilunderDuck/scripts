// A very simple key-value store implementation, fork of https://github.com/TwiN/gdstore
package simpledb

import (
	"bufio"
	"fmt"
	"os"
	"strconv"
	"strings"
	"sync"
	"toast/duckutils/backend/common"
	"toast/duckutils/backend/debug"

	"github.com/elliotchance/orderedmap/v2"
)

type GDStore struct {
	// FilePath is the path to the file used to persist
	FilePath string

	// useBuffer lets the user define if GDStore should use a buffer, or write directly to the file.
	//
	// Writing to a buffer is much faster, but failure to close to the store (GDStore.Close()) will
	// result in a buffer that hasn't been flushed, meaning some entries may be lost.
	// You can manually flush the buffer by using GDStore.Flush().
	//
	// In contrast, writing to the file without a buffer is slower, but more reliable if your
	// application is prone to suddenly crashing
	//
	// Defaults to false
	useBuffer bool

	// persistence lets the user set whether to persist data to the file or not. Meant to be used for testing without
	// having to clean up the file.
	//
	// (default) If set to true, data is available both in-memory and persisted to the file found at FilePath.
	// If set to false, data is available only in-memory, and upon destruction, all data will be lost.
	//
	// Defaults to true
	persistence bool

	file   *os.File
	writer *bufio.Writer
	data   *orderedmap.OrderedMap[string, []byte]
	mux    sync.RWMutex
}

var internalDbPool = map[string]*GDStore{}

// New creates a new GDStore
func New(filePath string) *GDStore {
	if debug.IS_ENABLED {
		debug.InfoLabelf("gdstore", "opening %s", debug.FormatPath(filePath))
	}

	store := &GDStore{
		FilePath:    filePath,
		data:        orderedmap.NewOrderedMap[string, []byte](),
		persistence: true,
	}
	err := store.loadFromDisk()
	if err != nil {
		panic(err)
	}
	internalDbPool[filePath] = store
	return store
}

func GetInstanceOrElseOpen(filePath string) *GDStore {
	dbInstance, ok := internalDbPool[filePath]
	if !ok {
		if debug.IS_ENABLED {
			debug.WarnLabelf("gdstore", "database is not opened: %s, attempting to reopen...", debug.FormatPath(filePath))
		}
		dbInstance = New(filePath)
	}

	return dbInstance
}

func GetInstance(filePath string) *GDStore {
	return internalDbPool[filePath]
}

func CloseAll() {
	for _, activeDbInstance := range internalDbPool {
		delete(internalDbPool, activeDbInstance.FilePath)
	}
}

// WithBuffer sets GDStore's useBuffer parameter to the value passed as parameter
//
// The default value for useBuffer is false
func (store *GDStore) WithBuffer(useBuffer bool) *GDStore {
	store.useBuffer = useBuffer
	return store
}

// WithPersistence sets GDStore's persistence parameter to the value passed as parameter
//
// # The ability to set persistence to false is there mainly for testing purposes
//
// The default value for persistence is true
func (store *GDStore) WithPersistence(persistence bool) *GDStore {
	store.persistence = persistence
	return store
}

// Get returns the value of a key as well as a bool that indicates whether an entry exists for that key.
//
// The bool is particularly useful if you want to differentiate between a key that has a nil value, and a
// key that doesn't exist
func (store *GDStore) Get(key string) (value []byte, ok bool) {
	if debug.IS_ENABLED {
		debug.InfoLabelf("gdstore", "get value with key: %s", key)
	}

	store.mux.RLock()
	value, ok = store.data.Get(key)
	store.mux.RUnlock()
	return
}

func (store *GDStore) GetJSON[T any](key string) (*T, bool) {
	if debug.IS_ENABLED {
		debug.InfoLabelf("gdstore", "getting item with key %s as JSON format...", key)
	}

	rawValue, ok := store.GetString(key)
	if !ok {
		return nil, ok
	}

	out, err := common.ParseJsonString[*T](rawValue)
	if err != nil {
		if debug.IS_ENABLED {
			debug.ErrLabel("gdstore", err)
		}
		return nil, ok
	}

	return out, ok
}

// GetString does the same thing as Get, but converts the value to a string
func (store *GDStore) GetString(key string) (valueAsString string, ok bool) {
	if debug.IS_ENABLED {
		debug.InfoLabelf("gdstore", "get string with key: %s", key)
	}

	var value []byte
	value, ok = store.Get(key)
	if ok {
		valueAsString = string(value)
	}
	return
}

// GetInt does the same thing as Get, but converts the value to an int
func (store *GDStore) GetInt(key string) (valueAsInt int, ok bool, err error) {
	if debug.IS_ENABLED {
		debug.InfoLabelf("gdstore", "get int with key: %s", key)
	}

	var value string
	value, ok = store.GetString(key)
	if ok {
		valueAsInt, err = strconv.Atoi(value)
	}
	return
}

// Put creates an entry or updates the value of an existing key
func (store *GDStore) Put(key string, value []byte) error {
	if debug.IS_ENABLED {
		debug.InfoLabelf("gdstore", "set: %s = %.20s", key, value)
	}

	store.mux.Lock()
	defer store.mux.Unlock()
	store.data.Set(key, value)
	return store.appendEntryToFile(newEntry(ActionPut, key, value))
}

// PutAll creates or updates a map of entries
func (store *GDStore) PutAll(entries map[string][]byte) error {
	if debug.IS_ENABLED {
		debug.InfoLabelf("gdstore", "putting all values...")
	}

	store.mux.Lock()
	defer store.mux.Unlock()
	for key, value := range entries {
		store.data.Set(key, value)
	}
	return store.appendEntriesToFile(newBulkEntries(ActionPut, entries))
}

// Delete removes a key from the store
func (store *GDStore) Delete(key string) error {
	if debug.IS_ENABLED {
		debug.InfoLabelf("gdstore", "delete value with key: %s", key)
	}

	store.mux.Lock()
	defer store.mux.Unlock()
	didDelete := store.data.Delete(key)
	if !didDelete {
		return fmt.Errorf("failed to delete")
	}
	return store.appendEntryToFile(newEntry(ActionDelete, key, nil))
}

// Count returns the total number of entries in the store
func (store *GDStore) Count() int {
	store.mux.RLock()
	length := store.data.Len()
	store.mux.RUnlock()
	return length
}

// Keys returns a list of all keys
func (store *GDStore) Keys() []string {
	store.mux.RLock()
	defer store.mux.RUnlock()

	keys := store.data.Keys()

	copiedKeys := make([]string, len(keys))
	copy(copiedKeys, keys)
	return copiedKeys
}

// Values returns a list of all values
func (store *GDStore) Values() [][]byte {
	store.mux.RLock()
	values := make([][]byte, 0, store.data.Len())
	for el := store.data.Front(); el != nil; el = el.Next() {
		values = append(values, el.Value)
	}
	store.mux.RUnlock()
	return values
}

type PageResult[T any] struct {
	Data       []T  `json:"data"`
	Total      int  `json:"total"`
	Page       int  `json:"page"`
	PageSize   int  `json:"pageSize"`
	TotalPages int  `json:"totalPages"`
	HasNext    bool `json:"hasNext"`
}

func (store *GDStore) GetPage(page, pageSize int) PageResult[map[string]string] {
	store.mux.RLock()
	defer store.mux.RUnlock()

	total := store.data.Len()
	if page < 1 {
		page = 1
	}
	if pageSize < 1 {
		pageSize = 10
	}

	totalPages := (total + pageSize - 1) / pageSize
	if totalPages == 0 {
		totalPages = 1
	}

	offset := (page - 1) * pageSize
	items := make([]map[string]string, 0)

	if offset < total {
		i := 0
		for el := store.data.Front(); el != nil; el = el.Next() {
			if i >= offset && len(items) < pageSize {
				items = append(items, map[string]string{
					"key":   el.Key,
					"value": string(el.Value),
				})
			}
			i++
			if len(items) == pageSize {
				break
			}
		}
	}

	return PageResult[map[string]string]{
		Data:       items,
		Total:      total,
		Page:       page,
		PageSize:   pageSize,
		TotalPages: totalPages,
		HasNext:    page < totalPages,
	}
}

// GetPageKeys fetches a paginated slice of keys only
func (store *GDStore) GetPageKeys(page, pageSize int) PageResult[string] {
	store.mux.RLock()
	defer store.mux.RUnlock()

	keys := store.data.Keys()
	total := len(keys)

	if page < 1 {
		page = 1
	}
	if pageSize < 1 {
		pageSize = 10
	}

	totalPages := (total + pageSize - 1) / pageSize
	if totalPages == 0 {
		totalPages = 1
	}

	start := (page - 1) * pageSize
	if start > total {
		start = total
	}

	end := start + pageSize
	if end > total {
		end = total
	}

	pageKeys := make([]string, end-start)
	copy(pageKeys, keys[start:end])

	return PageResult[string]{
		Data:       pageKeys,
		Total:      total,
		Page:       page,
		PageSize:   pageSize,
		TotalPages: totalPages,
		HasNext:    page < totalPages,
	}
}

func (store *GDStore) GetValuesAsStringFast() string {
	if debug.IS_ENABLED {
		debug.InfoLabelf("gdstore", "fast getting all items...")
	}

	first := true
	var builder strings.Builder
	builder.WriteString("[")
	// db.Values() return [][]byte, so we can't just slap a json.Unmarshal() here...
	for _, rawEntry := range store.Values() {
		if !first {
			builder.WriteString(",")
		}
		builder.WriteString(string(rawEntry))
		first = false
	}
	builder.WriteString("]")
	valStr := builder.String()
	if debug.IS_ENABLED {
		debug.InfoLabelf("gdstore", "all value: %s", valStr)
	}

	return valStr
}

func (store *GDStore) GetValuesAsJSON[T any]() ([]T, error) {
	if debug.IS_ENABLED {
		debug.InfoLabelf("gdstore", "getting all items as JSON...")
	}

	allValueAsString := store.GetValuesAsStringFast()
	out, err := common.ParseJsonString[[]T](allValueAsString)
	if err != nil {
		return nil, err
	}

	return out, nil
}
