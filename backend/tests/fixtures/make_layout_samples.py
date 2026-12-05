"""Generate the three synthetic lab-report layouts used by test_lab_layouts.py (risk R3).

The PDFs are synthetic: no real patient data. Re-create them with
    python tests/fixtures/make_layout_samples.py
from backend/ (PyMuPDF is already a project dependency).
"""

from pathlib import Path

import pymupdf

HERE = Path(__file__).parent
FONT_SIZE = 10


def _table_layout(page: pymupdf.Page) -> None:
    """(a) A table with the columns Test | Result | Unit | Reference range."""
    page.insert_text((50, 60), "Northfield Pathology Services", fontsize=14)
    page.insert_text((50, 80), "Patient: Sample Patient   Collected: 02/12/2026",
                     fontsize=FONT_SIZE)
    columns = (50, 230, 300, 380)
    rows = [
        ("Test", "Result", "Unit", "Reference range"),
        ("HbA1c", "7.2", "%", "4.0 - 5.6"),
        ("Fasting Blood Glucose", "92", "mg/dL", "70 - 99"),
        ("LDL Cholesterol", "142", "mg/dL", "< 100"),
        ("Creatinine", "1.1", "mg/dL", "0.6 - 1.3"),
    ]
    y = 120
    for row in rows:
        for x, cell in zip(columns, row):
            page.insert_text((x, y), cell, fontsize=FONT_SIZE)
        y += 20


def _inline_layout(page: pymupdf.Page) -> None:
    """(b) One "Name: value unit (range)" line per test."""
    lines = [
        "Lakeside Medical Laboratory - Diabetes Panel",
        "Report date: 01/12/2026",
        "",
        "Glycated Haemoglobin: 5.4 % (4.0-5.6)",
        "Fasting Plasma Glucose: 131 mg/dL (70-99)",
        "LDL-C: 88 mg/dL (<100)",
        "Serum Creatinine: 1.6 mg/dL (0.6-1.3)",
    ]
    page.insert_text((50, 60), "\n".join(lines), fontsize=FONT_SIZE)


def _two_column_layout(page: pymupdf.Page) -> None:
    """(c) Two columns of results between a header and a footer with numbers in them."""
    width = page.rect.width
    page.insert_text((50, 40), "Hillcrest Diagnostics | Lab No. 2026-1187 | Page 1 of 1",
                     fontsize=FONT_SIZE)
    left = pymupdf.Rect(50, 80, width / 2 - 10, 300)
    right = pymupdf.Rect(width / 2 + 10, 80, width - 50, 300)
    page.insert_textbox(left, "GLYCAEMIC CONTROL\nHbA1c  6.1 %\nFasting glucose  104 mg/dL",
                        fontsize=FONT_SIZE)
    page.insert_textbox(right, "LIPIDS AND RENAL\nLDL cholesterol  76 mg/dL\n"
                               "Creatinine  0.8 mg/dL", fontsize=FONT_SIZE)
    page.insert_text((50, page.rect.height - 40),
                     "Printed 03/12/2026 10:45 | Verified by: 4471 | Tel 0300 1234567",
                     fontsize=FONT_SIZE)


LAYOUTS = {
    "layout_table.pdf": _table_layout,
    "layout_inline.pdf": _inline_layout,
    "layout_two_column.pdf": _two_column_layout,
}


def main() -> None:
    """Write every layout PDF next to this script."""
    for filename, draw in LAYOUTS.items():
        with pymupdf.open() as document:
            draw(document.new_page())
            document.save(HERE / filename, garbage=4, deflate=True)


if __name__ == "__main__":
    main()
