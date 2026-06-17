"""add skills to analysis history

Revision ID: e66a395d5c91
Revises: db1153bf8512
Create Date: 2026-06-14 18:14:25.891496

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'e66a395d5c91'
down_revision: Union[str, Sequence[str], None] = 'db1153bf8512'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.add_column('analysis_history', sa.Column('matched_skills', sa.JSON(), nullable=True))
    op.add_column('analysis_history', sa.Column('missing_skills', sa.JSON(), nullable=True))
    op.add_column('analysis_history', sa.Column('suggestions', sa.JSON(), nullable=True))


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_column('analysis_history', 'matched_skills')
    op.drop_column('analysis_history', 'missing_skills')
    op.drop_column('analysis_history', 'suggestions')
