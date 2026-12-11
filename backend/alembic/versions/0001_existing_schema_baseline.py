"""Baseline marker for the database created by the original BuildLab seed.

This revision intentionally does not create tables. Existing installations must
be stamped with this revision before applying later migrations.
"""
revision = "0001_baseline"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass
