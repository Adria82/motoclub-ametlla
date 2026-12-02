"""${message}

Revisió: ${up_revision}
Revisa: ${(down_revision or "cap (primera migració)") | comma,n}
Data de creació: ${create_date}
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
${imports if imports else ""}

# Identificadors de la revisió, els fa servir Alembic.
revision: str = ${repr(up_revision)}
down_revision: str | Sequence[str] | None = ${repr(down_revision)}
branch_labels: str | Sequence[str] | None = ${repr(branch_labels)}
depends_on: str | Sequence[str] | None = ${repr(depends_on)}


def upgrade() -> None:
    """Aplica la migració."""
    ${upgrades if upgrades else "pass"}


def downgrade() -> None:
    """Desfà la migració."""
    ${downgrades if downgrades else "pass"}
