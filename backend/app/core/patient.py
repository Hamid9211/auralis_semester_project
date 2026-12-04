"""The patient whose data the API serves.

Auralis has no login (team decision D-12): every request belongs to one demo
patient. The id lives in core so the API layer does not import infrastructure
(RF-4, removes deviation D-08).
"""

DEFAULT_PATIENT_ID = 1
