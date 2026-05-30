from sqlalchemy import create_engine, Column, Integer, String, Float, ForeignKey, MetaData
from sqlalchemy.orm import declarative_base, sessionmaker, relationship
from app.config import settings

def get_database_url() -> str:
    url = settings.DATABASE_URL
    if url:
        return url
        
    env = settings.ENVIRONMENT.lower()
    if env == "development":
        return "sqlite:///./neurahire.db"
    
    user = os.getenv("POSTGRES_USER", "postgres")
    password = os.getenv("POSTGRES_PASSWORD", "postgres")
    host = os.getenv("POSTGRES_HOST", "localhost")
    port = os.getenv("POSTGRES_PORT", "5432")
    db = os.getenv("POSTGRES_DB", "neurahire")
    return f"postgresql://{user}:{password}@{host}:{port}/{db}"

DATABASE_URL = get_database_url()

# Dynamic connection parameters (Phase 1 & 5)
engine_args = {"echo": False}
if DATABASE_URL.startswith("sqlite"):
    engine_args["connect_args"] = {"check_same_thread": False}
else:
    # Production-ready PostgreSQL pooling & stability
    engine_args.update({
        "pool_size": 20,
        "max_overflow": 10,
        "pool_recycle": 1800,
        "pool_pre_ping": True,
    })

naming_convention = {
    "ix": "ix_%(column_0_label)s",
    "uq": "uq_%(table_name)s_%(column_0_name)s",
    "ck": "ck_%(table_name)s_%(constraint_name)s",
    "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
    "pk": "pk_%(table_name)s"
}

from sqlalchemy.engine import Engine
from sqlalchemy import event

engine = create_engine(DATABASE_URL, **engine_args)

@event.listens_for(Engine, "connect")
def set_sqlite_pragma(dbapi_connection, connection_record):
    if DATABASE_URL.startswith("sqlite"):
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)
Base = declarative_base(metadata=MetaData(naming_convention=naming_convention))

# ======================================
# 👤 USER MODEL
# ======================================
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False)
    password = Column(String, nullable=False)
    profile_picture_url = Column(String, nullable=True)

    reports = relationship("Report", back_populates="user", cascade="all, delete-orphan")
    
    # Career Intelligence sidecars cascade deletions
    analyses = relationship("AnalysisHistory", cascade="all, delete-orphan")
    profile = relationship("CandidateProfile", cascade="all, delete-orphan", uselist=False)
    memory = relationship("CareerMemory", cascade="all, delete-orphan", uselist=False)
    goals = relationship("CareerGoal", cascade="all, delete-orphan")
    insights = relationship("CareerInsight", cascade="all, delete-orphan")
    missions = relationship("CareerMission", cascade="all, delete-orphan")
    achievements = relationship("CareerAchievement", cascade="all, delete-orphan")
    streaks = relationship("CareerStreak", cascade="all, delete-orphan", uselist=False)
    tracked_opportunities = relationship("OpportunityTracker", cascade="all, delete-orphan")
    drafts = relationship("CommunicationDraft", cascade="all, delete-orphan")
    feedback = relationship("BetaFeedback", cascade="all, delete-orphan")


# ======================================
# 🧾 REPORT MODEL
# ======================================
class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    report_id = Column(String, unique=True, index=True)
    similarity_score = Column(Float)
    ai_score = Column(Float)
    ats_score = Column(Float)
    matched_skills = Column(String)
    missing_skills = Column(String)
    suggestions = Column(String)

    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=True)
    user = relationship("User", back_populates="reports")


# ======================================
# 🧱 INITIALIZATION FUNCTION
# ======================================
def init_db():
    """Initialize the database and create all tables."""
    Base.metadata.create_all(bind=engine)
    
    # Dynamic SQLite/PostgreSQL schema migration check
    try:
        from sqlalchemy import text
        db = SessionLocal()
        if DATABASE_URL.startswith("sqlite"):
            columns = [c[1] for c in db.execute(text("PRAGMA table_info(users)")).fetchall()]
            if "profile_picture_url" not in columns:
                db.execute(text("ALTER TABLE users ADD COLUMN profile_picture_url TEXT"))
                db.commit()
        else:
            db.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_picture_url TEXT"))
            db.commit()
        db.close()
    except Exception as e:
        print(f"Skipping database schema migration check: {e}")

# ======================================
# 🧩 FASTAPI DEPENDENCY
# ======================================
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
