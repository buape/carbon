// A reverse proxy can change the host while preserving the request path.
export const resolveRequestPathname = (baseUrl: URL, reqUrl: URL) => {
	const basePathname = baseUrl.pathname.replace(/\/$/, "")
	const reqPathname = reqUrl.pathname.replace(/\/$/, "")
	if (!reqPathname.startsWith(basePathname)) return null
	return reqPathname.slice(basePathname.length)
}
