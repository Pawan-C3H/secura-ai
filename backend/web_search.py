import ipaddress
import socket
from urllib.parse import urlparse

from ddgs import DDGS
from playwright.sync_api import sync_playwright


def _tool(name, description, argument):
    return {"type": "function", "function": {
        "name": name,
        "description": description,
        "parameters": {"type": "object", "required": [argument],
                       "properties": {argument: {"type": "string"}}},
    }}


TOOLS = [
    _tool("web_search", "Search the internet for current information.", "query"),
    _tool("open_page", "Open a URL from the search results or the user's message in a browser and read it.", "url"),
]


def is_public(url: str) -> bool:
    """Allow internet addresses only, never localhost or the home network."""
    parts = urlparse(url)
    if parts.scheme not in ("http", "https") or not parts.hostname:
        return False
    try:
        found = socket.getaddrinfo(parts.hostname, None)
        return all(ipaddress.ip_address(item[4][0].split("%")[0]).is_global for item in found)
    except (OSError, ValueError):
        return False


def open_page(url: str) -> str:
    with sync_playwright() as p:
        browser = p.chromium.launch()
        try:
            page = browser.new_page()
            page.route("**/*", lambda route: route.continue_()
                       if is_public(route.request.url) else route.abort())
            page.goto(url, wait_until="domcontentloaded", timeout=20000)
            page.wait_for_timeout(1500)  # let JavaScript fill the page
            if not is_public(page.url):
                return "Blocked: redirected to a private address."
            return page.inner_text("body")[:5000]
        finally:
            browser.close()


def run_tool(name: str, args: dict, allowed: set) -> str:
    try:
        if name == "web_search":
            results = DDGS().text(args["query"], max_results=5)
            allowed.update(r["href"] for r in results)
            return "\n\n".join(f"{r['title']}\n{r['href']}\n{r['body']}" for r in results)
        if name == "open_page":
            # Stops a malicious page making the model leak data through a made-up URL
            if args["url"].rstrip("/") not in {u.rstrip("/") for u in allowed}:
                return "Blocked: only URLs from search results or the user can be opened."
            return open_page(args["url"])
        return f"Unknown tool: {name}"
    except Exception as error:
        return f"Tool failed: {error}"
