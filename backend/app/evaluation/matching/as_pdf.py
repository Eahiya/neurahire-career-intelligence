"""Run resume text through the same PDF extraction an upload goes through.

The scorers read section markers (``=== SECTION: EXPERIENCE ===``) that
``extract_text_from_pdf`` adds from the page layout, so scoring raw text would
test a path users never hit. Each resume is laid out as a simple one-column PDF
(name block, then one block per heading) and extracted with the real parser.
"""

import os
import re
import tempfile
from functools import lru_cache

import fitz  # PyMuPDF

_HEADING = re.compile(r"^[A-Z][A-Z &]+$")


def _blocks(text):
    block = []
    for line in text.strip().splitlines():
        if _HEADING.match(line.strip()) and block:
            yield block
            block = []
        block.append(line.strip())
    if block:
        yield block


@lru_cache(maxsize=None)
def extract_via_pdf(text: str) -> str:
    from app.services.resume_parser import extract_text_from_pdf

    doc = fitz.open()
    page = doc.new_page(width=612, height=792)  # US letter
    y = 54
    for block in _blocks(text):
        for line in block:
            if y > 760:
                page, y = doc.new_page(width=612, height=792), 54
            page.insert_text((54, y), line, fontsize=10)
            y += 13
        y += 14  # gap so PyMuPDF sees a new block
    fd, path = tempfile.mkstemp(suffix=".pdf")
    os.close(fd)
    try:
        doc.save(path)
        return extract_text_from_pdf(path)
    finally:
        os.remove(path)
