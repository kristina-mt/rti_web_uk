"""Read the approved Git baseline in memory and compare every existing page."""
from io import BytesIO
from pathlib import Path
import re
import subprocess
import zipfile

# Explicit owner-approved differences only. Comparisons below still check the entire original head.
corrections = [('Can you make a spare car key', 'Can you cut and programme a spare car key'),
    ('Can you make spare van keys', 'Can you cut and programme spare van keys'),
    ('Can you make spare bike keys', 'Can you cut and programme spare bike keys'),
    ('selected smart key support', 'programming for compatible smart keys'),
    ('selected support for lost motorcycle keys, spare bike keys and key-related issues across ${city} and nearby areas.', 'motorcycle and scooter key replacement, programming and spares in ${city} and nearby areas, subject to compatibility.'),
    ('selected ECU repair, ECU remap, ECU cloning and module-related support across ${city} and nearby areas.', 'ECU diagnostics, repair, cloning, programming and remapping in ${city} and nearby areas, with mobile or workshop service by arrangement.'),
    ('van key support, selected motorcycle key help and ECU services across ${city} and surrounding areas.', 'van key replacement, motorcycle and scooter key cutting, replacement and programming, and ECU services. Vehicle checks apply.'),
    ('may also assist with selected van key services, motorcycle key support and ECU-related work', 'offers van key replacement, motorcycle and scooter key cutting, replacement and programming, and ECU services'),
    ('provides selected motorcycle key assistance', 'cuts, replaces and programmes motorcycle keys'),
    ('may assist with selected ECU services', 'provides ECU diagnostics, repairs and programming'),
    ('We may provide selected ECU remap support', 'We offer ECU remapping'),
    ('In selected cases, yes.', 'Yes, subject to a compatibility check.'),
    ('ECU support, motorcycle key help', 'ECU diagnostics and repair, motorcycle and scooter key services'),
    ('ECU remap, ECU cloning, van key services, selected motorcycle key assistance', 'ECU diagnostics, repair, remapping and cloning, van keys, motorcycle and scooter key services')]
def approved(text, name):
    if name=="index.html":
        text=re.sub(r'    "geo": \{[^}]*\},\n','',text)
        text=text.replace('    "openingHours": "Mo-Su 00:00-23:59",\n','')
    for old,new in corrections:
        if "${city}" in old:
            text=re.sub(re.escape(old).replace(re.escape("${city}"),"([^<>\\\"\\n]+?)"),
                        lambda m:new.replace("${city}",m[1]),text)
        else:
            text=text.replace(old,new)
    return text

archive = subprocess.check_output(["git", "archive", "--format=zip", "bac7441"])
with zipfile.ZipFile(BytesIO(archive)) as baseline:
    sitemap = baseline.read("sitemap.xml").decode()
    files = [u.split("/")[-1] or "index.html" for u in re.findall("<loc>(.*?)</loc>", sitemap)]
    assert len(set(files)) == len(files) == 502
    for name in files:
        prior = baseline.read(name).decode().replace("\r\n", "\n")
        prior = approved(prior, name)
        current = Path(name).read_text(encoding="utf-8")
        for pattern in (r"<title>.*?</title>", r"<meta\b[^>]+>", r'<link rel="(?:canonical|alternate)"[^>]*>',
                        r'<script type="application/ld\+json">.*?</script>'):
            assert re.findall(pattern, prior, re.S) == re.findall(pattern, current, re.S), (name, pattern)
        assert set(re.findall(r'\bid="([^"]+)"', prior)) <= set(re.findall(r'\bid="([^"]+)"', current)), name
    additions = "".join(
        f"  <url>\n    <loc>https://rtiautolocksmith.co.uk/{name}</loc>\n    <lastmod>2026-12-20</lastmod>\n  </url>\n"
        for name in ("truck-hgv-locksmith", "motorcycle-scooter-locksmith",
                     "ecu-automotive-electronics", "commercial-fleet-locksmith"))
    assert Path("sitemap.xml").read_bytes() == sitemap.replace("</urlset>", additions + "</urlset>").encode()
    for name in ("robots.txt", "docs/mail-in-form.pdf", "google853c2126cffc740c.html"):
        assert baseline.read(name) == Path(name).read_bytes(), name
    assert all(Path(name).exists() for name in baseline.namelist())
print("502 metadata and schema sets match the approved baseline and exact corrections. Anchors and files preserved.")
