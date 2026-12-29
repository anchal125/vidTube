export function youtube(kind, value) {
  const query = new URLSearchParams({ kind, value })
  return fetch("/api/youtube?" + query)
}
