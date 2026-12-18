"""Record when each post entered a discovery run."""

import sqlalchemy as sa
from alembic import op

revision = "0009_post_retrieval_timestamp"
down_revision = "0008_profile_facts"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("posts", sa.Column("retrieved_at", sa.DateTime(), nullable=True))
    # The run timestamp is the best available provenance for pre-migration rows.
    op.execute(
        "UPDATE posts SET retrieved_at = "
        "(SELECT runs.created_at FROM runs WHERE runs.id = posts.run_id)"
    )
    with op.batch_alter_table("posts") as batch_op:
        batch_op.alter_column(
            "retrieved_at",
            existing_type=sa.DateTime(),
            nullable=False,
        )


def downgrade() -> None:
    op.drop_column("posts", "retrieved_at")
