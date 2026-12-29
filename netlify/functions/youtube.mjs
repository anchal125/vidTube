export const config = {
  path: "/api/youtube",
  rateLimit: { action: "rate_limit", windowLimit: 60, windowSize: 60, aggregateBy: ["ip", "domain"] }
}

function operation(kind, value) {
  const part = "snippet,contentDetails,statistics"
  switch (kind) {
    case "feed":
    case "related":
      if (/^\d{1,3}$/.test(value))
        return ["videos", { part, chart: "mostPopular", maxResults: kind === "feed" ? 50 : 45, regionCode: "IN", videoCategoryId: value }]
      break
    case "search":
      if (value.trim() && value.length <= 200)
        return ["search", { part: "snippet", type: "video", maxResults: 25, q: value.trim() }]
      break
    case "video":
      if (/^[\w-]{11}$/.test(value)) return ["videos", { part, id: value }]
      break
    case "comments":
      if (/^[\w-]{11}$/.test(value))
        return ["commentThreads", { part: "snippet,replies", textFormat: "plainText", maxResults: 50, videoId: value }]
      break
    case "channel":
      if (/^UC[\w-]{22}$/.test(value)) return ["channels", { part, id: value }]
  }
}

const fail = (status) => Response.json({ error: "Request unavailable" }, { status })

export default async function youtube(request) {
  if (request.method !== "GET") return fail(405)
  if (request.headers.get("sec-fetch-site") === "cross-site") return fail(403)
  const params = new URL(request.url).searchParams
  if (params.size !== 2 || !params.has("value")) return fail(400)
  const kind = params.get("kind")
  const spec = operation(kind, params.get("value"))
  if (!spec) return fail(400)
  const key = process.env.YOUTUBE_API_KEY
  if (!key) return fail(503)
  const [resource, query] = spec
  const url = new URL("https://youtube.googleapis.com/youtube/v3/" + resource)
  url.search = new URLSearchParams(query)
  try {
    const response = await fetch(url, {
      headers: { "X-Goog-Api-Key": key },
      redirect: "error",
      signal: AbortSignal.timeout(10000)
    })
    if (!response.ok) return fail(response.status === 429 ? 429 : 502)
    const data = await response.json()
    if (!Array.isArray(data.items)) return fail(502)
    return Response.json({ items: data.items })
  } catch {
    return fail(502)
  }
}
