import { test } from "node:test"
import assert from "node:assert/strict"
import handler from "../netlify/functions/youtube.mjs"

const request = (params, options) => new Request("https://example.org/api/youtube?" + params, options)
const secret = "fake-key-for-testing"
process.env.YOUTUBE_API_KEY = secret
for (const [kind, value, resource, param] of [
  ["feed", "0", "videos", "videoCategoryId"],
  ["related", "10", "videos", "videoCategoryId"],
  ["video", "a_bcdef-gh1", "videos", "id"],
  ["comments", "a_bcdef-gh1", "commentThreads", "videoId"],
  ["channel", "UC" + "a".repeat(22), "channels", "id"],
  ["search", "c++ & q=hello", "search", "q"]
]) {
  test(kind, async t => {
    const call = t.mock.method(globalThis, "fetch", async () => Response.json({items: [1], extra: secret}))
    const result = await handler(request(new URLSearchParams({kind, value})))
    assert.deepEqual(await result.json(), {items: [1]})
    const [url, opts] = call.mock.calls[0].arguments
    assert.equal(url.origin + url.pathname, "https://youtube.googleapis.com/youtube/v3/" + resource)
    assert.equal(url.searchParams.get(param), value)
    assert.equal(url.href.includes(secret), false)
    assert.equal(opts.headers["X-Goog-Api-Key"], secret)
  })
}
test("reject unsafe requests before calling Google", async t => {
  const call = t.mock.method(globalThis, "fetch", async () => Response.error())
  for (const params of ["kind=feed&value=0&key=x","kind=video&value=short","kind=search&value=","kind=url&value=https://example.org","kind=feed&value=-1"])
    assert.equal((await handler(request(params))).status, 400)
  assert.equal((await handler(request("kind=feed&value=0",{method:"POST"}))).status,405)
  assert.equal(call.mock.callCount(),0)
})
test("hide provider errors and fail closed without a key", async t => {
  const call = t.mock.method(globalThis, "fetch", async () => new Response(secret, {status:403}))
  const req = request("kind=feed&value=0")
  const result = await handler(req)
  assert.equal(result.status,502)
  assert.ok(!(await result.text()).includes(secret))
  delete process.env.YOUTUBE_API_KEY
  assert.equal((await handler(req)).status,503)
  assert.equal(call.mock.callCount(),1)
})
