"""Add stage ordering and slug integrity constraints."""
from alembic import op

revision = "0002_stage_integrity"
down_revision = "0001_baseline"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_unique_constraint(
        "uq_stages_challenge_position", "stages", ["challenge_id", "position"]
    )
    op.create_unique_constraint(
        "uq_stages_challenge_slug", "stages", ["challenge_id", "slug"]
    )
    op.create_check_constraint(
        "ck_stages_position_positive", "stages", "position > 0"
    )


def downgrade() -> None:
    op.drop_constraint("ck_stages_position_positive", "stages", type_="check")
    op.drop_constraint("uq_stages_challenge_slug", "stages", type_="unique")
    op.drop_constraint("uq_stages_challenge_position", "stages", type_="unique")
