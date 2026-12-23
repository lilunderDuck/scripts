// Provide some helper functions to register function so that the frontend can call
// them by a POST request.
package carriage

import (
	"fmt"
	"net/http"
)

const FN_ROUTE_NAME = "/teleporter/"

func isPostRequest(res http.ResponseWriter, req *http.Request) bool {
	if req.Method != "POST" {
		ResponseInText(res, http.StatusMethodNotAllowed, fmt.Sprintf("the duck ritual requires a POST request, but you just send a %s request", req.Method))
		return false
	}

	return true
}

// A function that takes JSON as input value and returns another JSON as output
func JSON2JSON[Data any, ReturnValue any](
	name string,
	handler func(data *Data) (ReturnValue, error),
) {
	Register(FN_ROUTE_NAME+name, func(res http.ResponseWriter, req *http.Request) {
		if !isPostRequest(res, req) {
			return
		}

		requestData, err := ReadRequestInJson[Data](req)
		if err != nil {
			ResponseInText(res, http.StatusBadRequest, fmt.Sprintf("the duck ritual cannot parse the incoming data so it can pass it to %s: %v", name, err))
			return
		}

		returnVal, err := handler(requestData)
		if err != nil {
			ResponseInText(res, http.StatusInternalServerError, fmt.Sprintf("duck has exploded while doing the duck ritual: %v", err))
			return
		}

		ResponseInJson(res, http.StatusOK, returnVal)
	})
}

// A function that takes no input and output
func Void(name string, handler func() error) {
	Register(FN_ROUTE_NAME+name, func(res http.ResponseWriter, req *http.Request) {
		if !isPostRequest(res, req) {
			return
		}

		if err := handler(); err != nil {
			ResponseInText(res, http.StatusInternalServerError, fmt.Sprintf("duck has exploded while doing the duck ritual: %#v", err))
			return
		}

		ResponseInText(res, http.StatusOK, "ok")
	})
}

// A function that takes JSON as input value and returns nothing
func None2JSON[ReturnValue any](
	name string,
	handler func() (ReturnValue, error),
) {
	Register(FN_ROUTE_NAME+name, func(res http.ResponseWriter, req *http.Request) {
		if !isPostRequest(res, req) {
			return
		}

		returnVal, err := handler()
		if err != nil {
			ResponseInText(res, http.StatusInternalServerError, fmt.Sprintf("duck has exploded while doing the duck ritual: %#v", err))
			return
		}

		ResponseInJson(res, http.StatusOK, returnVal)
	})
}

// A function that takes nothing as input value and returns JSON as output
func JSON2None[Data any](
	name string,
	handler func(data *Data) error,
) {
	Register(FN_ROUTE_NAME+name, func(res http.ResponseWriter, req *http.Request) {
		if !isPostRequest(res, req) {
			return
		}

		requestData, err := ReadRequestInJson[Data](req)
		if err != nil {
			ResponseInText(res, http.StatusBadRequest, fmt.Sprintf("the duck ritual cannot parse the incoming data so it can pass it to %s: %#v", name, err))
			return
		}

		err = handler(requestData)
		if err != nil {
			ResponseInText(res, http.StatusInternalServerError, fmt.Sprintf("duck has exploded while doing the duck ritual: %#v", err))
			return
		}

		ResponseInText(res, http.StatusOK, "ok")
	})
}

// A function that takes JSON as input value and returns string as output
func JSON2String[Input any](
	name string,
	handler func(param *Input) (string, error),
) {
	Register(FN_ROUTE_NAME+name, func(res http.ResponseWriter, req *http.Request) {
		if !isPostRequest(res, req) {
			return
		}

		requestData, err := ReadRequestInJson[Input](req)
		if err != nil {
			ResponseInText(res, http.StatusBadRequest, fmt.Sprintf("the duck ritual cannot parse the incoming data so it can pass it to %s: %#v", name, err))
			return
		}

		returnVal, err := handler(requestData)
		if err != nil {
			ResponseInText(res, http.StatusInternalServerError, fmt.Sprintf("duck has exploded while doing the duck ritual: %#v", err))
			return
		}

		ResponseInText(res, http.StatusOK, returnVal)
	})
}

// A function that takes string as input value and returns nothing
func String2None(
	name string,
	handler func(data string) error,
) {
	Register(FN_ROUTE_NAME+name, func(res http.ResponseWriter, req *http.Request) {
		if !isPostRequest(res, req) {
			return
		}

		requestData, err := ReadRequestAsString(req)
		if err != nil {
			ResponseInText(res, http.StatusBadRequest, fmt.Sprintf("the duck ritual cannot parse the incoming data so it can pass it to %s: %#v", name, err))
			return
		}

		err = handler(requestData)
		if err != nil {
			ResponseInText(res, http.StatusInternalServerError, fmt.Sprintf("duck has exploded while doing the duck ritual: %#v", err))
			return
		}

		ResponseInText(res, http.StatusOK, "ok")
	})
}

func None2String(
	name string,
	handler func() (string, error),
) {
	Register(FN_ROUTE_NAME+name, func(res http.ResponseWriter, req *http.Request) {
		if !isPostRequest(res, req) {
			return
		}

		value, err := handler()
		if err != nil {
			ResponseInText(res, http.StatusInternalServerError, fmt.Sprintf("duck has exploded while doing the duck ritual: %#v", err))
			return
		}

		ResponseInText(res, http.StatusOK, value)
	})
}

func String2String(
	name string,
	handler func(data string) (string, error),
) {
	Register(FN_ROUTE_NAME+name, func(res http.ResponseWriter, req *http.Request) {
		if !isPostRequest(res, req) {
			return
		}

		requestData, err := ReadRequestAsString(req)
		if err != nil {
			ResponseInText(res, http.StatusBadRequest, fmt.Sprintf("the duck ritual cannot parse the incoming data so it can pass it to %s: %#v", name, err))
			return
		}

		value, err := handler(requestData)
		if err != nil {
			ResponseInText(res, http.StatusInternalServerError, fmt.Sprintf("duck has exploded while doing the duck ritual: %#v", err))
			return
		}

		ResponseInText(res, http.StatusOK, value)
	})
}
