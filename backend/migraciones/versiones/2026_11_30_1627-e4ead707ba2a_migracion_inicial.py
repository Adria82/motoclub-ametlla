"""Migració inicial buida.

No crea cap taula: és l'arrel de la cadena de migracions i comprova que
Alembic, la configuració i la connexió a PostgreSQL funcionen. En aplicar-la,
Alembic només crea la seva taula de control `alembic_version`.

Revisió: e4ead707ba2a
Revisa: cap (primera migració)
Data de creació: 2026-11-30 16:27:47.147627
"""

from collections.abc import Sequence

# Identificadors de la revisió, els fa servir Alembic.
revision: str = "e4ead707ba2a"
down_revision: str | Sequence[str] | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Aplica la migració (sense operacions)."""


def downgrade() -> None:
    """Desfà la migració (sense operacions)."""
