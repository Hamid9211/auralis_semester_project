"""Checks on an uploaded lab report before it is stored (FR-RA-01, NFR-06).

Extracted from ReportService (RF-3), so the service only coordinates storage,
the queue and processing, and the upload rules can change in one place.
"""

from app.core.exceptions import InvalidFileError

PDF_SIGNATURE = b"%PDF-"
PDF_EXTENSION = ".pdf"
MAX_FILENAME_LENGTH = 255


class UploadValidator:
    """Validates the file name, size, type and content of an uploaded PDF."""

    def __init__(self, max_upload_bytes: int) -> None:
        self._max_upload_bytes = max_upload_bytes

    def validate(self, filename: str | None, data: bytes) -> str:
        """Return the clean file name, or raise InvalidFileError."""
        name = self._check_name(filename)
        self._check_content(data)
        return name

    @staticmethod
    def _check_name(filename: str | None) -> str:
        # Browsers on Windows may send a full path; keep only the file name.
        name = (filename or "").replace("\\", "/").rsplit("/", 1)[-1].strip()
        if not name:
            raise InvalidFileError("A file name is required.")
        if len(name) > MAX_FILENAME_LENGTH:
            raise InvalidFileError(
                f"The file name is longer than {MAX_FILENAME_LENGTH} characters.")
        if not name.lower().endswith(PDF_EXTENSION):
            raise InvalidFileError("Only PDF files can be uploaded.")
        if not name[:-len(PDF_EXTENSION)].strip():
            # CA-15: ".pdf" alone has an extension but no name.
            raise InvalidFileError("The file needs a name before the .pdf extension.")
        return name

    def _check_content(self, data: bytes) -> None:
        if not data:
            raise InvalidFileError("The file is empty.")
        if len(data) > self._max_upload_bytes:
            # CA-16: the limit is binary (1024 x 1024), so the unit shown is MiB.
            limit_mib = self._max_upload_bytes / (1024 * 1024)
            raise InvalidFileError(f"The file is larger than {limit_mib:g} MiB.")
        if not data.startswith(PDF_SIGNATURE):
            raise InvalidFileError("The file is not a valid PDF.")
