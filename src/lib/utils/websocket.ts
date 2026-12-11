/**
 * Build the backend WebSocket URL from the address the page was opened on,
 * so it works from any device (e.g. phones on the same Wi-Fi), not just localhost.
 *
 * - NEXT_PUBLIC_WS_URL, if set, always wins.
 * - Next dev server (port 3000): the Go backend runs separately on port 8080 of the same machine.
 * - Otherwise (nginx / all-in-one image): the backend is proxied on the same host at /api/ws.
 */
export function getWebSocketUrl(): string {
  if (process.env.NEXT_PUBLIC_WS_URL) {
    return process.env.NEXT_PUBLIC_WS_URL;
  }
  const { protocol, hostname, host, port } = window.location;
  const wsProtocol = protocol === "https:" ? "wss:" : "ws:";
  if (port === "3000") {
    return `${wsProtocol}//${hostname}:8080/api/ws`;
  }
  return `${wsProtocol}//${host}/api/ws`;
}
