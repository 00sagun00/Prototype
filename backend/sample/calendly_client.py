import os, time, logging, requests

BASE = "https://api.calendly.com"          # fixed host, never taken from AI input
log = logging.getLogger("calendly")

class CalendlyClient:
    def __init__(self, token=None):
        token = token or os.environ["CALENDLY_TOKEN"]   # never hard-coded
        self.s = requests.Session()
        self.s.headers["Authorization"] = f"Bearer {token}"

    def get(self, path, params=None):               # read-only client
        for attempt in range(5):
            r = self.s.get(BASE + path, params=params, timeout=15)
            log.info("GET %s -> %s", path, r.status_code)
            if r.status_code == 429:
                time.sleep(int(r.headers.get("X-RateLimit-Reset", 60)))
            elif r.status_code >= 500:
                time.sleep(2 ** attempt)
            else:
                r.raise_for_status()   # 401/403: fail loudly
                return r.json()
        raise RuntimeError(f"Gave up on {path}")

    def pages(self, path, **params):
        params["count"] = 100
        while True:
            data = self.get(path, params)
            yield from data["collection"]
            token = data["pagination"].get("next_page_token")
            if not token:
                return
            params["page_token"] = token

def users_and_usage(client):
    org = client.get("/users/me")["resource"]["current_organization"]
    for m in client.pages("/organization_memberships", organization=org):
        u = m["user"]
        meetings = sum(1 for _ in client.pages(
            "/scheduled_events", organization=org, user=u["uri"]))
        yield {"email": u["email"], "role": m["role"], "meetings": meetings}

if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    for row in users_and_usage(CalendlyClient()):
        print(row)
