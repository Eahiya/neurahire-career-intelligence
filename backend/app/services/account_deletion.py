"""Delete a user and everything stored about them.

The list of tables is read from the SQLAlchemy metadata, so a new table with a
foreign key to ``users.id`` is covered without changing this file. Rows are
deleted explicitly rather than left to ``ON DELETE CASCADE``, because SQLite
only honours cascades when foreign keys are switched on per connection.

Foreign keys declared ``SET NULL`` (billing events) are kept with the user id
cleared: those are payment records that must be retained, and they no longer
point at a person once the user row is gone.
"""
from sqlalchemy import delete, select, update
from sqlalchemy.orm import Session

from app.database import Base

USERS_TABLE = "users"


def _user_foreign_keys():
    """(table, column, ondelete) for each column that points at users.id."""
    found = []
    for table in Base.metadata.sorted_tables:
        for fk in table.foreign_keys:
            if fk.column.table.name == USERS_TABLE:
                found.append((table, fk.parent, (fk.ondelete or "").upper()))
    return found


def delete_account(db: Session, user_id: int) -> dict:
    """Delete the user's rows in every table, then the user. Commits.

    Returns the number of rows deleted (or anonymised) per table.
    """
    user_fks = _user_foreign_keys()
    owned = {table: column for table, column, ondelete in user_fks if ondelete != "SET NULL"}
    counts: dict = {}

    # Rows that hang off a user-owned row (e.g. intelligence_metadata ->
    # analysis_history) go first, deepest tables first.
    for table in reversed(Base.metadata.sorted_tables):
        for fk in table.foreign_keys:
            parent = fk.column.table
            if parent in owned and table is not parent:
                parent_ids = select(fk.column).where(owned[parent] == user_id)
                result = db.execute(delete(table).where(fk.parent.in_(parent_ids)))
                if result.rowcount:
                    counts[table.name] = counts.get(table.name, 0) + result.rowcount

    for table, column, ondelete in reversed(user_fks):
        if ondelete == "SET NULL":
            stmt = update(table).where(column == user_id).values({column.name: None})
        else:
            stmt = delete(table).where(column == user_id)
        result = db.execute(stmt)
        if result.rowcount:
            counts[table.name] = counts.get(table.name, 0) + result.rowcount

    users = Base.metadata.tables[USERS_TABLE]
    db.execute(delete(users).where(users.c.id == user_id))
    db.commit()
    return counts
