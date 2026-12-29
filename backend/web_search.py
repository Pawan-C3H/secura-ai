
import ipaddress
import socket
import os

from pathlib import Path
from urllib.parse import urlparse

from dotenv import load_dotenv
from tavily import TavilyClient
from playwright.sync_api import sync_playwright


# Load API key from the project's root .env file
load_dotenv(Path(__file__).resolve().parent.parent / ".env")

TAVILY_API_KEY = os.getenv("TAVILY_API_KEY")

tavily_client = (
    TavilyClient(api_key=TAVILY_API_KEY)
    if TAVILY_API_KEY
    else None
)


def _tool(name, description, argument):
    return {
        "type": "function",
        "function": {
            "name": name,
            "description": description,
            "parameters": {
                "type": "object",
                "required": [argument],
                "properties": {
                    argument: {"type": "string"}
                },
            },
        },
    }


TOOLS = [
    _tool(
        "web_search",
        "Search the internet for current information.",
        "query"
    ),
    _tool(
        "open_page",
        "Open a URL from the search results or the user's message in a browser and read it.",
        "url"
    ),
]


def is_public(url: str) -> bool:
    """Allow internet addresses only, never localhost or the home network."""
    parts = urlparse(url)

    if parts.scheme not in ("http", "https") or not parts.hostname:
        return False

    try:
        found = socket.getaddrinfo(parts.hostname, None)

        return all(
            ipaddress.ip_address(
                item[4][0].split("%")[0]
            ).is_global
            for item in found
        )

    except (OSError, ValueError):
        return False


def open_page(url: str) -> str:
    with sync_playwright() as p:
        browser = p.chromium.launch()

        try:
            page = browser.new_page()

            page.route(
                "**/*",
                lambda route: route.continue_()
                if is_public(route.request.url)
                else route.abort()
            )

            page.goto(
                url,
                wait_until="domcontentloaded",
                timeout=20000
            )

            page.wait_for_timeout(1500)

            if not is_public(page.url):
                return "Blocked: redirected to a private address."

            return page.inner_text("body")[:5000]

        finally:
            browser.close()


def run_tool(name: str, args: dict, allowed: set) -> str:
    try:

        # Tavily internet search
        if name == "web_search":

            if tavily_client is None:
                return "Web search unavailable: Tavily API key is missing."

            results = tavily_client.search(
                query=args["query"],
                search_depth="basic",
                max_results=5
            )

            search_results = results.get("results", [])

            allowed.update(
                item["url"]
                for item in search_results
                if item.get("url")
            )

            return "\n\n".join(
                f"{item.get('title', 'Untitled')}\n"
                f"{item.get('url', '')}\n"
                f"{item.get('content', '')}"
                for item in search_results
            )

        # Open a page from an approved URL
        if name == "open_page":

            if args["url"].rstrip("/") not in {
                u.rstrip("/") for u in allowed
            }:
                return "Blocked: only URLs from search results or the user can be opened."

            return open_page(args["url"])

        return f"Unknown tool: {name}"

    except Exception as error:
        return f"Tool failed: {error}"
