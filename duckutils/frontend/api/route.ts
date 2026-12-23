export const BACKEND_URL = `http://localhost:${TOAST_BACKEND_PORT}` as const
export const BACKEND_ASSETS_ROUTE = `${BACKEND_URL}/local-assets` as const
export const BACKEND_FILE_PREVIEW_ROUTE = `${BACKEND_URL}/preview?path=` as const
export const BACKEND_FN_ROUTE = `${BACKEND_URL}/teleporter/` as const