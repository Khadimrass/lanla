"""Ouvre le site dans un vrai navigateur, avec les en-têtes de Render, et vérifie que le modèle répond vraiment.

    pip install playwright && playwright install chromium
    cd frontend && npm run build && npx vite preview --port 8508 &
    python outils/essayer_site.py

Les autres tests remplacent le modèle par un faux. Celui-ci est le seul à voir une panne du vrai calcul sur plusieurs cœurs.
"""

import sys

from playwright.sync_api import sync_playwright

ADRESSE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8508"


def main() -> None:
    with sync_playwright() as pw:
        page = pw.chromium.launch().new_page(locale="fr-FR")
        page.goto(ADRESSE)
        assert page.evaluate("crossOriginIsolated"), "il manque les en-têtes qui autorisent plusieurs cœurs"
        for i in range(page.locator(".petite").count()):
            page.goto(ADRESSE)
            page.locator(".petite").nth(i).click()
            page.wait_for_selector(".sur", timeout=60_000)
            print(page.inner_text("h1"), "/", page.inner_text(".sur"))


if __name__ == "__main__":
    main()
