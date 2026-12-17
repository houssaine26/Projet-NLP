"""Accès réseau poli et commun à toute la collecte : User-Agent clair, robots.txt, délai."""
import time
import urllib.robotparser
from functools import lru_cache
from urllib.parse import urlparse

import requests

USER_AGENT = "NewsHubStudentProject/0.1 (projet universitaire NLP; résumés + lien vers la source)"
DELAY_SECONDS = 2.0  # pause entre deux requêtes vers le même site
_last_call: dict[str, float] = {}


@lru_cache(maxsize=64)
def _robots(base: str) -> urllib.robotparser.RobotFileParser:
    rp = urllib.robotparser.RobotFileParser()
    try:
        r = requests.get(f"{base}/robots.txt", headers={"User-Agent": USER_AGENT}, timeout=10)
        rp.parse(r.text.splitlines() if r.ok else [])
    except requests.RequestException:
        rp.parse([])
    return rp


def allowed(url: str) -> bool:
    p = urlparse(url)
    return _robots(f"{p.scheme}://{p.netloc}").can_fetch(USER_AGENT, url)


def get(url: str) -> requests.Response:
    """GET qui respecte robots.txt et un délai par site. Lève une erreur sinon."""
    if not allowed(url):
        raise PermissionError(f"robots.txt interdit : {url}")
    host = urlparse(url).netloc
    wait = DELAY_SECONDS - (time.time() - _last_call.get(host, 0))
    if wait > 0:
        time.sleep(wait)
    _last_call[host] = time.time()
    r = requests.get(url, headers={"User-Agent": USER_AGENT}, timeout=20)
    r.raise_for_status()
    return r
