# Project Structure

```text
AI-Resume-Analyzer
├── .github
│   ├── appmod
│   │   └── appcat
│   └── workflows
│       └── ci.yml
├── .gitignore
├── .pytest_cache
├── ADVERSARIAL_INTELLIGENCE_REPORT.md
├── ALERT_CALIBRATION_REPORT.md
├── ARCHITECTURE.md
├── BACKEND_RESILIENCE_REPORT.md
├── BETA_DAILY_REVIEW.md
├── BETA_USER_PROGRAM.md
├── CAREER_DATA_MODEL.md
├── CAREER_GROWTH_REPORT.md
├── CAREER_INTELLIGENCE_VISION.md
├── CAREER_MEMORY_REPORT.md
├── CAREER_PROFILE_UX_REPORT.md
├── CLOSED_BETA_EXECUTION_REPORT.md
├── DATABASE_MIGRATION_PLAN.md
├── DEPENDENCY_AUDIT_REPORT.md
├── DEPLOYMENT_READINESS_REPORT.md
├── DEPLOYMENT_REPORT.md
├── EMBEDDINGS_PREPARATION.md
├── EXPERIMENTAL_TEST_CASES.md
├── EXPLAINABILITY_RULES.md
├── FEEDBACK_SERVICE_PROMPTS.md
├── FEEDBACK_SIGNAL_CLASSIFIER.md
├── FINAL_PRODUCTION_DEPLOYMENT_REPORT.md
├── FOOTER_CLEANUP_REPORT.md
├── FRONTEND_STABILITY_AUDIT.md
├── GENERALIZATION_REPORT.md
├── INLINE_AI_ENGINE_REPORT.md
├── INTELLIGENCE_AUDIT_REPORT.md
├── INTELLIGENCE_BENCHMARK_REPORT.md
├── INTELLIGENCE_BETA_REPORT.md
├── INTELLIGENCE_DATA_FLOW.md
├── INTELLIGENCE_EVALUATION_PLAN.md
├── INTELLIGENCE_HEALTH_REPORT.md
├── INTELLIGENCE_INTEGRATION_POINTS.md
├── INTELLIGENCE_LAYER_PLAN.md
├── INTELLIGENCE_SCORING_RUBRIC.md
├── INTELLIGENCE_TRUST_REPORT.md
├── INTELLIGENCE_UX_REDESIGN_REPORT.md
├── INTELLIGENCE_V2_REPORT.md
├── INTERNAL_TELEMETRY_STRATEGY.md
├── MODEL_RELATIONSHIP_MAP.md
├── MONETIZATION_STRATEGY.md
├── NEURAHIRE_ENTERPRISE_AUDIT_REPORT.md
├── OBSERVABILITY_REPORT.md
├── OPENROUTER_OBSERVABILITY_REPORT.md
├── OPENROUTER_PRODUCTION_AUDIT.md
├── PARSER_AUDIT.md
├── PDF_ENGINE_REPORT.md
├── PERFORMANCE_OPTIMIZATION_REPORT.md
├── PERFORMANCE_RECOVERY_REPORT.md
├── POSTGRES_EXECUTION_REPORT.md
├── POSTGRES_READINESS_REPORT.md
├── PRE_UI_AUDIT_REPORT.md
├── PRODUCTION_QA_CHECKLIST.md
├── PROFILE_ARCHITECTURE.md
├── PROJECT_STATUS_V2_DAY1.md
├── README.md
├── REALTIME_INTELLIGENCE_REPORT.md
├── REAL_WORLD_VALIDATION_REPORT.md
├── RECRUITER_INTELLIGENCE_REPORT.md
├── RELEASE_CANDIDATE_AUDIT.md
├── REPOSITORY_SANITATION_REPORT.md
├── RESUME_PREVIEW_REFINEMENT_REPORT.md
├── RESUME_STUDIO_UX_REFINEMENT_REPORT.md
├── RESUME_STUDIO_V2_REPORT.md
├── ROLE_ONTOLOGY.md
├── ROLLBACK_REPORT.md
├── SEMANTIC_SHADOW_REPORT.md
├── SHADOW_MODE_AUDIT.md
├── SKILL_TAXONOMY_PLAN.md
├── SMART_MATCH_BUGFIX_REPORT.md
├── SMART_MATCH_EXPLANATION.md
├── SMART_MATCH_QUALITY_REPORT.md
├── SMART_MATCH_UI_ALPHA_REPORT.md
├── SNAPSHOT_OPTIMIZATION_REPORT.md
├── TECH_DEBT.md
├── TEMPLATE_SYSTEM_REPORT.md
├── TRACK1_PRODUCTION_STABILITY_REPORT.md
├── VERCEL_ROUTING_FIX_REPORT.md
├── VISUAL_HIERARCHY_AUDIT.md
├── WORKLOG.md
├── WORKSPACE_EXPERIENCE_REPORT.md
├── backend
│   ├── .env
│   ├── .env.example
│   ├── .gitignore
│   ├── .mypy_cache
│   │   ├── .gitignore
│   │   ├── 3.11
│   │   │   ├── @plugins_snapshot.json
│   │   │   ├── PyPDF2
│   │   │   │   ├── __init__.data.json
│   │   │   │   ├── __init__.meta.json
│   │   │   │   ├── _cmap.data.json
│   │   │   │   ├── _cmap.meta.json
│   │   │   │   ├── _codecs
│   │   │   │   │   ├── __init__.data.json
│   │   │   │   │   ├── __init__.meta.json
│   │   │   │   │   ├── adobe_glyphs.data.json
│   │   │   │   │   ├── adobe_glyphs.meta.json
│   │   │   │   │   ├── pdfdoc.data.json
│   │   │   │   │   ├── pdfdoc.meta.json
│   │   │   │   │   ├── std.data.json
│   │   │   │   │   ├── std.meta.json
│   │   │   │   │   ├── symbol.data.json
│   │   │   │   │   ├── symbol.meta.json
│   │   │   │   │   ├── zapfding.data.json
│   │   │   │   │   └── zapfding.meta.json
│   │   │   │   ├── _encryption.data.json
│   │   │   │   ├── _encryption.meta.json
│   │   │   │   ├── _merger.data.json
│   │   │   │   ├── _merger.meta.json
│   │   │   │   ├── _page.data.json
│   │   │   │   ├── _page.meta.json
│   │   │   │   ├── _protocols.data.json
│   │   │   │   ├── _protocols.meta.json
│   │   │   │   ├── _reader.data.json
│   │   │   │   ├── _reader.meta.json
│   │   │   │   ├── _security.data.json
│   │   │   │   ├── _security.meta.json
│   │   │   │   ├── _utils.data.json
│   │   │   │   ├── _utils.meta.json
│   │   │   │   ├── _version.data.json
│   │   │   │   ├── _version.meta.json
│   │   │   │   ├── _writer.data.json
│   │   │   │   ├── _writer.meta.json
│   │   │   │   ├── constants.data.json
│   │   │   │   ├── constants.meta.json
│   │   │   │   ├── errors.data.json
│   │   │   │   ├── errors.meta.json
│   │   │   │   ├── filters.data.json
│   │   │   │   ├── filters.meta.json
│   │   │   │   ├── generic
│   │   │   │   │   ├── __init__.data.json
│   │   │   │   │   ├── __init__.meta.json
│   │   │   │   │   ├── _annotations.data.json
│   │   │   │   │   ├── _annotations.meta.json
│   │   │   │   │   ├── _base.data.json
│   │   │   │   │   ├── _base.meta.json
│   │   │   │   │   ├── _data_structures.data.json
│   │   │   │   │   ├── _data_structures.meta.json
│   │   │   │   │   ├── _fit.data.json
│   │   │   │   │   ├── _fit.meta.json
│   │   │   │   │   ├── _outline.data.json
│   │   │   │   │   ├── _outline.meta.json
│   │   │   │   │   ├── _rectangle.data.json
│   │   │   │   │   ├── _rectangle.meta.json
│   │   │   │   │   ├── _utils.data.json
│   │   │   │   │   └── _utils.meta.json
│   │   │   │   ├── pagerange.data.json
│   │   │   │   ├── pagerange.meta.json
│   │   │   │   ├── papersizes.data.json
│   │   │   │   ├── papersizes.meta.json
│   │   │   │   ├── types.data.json
│   │   │   │   ├── types.meta.json
│   │   │   │   ├── xmp.data.json
│   │   │   │   └── xmp.meta.json
│   │   │   ├── __future__.data.json
│   │   │   ├── __future__.meta.json
│   │   │   ├── _ast.data.json
│   │   │   ├── _ast.meta.json
│   │   │   ├── _asyncio.data.json
│   │   │   ├── _asyncio.meta.json
│   │   │   ├── _bisect.data.json
│   │   │   ├── _bisect.meta.json
│   │   │   ├── _blake2.data.json
│   │   │   ├── _blake2.meta.json
│   │   │   ├── _bz2.data.json
│   │   │   ├── _bz2.meta.json
│   │   │   ├── _codecs.data.json
│   │   │   ├── _codecs.meta.json
│   │   │   ├── _collections_abc.data.json
│   │   │   ├── _collections_abc.meta.json
│   │   │   ├── _compression.data.json
│   │   │   ├── _compression.meta.json
│   │   │   ├── _contextvars.data.json
│   │   │   ├── _contextvars.meta.json
│   │   │   ├── _ctypes.data.json
│   │   │   ├── _ctypes.meta.json
│   │   │   ├── _decimal.data.json
│   │   │   ├── _decimal.meta.json
│   │   │   ├── _frozen_importlib.data.json
│   │   │   ├── _frozen_importlib.meta.json
│   │   │   ├── _frozen_importlib_external.data.json
│   │   │   ├── _frozen_importlib_external.meta.json
│   │   │   ├── _hashlib.data.json
│   │   │   ├── _hashlib.meta.json
│   │   │   ├── _io.data.json
│   │   │   ├── _io.meta.json
│   │   │   ├── _operator.data.json
│   │   │   ├── _operator.meta.json
│   │   │   ├── _pickle.data.json
│   │   │   ├── _pickle.meta.json
│   │   │   ├── _queue.data.json
│   │   │   ├── _queue.meta.json
│   │   │   ├── _random.data.json
│   │   │   ├── _random.meta.json
│   │   │   ├── _sitebuiltins.data.json
│   │   │   ├── _sitebuiltins.meta.json
│   │   │   ├── _socket.data.json
│   │   │   ├── _socket.meta.json
│   │   │   ├── _sqlite3.data.json
│   │   │   ├── _sqlite3.meta.json
│   │   │   ├── _ssl.data.json
│   │   │   ├── _ssl.meta.json
│   │   │   ├── _stat.data.json
│   │   │   ├── _stat.meta.json
│   │   │   ├── _struct.data.json
│   │   │   ├── _struct.meta.json
│   │   │   ├── _thread.data.json
│   │   │   ├── _thread.meta.json
│   │   │   ├── _typeshed
│   │   │   │   ├── __init__.data.json
│   │   │   │   ├── __init__.meta.json
│   │   │   │   ├── importlib.data.json
│   │   │   │   ├── importlib.meta.json
│   │   │   │   ├── xml.data.json
│   │   │   │   └── xml.meta.json
│   │   │   ├── _warnings.data.json
│   │   │   ├── _warnings.meta.json
│   │   │   ├── _weakref.data.json
│   │   │   ├── _weakref.meta.json
│   │   │   ├── _weakrefset.data.json
│   │   │   ├── _weakrefset.meta.json
│   │   │   ├── _winapi.data.json
│   │   │   ├── _winapi.meta.json
│   │   │   ├── abc.data.json
│   │   │   ├── abc.meta.json
│   │   │   ├── annotated_types
│   │   │   │   ├── __init__.data.json
│   │   │   │   └── __init__.meta.json
│   │   │   ├── anyio
│   │   │   │   ├── __init__.data.json
│   │   │   │   ├── __init__.meta.json
│   │   │   │   ├── _core
│   │   │   │   │   ├── __init__.data.json
│   │   │   │   │   ├── __init__.meta.json
│   │   │   │   │   ├── _eventloop.data.json
│   │   │   │   │   ├── _eventloop.meta.json
│   │   │   │   │   ├── _exceptions.data.json
│   │   │   │   │   ├── _exceptions.meta.json
│   │   │   │   │   ├── _fileio.data.json
│   │   │   │   │   ├── _fileio.meta.json
│   │   │   │   │   ├── _resources.data.json
│   │   │   │   │   ├── _resources.meta.json
│   │   │   │   │   ├── _signals.data.json
│   │   │   │   │   ├── _signals.meta.json
│   │   │   │   │   ├── _sockets.data.json
│   │   │   │   │   ├── _sockets.meta.json
│   │   │   │   │   ├── _streams.data.json
│   │   │   │   │   ├── _streams.meta.json
│   │   │   │   │   ├── _subprocesses.data.json
│   │   │   │   │   ├── _subprocesses.meta.json
│   │   │   │   │   ├── _synchronization.data.json
│   │   │   │   │   ├── _synchronization.meta.json
│   │   │   │   │   ├── _tasks.data.json
│   │   │   │   │   ├── _tasks.meta.json
│   │   │   │   │   ├── _testing.data.json
│   │   │   │   │   ├── _testing.meta.json
│   │   │   │   │   ├── _typedattr.data.json
│   │   │   │   │   └── _typedattr.meta.json
│   │   │   │   ├── abc
│   │   │   │   │   ├── __init__.data.json
│   │   │   │   │   ├── __init__.meta.json
│   │   │   │   │   ├── _eventloop.data.json
│   │   │   │   │   ├── _eventloop.meta.json
│   │   │   │   │   ├── _resources.data.json
│   │   │   │   │   ├── _resources.meta.json
│   │   │   │   │   ├── _sockets.data.json
│   │   │   │   │   ├── _sockets.meta.json
│   │   │   │   │   ├── _streams.data.json
│   │   │   │   │   ├── _streams.meta.json
│   │   │   │   │   ├── _subprocesses.data.json
│   │   │   │   │   ├── _subprocesses.meta.json
│   │   │   │   │   ├── _tasks.data.json
│   │   │   │   │   ├── _tasks.meta.json
│   │   │   │   │   ├── _testing.data.json
│   │   │   │   │   └── _testing.meta.json
│   │   │   │   ├── from_thread.data.json
│   │   │   │   ├── from_thread.meta.json
│   │   │   │   ├── lowlevel.data.json
│   │   │   │   ├── lowlevel.meta.json
│   │   │   │   ├── streams
│   │   │   │   │   ├── __init__.data.json
│   │   │   │   │   ├── __init__.meta.json
│   │   │   │   │   ├── memory.data.json
│   │   │   │   │   ├── memory.meta.json
│   │   │   │   │   ├── stapled.data.json
│   │   │   │   │   ├── stapled.meta.json
│   │   │   │   │   ├── tls.data.json
│   │   │   │   │   └── tls.meta.json
│   │   │   │   ├── to_thread.data.json
│   │   │   │   └── to_thread.meta.json
│   │   │   ├── app
│   │   │   │   ├── __init__.data.json
│   │   │   │   ├── __init__.meta.json
│   │   │   │   ├── api
│   │   │   │   │   ├── analyze_v2.data.json
│   │   │   │   │   ├── analyze_v2.meta.json
│   │   │   │   │   ├── index.data.json
│   │   │   │   │   └── index.meta.json
│   │   │   │   ├── api.data.json
│   │   │   │   ├── api.meta.json
│   │   │   │   ├── auth.data.json
│   │   │   │   ├── auth.meta.json
│   │   │   │   ├── database.data.json
│   │   │   │   ├── database.meta.json
│   │   │   │   ├── db
│   │   │   │   │   ├── models.data.json
│   │   │   │   │   └── models.meta.json
│   │   │   │   ├── db.data.json
│   │   │   │   ├── db.meta.json
│   │   │   │   ├── main.data.json
│   │   │   │   ├── main.meta.json
│   │   │   │   ├── migrate_db.data.json
│   │   │   │   ├── migrate_db.meta.json
│   │   │   │   ├── routers
│   │   │   │   │   ├── __init__.data.json
│   │   │   │   │   ├── __init__.meta.json
│   │   │   │   │   ├── analyze_routes.data.json
│   │   │   │   │   ├── analyze_routes.meta.json
│   │   │   │   │   ├── auth_routes.data.json
│   │   │   │   │   ├── auth_routes.meta.json
│   │   │   │   │   ├── health_routes.data.json
│   │   │   │   │   ├── health_routes.meta.json
│   │   │   │   │   ├── history_routes.data.json
│   │   │   │   │   ├── history_routes.meta.json
│   │   │   │   │   ├── optimize.data.json
│   │   │   │   │   ├── optimize.meta.json
│   │   │   │   │   ├── recommend_routes.data.json
│   │   │   │   │   ├── recommend_routes.meta.json
│   │   │   │   │   ├── resume.data.json
│   │   │   │   │   └── resume.meta.json
│   │   │   │   ├── services
│   │   │   │   │   ├── ats_score.data.json
│   │   │   │   │   ├── ats_score.meta.json
│   │   │   │   │   ├── cache_manager.data.json
│   │   │   │   │   ├── cache_manager.meta.json
│   │   │   │   │   ├── gemini_service.data.json
│   │   │   │   │   ├── gemini_service.meta.json
│   │   │   │   │   ├── recruiter_pov.data.json
│   │   │   │   │   ├── recruiter_pov.meta.json
│   │   │   │   │   ├── recruiter_rejection.data.json
│   │   │   │   │   ├── recruiter_rejection.meta.json
│   │   │   │   │   ├── rejection_engine.data.json
│   │   │   │   │   ├── rejection_engine.meta.json
│   │   │   │   │   ├── resume_parser.data.json
│   │   │   │   │   ├── resume_parser.meta.json
│   │   │   │   │   ├── resume_risk.data.json
│   │   │   │   │   ├── resume_risk.meta.json
│   │   │   │   │   ├── resume_scoring.data.json
│   │   │   │   │   ├── resume_scoring.meta.json
│   │   │   │   │   ├── role_mismatch.data.json
│   │   │   │   │   ├── role_mismatch.meta.json
│   │   │   │   │   ├── role_recommender.data.json
│   │   │   │   │   ├── role_recommender.meta.json
│   │   │   │   │   ├── similarity.data.json
│   │   │   │   │   ├── similarity.meta.json
│   │   │   │   │   ├── suggestor.data.json
│   │   │   │   │   └── suggestor.meta.json
│   │   │   │   ├── services.data.json
│   │   │   │   ├── services.meta.json
│   │   │   │   ├── tasks
│   │   │   │   │   ├── analyze_task.data.json
│   │   │   │   │   └── analyze_task.meta.json
│   │   │   │   ├── tasks.data.json
│   │   │   │   ├── tasks.meta.json
│   │   │   │   ├── utils
│   │   │   │   │   ├── auth_helpers.data.json
│   │   │   │   │   └── auth_helpers.meta.json
│   │   │   │   ├── utils.data.json
│   │   │   │   └── utils.meta.json
│   │   │   ├── argparse.data.json
│   │   │   ├── argparse.meta.json
│   │   │   ├── array.data.json
│   │   │   ├── array.meta.json
│   │   │   ├── ast.data.json
│   │   │   ├── ast.meta.json
│   │   │   ├── asyncio
│   │   │   │   ├── __init__.data.json
│   │   │   │   ├── __init__.meta.json
│   │   │   │   ├── base_events.data.json
│   │   │   │   ├── base_events.meta.json
│   │   │   │   ├── base_futures.data.json
│   │   │   │   ├── base_futures.meta.json
│   │   │   │   ├── constants.data.json
│   │   │   │   ├── constants.meta.json
│   │   │   │   ├── coroutines.data.json
│   │   │   │   ├── coroutines.meta.json
│   │   │   │   ├── events.data.json
│   │   │   │   ├── events.meta.json
│   │   │   │   ├── exceptions.data.json
│   │   │   │   ├── exceptions.meta.json
│   │   │   │   ├── futures.data.json
│   │   │   │   ├── futures.meta.json
│   │   │   │   ├── locks.data.json
│   │   │   │   ├── locks.meta.json
│   │   │   │   ├── mixins.data.json
│   │   │   │   ├── mixins.meta.json
│   │   │   │   ├── proactor_events.data.json
│   │   │   │   ├── proactor_events.meta.json
│   │   │   │   ├── protocols.data.json
│   │   │   │   ├── protocols.meta.json
│   │   │   │   ├── queues.data.json
│   │   │   │   ├── queues.meta.json
│   │   │   │   ├── runners.data.json
│   │   │   │   ├── runners.meta.json
│   │   │   │   ├── selector_events.data.json
│   │   │   │   ├── selector_events.meta.json
│   │   │   │   ├── streams.data.json
│   │   │   │   ├── streams.meta.json
│   │   │   │   ├── subprocess.data.json
│   │   │   │   ├── subprocess.meta.json
│   │   │   │   ├── taskgroups.data.json
│   │   │   │   ├── taskgroups.meta.json
│   │   │   │   ├── tasks.data.json
│   │   │   │   ├── tasks.meta.json
│   │   │   │   ├── threads.data.json
│   │   │   │   ├── threads.meta.json
│   │   │   │   ├── timeouts.data.json
│   │   │   │   ├── timeouts.meta.json
│   │   │   │   ├── transports.data.json
│   │   │   │   ├── transports.meta.json
│   │   │   │   ├── unix_events.data.json
│   │   │   │   ├── unix_events.meta.json
│   │   │   │   ├── windows_events.data.json
│   │   │   │   ├── windows_events.meta.json
│   │   │   │   ├── windows_utils.data.json
│   │   │   │   └── windows_utils.meta.json
│   │   │   ├── base64.data.json
│   │   │   ├── base64.meta.json
│   │   │   ├── binascii.data.json
│   │   │   ├── binascii.meta.json
│   │   │   ├── bisect.data.json
│   │   │   ├── bisect.meta.json
│   │   │   ├── builtins.data.json
│   │   │   ├── builtins.meta.json
│   │   │   ├── bz2.data.json
│   │   │   ├── bz2.meta.json
│   │   │   ├── codecs.data.json
│   │   │   ├── codecs.meta.json
│   │   │   ├── collections
│   │   │   │   ├── __init__.data.json
│   │   │   │   ├── __init__.meta.json
│   │   │   │   ├── abc.data.json
│   │   │   │   └── abc.meta.json
│   │   │   ├── colorsys.data.json
│   │   │   ├── colorsys.meta.json
│   │   │   ├── concurrent
│   │   │   │   ├── __init__.data.json
│   │   │   │   ├── __init__.meta.json
│   │   │   │   └── futures
│   │   │   │       ├── __init__.data.json
│   │   │   │       ├── __init__.meta.json
│   │   │   │       ├── _base.data.json
│   │   │   │       ├── _base.meta.json
│   │   │   │       ├── process.data.json
│   │   │   │       ├── process.meta.json
│   │   │   │       ├── thread.data.json
│   │   │   │       └── thread.meta.json
│   │   │   ├── configparser.data.json
│   │   │   ├── configparser.meta.json
│   │   │   ├── contextlib.data.json
│   │   │   ├── contextlib.meta.json
│   │   │   ├── contextvars.data.json
│   │   │   ├── contextvars.meta.json
│   │   │   ├── copy.data.json
│   │   │   ├── copy.meta.json
│   │   │   ├── copyreg.data.json
│   │   │   ├── copyreg.meta.json
│   │   │   ├── ctypes
│   │   │   │   ├── __init__.data.json
│   │   │   │   ├── __init__.meta.json
│   │   │   │   ├── _endian.data.json
│   │   │   │   ├── _endian.meta.json
│   │   │   │   ├── wintypes.data.json
│   │   │   │   └── wintypes.meta.json
│   │   │   ├── dataclasses.data.json
│   │   │   ├── dataclasses.meta.json
│   │   │   ├── datetime.data.json
│   │   │   ├── datetime.meta.json
│   │   │   ├── decimal.data.json
│   │   │   ├── decimal.meta.json
│   │   │   ├── dis.data.json
│   │   │   ├── dis.meta.json
│   │   │   ├── dotenv
│   │   │   │   ├── __init__.data.json
│   │   │   │   ├── __init__.meta.json
│   │   │   │   ├── main.data.json
│   │   │   │   ├── main.meta.json
│   │   │   │   ├── parser.data.json
│   │   │   │   ├── parser.meta.json
│   │   │   │   ├── variables.data.json
│   │   │   │   └── variables.meta.json
│   │   │   ├── email
│   │   │   │   ├── __init__.data.json
│   │   │   │   ├── __init__.meta.json
│   │   │   │   ├── _policybase.data.json
│   │   │   │   ├── _policybase.meta.json
│   │   │   │   ├── charset.data.json
│   │   │   │   ├── charset.meta.json
│   │   │   │   ├── contentmanager.data.json
│   │   │   │   ├── contentmanager.meta.json
│   │   │   │   ├── errors.data.json
│   │   │   │   ├── errors.meta.json
│   │   │   │   ├── header.data.json
│   │   │   │   ├── header.meta.json
│   │   │   │   ├── message.data.json
│   │   │   │   ├── message.meta.json
│   │   │   │   ├── policy.data.json
│   │   │   │   ├── policy.meta.json
│   │   │   │   ├── utils.data.json
│   │   │   │   └── utils.meta.json
│   │   │   ├── enum.data.json
│   │   │   ├── enum.meta.json
│   │   │   ├── errno.data.json
│   │   │   ├── errno.meta.json
│   │   │   ├── fastapi
│   │   │   │   ├── __init__.data.json
│   │   │   │   ├── __init__.meta.json
│   │   │   │   ├── _compat.data.json
│   │   │   │   ├── _compat.meta.json
│   │   │   │   ├── applications.data.json
│   │   │   │   ├── applications.meta.json
│   │   │   │   ├── background.data.json
│   │   │   │   ├── background.meta.json
│   │   │   │   ├── concurrency.data.json
│   │   │   │   ├── concurrency.meta.json
│   │   │   │   ├── datastructures.data.json
│   │   │   │   ├── datastructures.meta.json
│   │   │   │   ├── dependencies
│   │   │   │   │   ├── __init__.data.json
│   │   │   │   │   ├── __init__.meta.json
│   │   │   │   │   ├── models.data.json
│   │   │   │   │   ├── models.meta.json
│   │   │   │   │   ├── utils.data.json
│   │   │   │   │   └── utils.meta.json
│   │   │   │   ├── encoders.data.json
│   │   │   │   ├── encoders.meta.json
│   │   │   │   ├── exception_handlers.data.json
│   │   │   │   ├── exception_handlers.meta.json
│   │   │   │   ├── exceptions.data.json
│   │   │   │   ├── exceptions.meta.json
│   │   │   │   ├── logger.data.json
│   │   │   │   ├── logger.meta.json
│   │   │   │   ├── middleware
│   │   │   │   │   ├── __init__.data.json
│   │   │   │   │   ├── __init__.meta.json
│   │   │   │   │   ├── cors.data.json
│   │   │   │   │   └── cors.meta.json
│   │   │   │   ├── openapi
│   │   │   │   │   ├── __init__.data.json
│   │   │   │   │   ├── __init__.meta.json
│   │   │   │   │   ├── constants.data.json
│   │   │   │   │   ├── constants.meta.json
│   │   │   │   │   ├── docs.data.json
│   │   │   │   │   ├── docs.meta.json
│   │   │   │   │   ├── models.data.json
│   │   │   │   │   ├── models.meta.json
│   │   │   │   │   ├── utils.data.json
│   │   │   │   │   └── utils.meta.json
│   │   │   │   ├── param_functions.data.json
│   │   │   │   ├── param_functions.meta.json
│   │   │   │   ├── params.data.json
│   │   │   │   ├── params.meta.json
│   │   │   │   ├── requests.data.json
│   │   │   │   ├── requests.meta.json
│   │   │   │   ├── responses.data.json
│   │   │   │   ├── responses.meta.json
│   │   │   │   ├── routing.data.json
│   │   │   │   ├── routing.meta.json
│   │   │   │   ├── security
│   │   │   │   │   ├── __init__.data.json
│   │   │   │   │   ├── __init__.meta.json
│   │   │   │   │   ├── api_key.data.json
│   │   │   │   │   ├── api_key.meta.json
│   │   │   │   │   ├── base.data.json
│   │   │   │   │   ├── base.meta.json
│   │   │   │   │   ├── http.data.json
│   │   │   │   │   ├── http.meta.json
│   │   │   │   │   ├── oauth2.data.json
│   │   │   │   │   ├── oauth2.meta.json
│   │   │   │   │   ├── open_id_connect_url.data.json
│   │   │   │   │   ├── open_id_connect_url.meta.json
│   │   │   │   │   ├── utils.data.json
│   │   │   │   │   └── utils.meta.json
│   │   │   │   ├── types.data.json
│   │   │   │   ├── types.meta.json
│   │   │   │   ├── utils.data.json
│   │   │   │   ├── utils.meta.json
│   │   │   │   ├── websockets.data.json
│   │   │   │   └── websockets.meta.json
│   │   │   ├── fractions.data.json
│   │   │   ├── fractions.meta.json
│   │   │   ├── functools.data.json
│   │   │   ├── functools.meta.json
│   │   │   ├── generate_resume.data.json
│   │   │   ├── generate_resume.meta.json
│   │   │   ├── genericpath.data.json
│   │   │   ├── genericpath.meta.json
│   │   │   ├── getpass.data.json
│   │   │   ├── getpass.meta.json
│   │   │   ├── gzip.data.json
│   │   │   ├── gzip.meta.json
│   │   │   ├── hashlib.data.json
│   │   │   ├── hashlib.meta.json
│   │   │   ├── html
│   │   │   │   ├── __init__.data.json
│   │   │   │   ├── __init__.meta.json
│   │   │   │   ├── entities.data.json
│   │   │   │   └── entities.meta.json
│   │   │   ├── http
│   │   │   │   ├── __init__.data.json
│   │   │   │   ├── __init__.meta.json
│   │   │   │   ├── client.data.json
│   │   │   │   ├── client.meta.json
│   │   │   │   ├── cookies.data.json
│   │   │   │   └── cookies.meta.json
│   │   │   ├── idna
│   │   │   │   ├── __init__.data.json
│   │   │   │   ├── __init__.meta.json
│   │   │   │   ├── core.data.json
│   │   │   │   ├── core.meta.json
│   │   │   │   ├── idnadata.data.json
│   │   │   │   ├── idnadata.meta.json
│   │   │   │   ├── intranges.data.json
│   │   │   │   ├── intranges.meta.json
│   │   │   │   ├── package_data.data.json
│   │   │   │   └── package_data.meta.json
│   │   │   ├── importlib
│   │   │   │   ├── __init__.data.json
│   │   │   │   ├── __init__.meta.json
│   │   │   │   ├── _abc.data.json
│   │   │   │   ├── _abc.meta.json
│   │   │   │   ├── _bootstrap.data.json
│   │   │   │   ├── _bootstrap.meta.json
│   │   │   │   ├── _bootstrap_external.data.json
│   │   │   │   ├── _bootstrap_external.meta.json
│   │   │   │   ├── abc.data.json
│   │   │   │   ├── abc.meta.json
│   │   │   │   ├── machinery.data.json
│   │   │   │   ├── machinery.meta.json
│   │   │   │   ├── metadata
│   │   │   │   │   ├── __init__.data.json
│   │   │   │   │   ├── __init__.meta.json
│   │   │   │   │   ├── _meta.data.json
│   │   │   │   │   └── _meta.meta.json
│   │   │   │   ├── readers.data.json
│   │   │   │   ├── readers.meta.json
│   │   │   │   └── resources
│   │   │   │       ├── __init__.data.json
│   │   │   │       ├── __init__.meta.json
│   │   │   │       ├── _common.data.json
│   │   │   │       ├── _common.meta.json
│   │   │   │       ├── abc.data.json
│   │   │   │       └── abc.meta.json
│   │   │   ├── inspect.data.json
│   │   │   ├── inspect.meta.json
│   │   │   ├── io.data.json
│   │   │   ├── io.meta.json
│   │   │   ├── ipaddress.data.json
│   │   │   ├── ipaddress.meta.json
│   │   │   ├── itertools.data.json
│   │   │   ├── itertools.meta.json
│   │   │   ├── json
│   │   │   │   ├── __init__.data.json
│   │   │   │   ├── __init__.meta.json
│   │   │   │   ├── decoder.data.json
│   │   │   │   ├── decoder.meta.json
│   │   │   │   ├── encoder.data.json
│   │   │   │   └── encoder.meta.json
│   │   │   ├── keyword.data.json
│   │   │   ├── keyword.meta.json
│   │   │   ├── legacy_app.data.json
│   │   │   ├── legacy_app.meta.json
│   │   │   ├── linecache.data.json
│   │   │   ├── linecache.meta.json
│   │   │   ├── logging
│   │   │   │   ├── __init__.data.json
│   │   │   │   └── __init__.meta.json
│   │   │   ├── markdown_it
│   │   │   │   ├── __init__.data.json
│   │   │   │   ├── __init__.meta.json
│   │   │   │   ├── _punycode.data.json
│   │   │   │   ├── _punycode.meta.json
│   │   │   │   ├── common
│   │   │   │   │   ├── __init__.data.json
│   │   │   │   │   ├── __init__.meta.json
│   │   │   │   │   ├── entities.data.json
│   │   │   │   │   ├── entities.meta.json
│   │   │   │   │   ├── html_blocks.data.json
│   │   │   │   │   ├── html_blocks.meta.json
│   │   │   │   │   ├── html_re.data.json
│   │   │   │   │   ├── html_re.meta.json
│   │   │   │   │   ├── normalize_url.data.json
│   │   │   │   │   ├── normalize_url.meta.json
│   │   │   │   │   ├── utils.data.json
│   │   │   │   │   └── utils.meta.json
│   │   │   │   ├── helpers
│   │   │   │   │   ├── __init__.data.json
│   │   │   │   │   ├── __init__.meta.json
│   │   │   │   │   ├── parse_link_destination.data.json
│   │   │   │   │   ├── parse_link_destination.meta.json
│   │   │   │   │   ├── parse_link_label.data.json
│   │   │   │   │   ├── parse_link_label.meta.json
│   │   │   │   │   ├── parse_link_title.data.json
│   │   │   │   │   └── parse_link_title.meta.json
│   │   │   │   ├── main.data.json
│   │   │   │   ├── main.meta.json
│   │   │   │   ├── parser_block.data.json
│   │   │   │   ├── parser_block.meta.json
│   │   │   │   ├── parser_core.data.json
│   │   │   │   ├── parser_core.meta.json
│   │   │   │   ├── parser_inline.data.json
│   │   │   │   ├── parser_inline.meta.json
│   │   │   │   ├── presets
│   │   │   │   │   ├── __init__.data.json
│   │   │   │   │   ├── __init__.meta.json
│   │   │   │   │   ├── commonmark.data.json
│   │   │   │   │   ├── commonmark.meta.json
│   │   │   │   │   ├── default.data.json
│   │   │   │   │   ├── default.meta.json
│   │   │   │   │   ├── zero.data.json
│   │   │   │   │   └── zero.meta.json
│   │   │   │   ├── renderer.data.json
│   │   │   │   ├── renderer.meta.json
│   │   │   │   ├── ruler.data.json
│   │   │   │   ├── ruler.meta.json
│   │   │   │   ├── rules_block
│   │   │   │   │   ├── __init__.data.json
│   │   │   │   │   ├── __init__.meta.json
│   │   │   │   │   ├── blockquote.data.json
│   │   │   │   │   ├── blockquote.meta.json
│   │   │   │   │   ├── code.data.json
│   │   │   │   │   ├── code.meta.json
│   │   │   │   │   ├── fence.data.json
│   │   │   │   │   ├── fence.meta.json
│   │   │   │   │   ├── heading.data.json
│   │   │   │   │   ├── heading.meta.json
│   │   │   │   │   ├── hr.data.json
│   │   │   │   │   ├── hr.meta.json
│   │   │   │   │   ├── html_block.data.json
│   │   │   │   │   ├── html_block.meta.json
│   │   │   │   │   ├── lheading.data.json
│   │   │   │   │   ├── lheading.meta.json
│   │   │   │   │   ├── list.data.json
│   │   │   │   │   ├── list.meta.json
│   │   │   │   │   ├── paragraph.data.json
│   │   │   │   │   ├── paragraph.meta.json
│   │   │   │   │   ├── reference.data.json
│   │   │   │   │   ├── reference.meta.json
│   │   │   │   │   ├── state_block.data.json
│   │   │   │   │   ├── state_block.meta.json
│   │   │   │   │   ├── table.data.json
│   │   │   │   │   └── table.meta.json
│   │   │   │   ├── rules_core
│   │   │   │   │   ├── __init__.data.json
│   │   │   │   │   ├── __init__.meta.json
│   │   │   │   │   ├── block.data.json
│   │   │   │   │   ├── block.meta.json
│   │   │   │   │   ├── inline.data.json
│   │   │   │   │   ├── inline.meta.json
│   │   │   │   │   ├── linkify.data.json
│   │   │   │   │   ├── linkify.meta.json
│   │   │   │   │   ├── normalize.data.json
│   │   │   │   │   ├── normalize.meta.json
│   │   │   │   │   ├── replacements.data.json
│   │   │   │   │   ├── replacements.meta.json
│   │   │   │   │   ├── smartquotes.data.json
│   │   │   │   │   ├── smartquotes.meta.json
│   │   │   │   │   ├── state_core.data.json
│   │   │   │   │   ├── state_core.meta.json
│   │   │   │   │   ├── text_join.data.json
│   │   │   │   │   └── text_join.meta.json
│   │   │   │   ├── rules_inline
│   │   │   │   │   ├── __init__.data.json
│   │   │   │   │   ├── __init__.meta.json
│   │   │   │   │   ├── autolink.data.json
│   │   │   │   │   ├── autolink.meta.json
│   │   │   │   │   ├── backticks.data.json
│   │   │   │   │   ├── backticks.meta.json
│   │   │   │   │   ├── balance_pairs.data.json
│   │   │   │   │   ├── balance_pairs.meta.json
│   │   │   │   │   ├── emphasis.data.json
│   │   │   │   │   ├── emphasis.meta.json
│   │   │   │   │   ├── entity.data.json
│   │   │   │   │   ├── entity.meta.json
│   │   │   │   │   ├── escape.data.json
│   │   │   │   │   ├── escape.meta.json
│   │   │   │   │   ├── fragments_join.data.json
│   │   │   │   │   ├── fragments_join.meta.json
│   │   │   │   │   ├── html_inline.data.json
│   │   │   │   │   ├── html_inline.meta.json
│   │   │   │   │   ├── image.data.json
│   │   │   │   │   ├── image.meta.json
│   │   │   │   │   ├── link.data.json
│   │   │   │   │   ├── link.meta.json
│   │   │   │   │   ├── linkify.data.json
│   │   │   │   │   ├── linkify.meta.json
│   │   │   │   │   ├── newline.data.json
│   │   │   │   │   ├── newline.meta.json
│   │   │   │   │   ├── state_inline.data.json
│   │   │   │   │   ├── state_inline.meta.json
│   │   │   │   │   ├── strikethrough.data.json
│   │   │   │   │   ├── strikethrough.meta.json
│   │   │   │   │   ├── text.data.json
│   │   │   │   │   └── text.meta.json
│   │   │   │   ├── token.data.json
│   │   │   │   ├── token.meta.json
│   │   │   │   ├── utils.data.json
│   │   │   │   └── utils.meta.json
│   │   │   ├── math.data.json
│   │   │   ├── math.meta.json
│   │   │   ├── mdurl
│   │   │   │   ├── __init__.data.json
│   │   │   │   ├── __init__.meta.json
│   │   │   │   ├── _decode.data.json
│   │   │   │   ├── _decode.meta.json
│   │   │   │   ├── _encode.data.json
│   │   │   │   ├── _encode.meta.json
│   │   │   │   ├── _format.data.json
│   │   │   │   ├── _format.meta.json
│   │   │   │   ├── _parse.data.json
│   │   │   │   ├── _parse.meta.json
│   │   │   │   ├── _url.data.json
│   │   │   │   └── _url.meta.json
│   │   │   ├── migrate_safe.data.json
│   │   │   ├── migrate_safe.meta.json
│   │   │   ├── mimetypes.data.json
│   │   │   ├── mimetypes.meta.json
│   │   │   ├── multiprocessing
│   │   │   │   ├── __init__.data.json
│   │   │   │   ├── __init__.meta.json
│   │   │   │   ├── connection.data.json
│   │   │   │   ├── connection.meta.json
│   │   │   │   ├── context.data.json
│   │   │   │   ├── context.meta.json
│   │   │   │   ├── managers.data.json
│   │   │   │   ├── managers.meta.json
│   │   │   │   ├── pool.data.json
│   │   │   │   ├── pool.meta.json
│   │   │   │   ├── popen_fork.data.json
│   │   │   │   ├── popen_fork.meta.json
│   │   │   │   ├── popen_forkserver.data.json
│   │   │   │   ├── popen_forkserver.meta.json
│   │   │   │   ├── popen_spawn_posix.data.json
│   │   │   │   ├── popen_spawn_posix.meta.json
│   │   │   │   ├── popen_spawn_win32.data.json
│   │   │   │   ├── popen_spawn_win32.meta.json
│   │   │   │   ├── process.data.json
│   │   │   │   ├── process.meta.json
│   │   │   │   ├── queues.data.json
│   │   │   │   ├── queues.meta.json
│   │   │   │   ├── reduction.data.json
│   │   │   │   ├── reduction.meta.json
│   │   │   │   ├── shared_memory.data.json
│   │   │   │   ├── shared_memory.meta.json
│   │   │   │   ├── sharedctypes.data.json
│   │   │   │   ├── sharedctypes.meta.json
│   │   │   │   ├── spawn.data.json
│   │   │   │   ├── spawn.meta.json
│   │   │   │   ├── synchronize.data.json
│   │   │   │   ├── synchronize.meta.json
│   │   │   │   ├── util.data.json
│   │   │   │   └── util.meta.json
│   │   │   ├── ntpath.data.json
│   │   │   ├── ntpath.meta.json
│   │   │   ├── numbers.data.json
│   │   │   ├── numbers.meta.json
│   │   │   ├── opcode.data.json
│   │   │   ├── opcode.meta.json
│   │   │   ├── operator.data.json
│   │   │   ├── operator.meta.json
│   │   │   ├── os
│   │   │   │   ├── __init__.data.json
│   │   │   │   ├── __init__.meta.json
│   │   │   │   ├── path.data.json
│   │   │   │   └── path.meta.json
│   │   │   ├── pathlib
│   │   │   │   ├── __init__.data.json
│   │   │   │   └── __init__.meta.json
│   │   │   ├── pickle.data.json
│   │   │   ├── pickle.meta.json
│   │   │   ├── platform.data.json
│   │   │   ├── platform.meta.json
│   │   │   ├── posixpath.data.json
│   │   │   ├── posixpath.meta.json
│   │   │   ├── pydantic
│   │   │   │   ├── __init__.data.json
│   │   │   │   ├── __init__.meta.json
│   │   │   │   ├── _internal
│   │   │   │   │   ├── __init__.data.json
│   │   │   │   │   ├── __init__.meta.json
│   │   │   │   │   ├── _config.data.json
│   │   │   │   │   ├── _config.meta.json
│   │   │   │   │   ├── _core_metadata.data.json
│   │   │   │   │   ├── _core_metadata.meta.json
│   │   │   │   │   ├── _core_utils.data.json
│   │   │   │   │   ├── _core_utils.meta.json
│   │   │   │   │   ├── _dataclasses.data.json
│   │   │   │   │   ├── _dataclasses.meta.json
│   │   │   │   │   ├── _decorators.data.json
│   │   │   │   │   ├── _decorators.meta.json
│   │   │   │   │   ├── _decorators_v1.data.json
│   │   │   │   │   ├── _decorators_v1.meta.json
│   │   │   │   │   ├── _discriminated_union.data.json
│   │   │   │   │   ├── _discriminated_union.meta.json
│   │   │   │   │   ├── _docs_extraction.data.json
│   │   │   │   │   ├── _docs_extraction.meta.json
│   │   │   │   │   ├── _fields.data.json
│   │   │   │   │   ├── _fields.meta.json
│   │   │   │   │   ├── _forward_ref.data.json
│   │   │   │   │   ├── _forward_ref.meta.json
│   │   │   │   │   ├── _generate_schema.data.json
│   │   │   │   │   ├── _generate_schema.meta.json
│   │   │   │   │   ├── _generics.data.json
│   │   │   │   │   ├── _generics.meta.json
│   │   │   │   │   ├── _import_utils.data.json
│   │   │   │   │   ├── _import_utils.meta.json
│   │   │   │   │   ├── _internal_dataclass.data.json
│   │   │   │   │   ├── _internal_dataclass.meta.json
│   │   │   │   │   ├── _known_annotated_metadata.data.json
│   │   │   │   │   ├── _known_annotated_metadata.meta.json
│   │   │   │   │   ├── _mock_val_ser.data.json
│   │   │   │   │   ├── _mock_val_ser.meta.json
│   │   │   │   │   ├── _model_construction.data.json
│   │   │   │   │   ├── _model_construction.meta.json
│   │   │   │   │   ├── _namespace_utils.data.json
│   │   │   │   │   ├── _namespace_utils.meta.json
│   │   │   │   │   ├── _repr.data.json
│   │   │   │   │   ├── _repr.meta.json
│   │   │   │   │   ├── _schema_gather.data.json
│   │   │   │   │   ├── _schema_gather.meta.json
│   │   │   │   │   ├── _schema_generation_shared.data.json
│   │   │   │   │   ├── _schema_generation_shared.meta.json
│   │   │   │   │   ├── _serializers.data.json
│   │   │   │   │   ├── _serializers.meta.json
│   │   │   │   │   ├── _signature.data.json
│   │   │   │   │   ├── _signature.meta.json
│   │   │   │   │   ├── _typing_extra.data.json
│   │   │   │   │   ├── _typing_extra.meta.json
│   │   │   │   │   ├── _utils.data.json
│   │   │   │   │   ├── _utils.meta.json
│   │   │   │   │   ├── _validate_call.data.json
│   │   │   │   │   ├── _validate_call.meta.json
│   │   │   │   │   ├── _validators.data.json
│   │   │   │   │   └── _validators.meta.json
│   │   │   │   ├── _migration.data.json
│   │   │   │   ├── _migration.meta.json
│   │   │   │   ├── aliases.data.json
│   │   │   │   ├── aliases.meta.json
│   │   │   │   ├── annotated_handlers.data.json
│   │   │   │   ├── annotated_handlers.meta.json
│   │   │   │   ├── class_validators.data.json
│   │   │   │   ├── class_validators.meta.json
│   │   │   │   ├── color.data.json
│   │   │   │   ├── color.meta.json
│   │   │   │   ├── config.data.json
│   │   │   │   ├── config.meta.json
│   │   │   │   ├── dataclasses.data.json
│   │   │   │   ├── dataclasses.meta.json
│   │   │   │   ├── deprecated
│   │   │   │   │   ├── __init__.data.json
│   │   │   │   │   ├── __init__.meta.json
│   │   │   │   │   ├── class_validators.data.json
│   │   │   │   │   ├── class_validators.meta.json
│   │   │   │   │   ├── config.data.json
│   │   │   │   │   ├── config.meta.json
│   │   │   │   │   ├── copy_internals.data.json
│   │   │   │   │   ├── copy_internals.meta.json
│   │   │   │   │   ├── json.data.json
│   │   │   │   │   ├── json.meta.json
│   │   │   │   │   ├── parse.data.json
│   │   │   │   │   ├── parse.meta.json
│   │   │   │   │   ├── tools.data.json
│   │   │   │   │   └── tools.meta.json
│   │   │   │   ├── error_wrappers.data.json
│   │   │   │   ├── error_wrappers.meta.json
│   │   │   │   ├── errors.data.json
│   │   │   │   ├── errors.meta.json
│   │   │   │   ├── fields.data.json
│   │   │   │   ├── fields.meta.json
│   │   │   │   ├── functional_serializers.data.json
│   │   │   │   ├── functional_serializers.meta.json
│   │   │   │   ├── functional_validators.data.json
│   │   │   │   ├── functional_validators.meta.json
│   │   │   │   ├── json_schema.data.json
│   │   │   │   ├── json_schema.meta.json
│   │   │   │   ├── main.data.json
│   │   │   │   ├── main.meta.json
│   │   │   │   ├── networks.data.json
│   │   │   │   ├── networks.meta.json
│   │   │   │   ├── plugin
│   │   │   │   │   ├── __init__.data.json
│   │   │   │   │   ├── __init__.meta.json
│   │   │   │   │   ├── _schema_validator.data.json
│   │   │   │   │   └── _schema_validator.meta.json
│   │   │   │   ├── root_model.data.json
│   │   │   │   ├── root_model.meta.json
│   │   │   │   ├── schema.data.json
│   │   │   │   ├── schema.meta.json
│   │   │   │   ├── type_adapter.data.json
│   │   │   │   ├── type_adapter.meta.json
│   │   │   │   ├── types.data.json
│   │   │   │   ├── types.meta.json
│   │   │   │   ├── typing.data.json
│   │   │   │   ├── typing.meta.json
│   │   │   │   ├── utils.data.json
│   │   │   │   ├── utils.meta.json
│   │   │   │   ├── v1
│   │   │   │   │   ├── __init__.data.json
│   │   │   │   │   ├── __init__.meta.json
│   │   │   │   │   ├── annotated_types.data.json
│   │   │   │   │   ├── annotated_types.meta.json
│   │   │   │   │   ├── class_validators.data.json
│   │   │   │   │   ├── class_validators.meta.json
│   │   │   │   │   ├── color.data.json
│   │   │   │   │   ├── color.meta.json
│   │   │   │   │   ├── config.data.json
│   │   │   │   │   ├── config.meta.json
│   │   │   │   │   ├── dataclasses.data.json
│   │   │   │   │   ├── dataclasses.meta.json
│   │   │   │   │   ├── datetime_parse.data.json
│   │   │   │   │   ├── datetime_parse.meta.json
│   │   │   │   │   ├── decorator.data.json
│   │   │   │   │   ├── decorator.meta.json
│   │   │   │   │   ├── env_settings.data.json
│   │   │   │   │   ├── env_settings.meta.json
│   │   │   │   │   ├── error_wrappers.data.json
│   │   │   │   │   ├── error_wrappers.meta.json
│   │   │   │   │   ├── errors.data.json
│   │   │   │   │   ├── errors.meta.json
│   │   │   │   │   ├── fields.data.json
│   │   │   │   │   ├── fields.meta.json
│   │   │   │   │   ├── json.data.json
│   │   │   │   │   ├── json.meta.json
│   │   │   │   │   ├── main.data.json
│   │   │   │   │   ├── main.meta.json
│   │   │   │   │   ├── networks.data.json
│   │   │   │   │   ├── networks.meta.json
│   │   │   │   │   ├── parse.data.json
│   │   │   │   │   ├── parse.meta.json
│   │   │   │   │   ├── schema.data.json
│   │   │   │   │   ├── schema.meta.json
│   │   │   │   │   ├── tools.data.json
│   │   │   │   │   ├── tools.meta.json
│   │   │   │   │   ├── types.data.json
│   │   │   │   │   ├── types.meta.json
│   │   │   │   │   ├── typing.data.json
│   │   │   │   │   ├── typing.meta.json
│   │   │   │   │   ├── utils.data.json
│   │   │   │   │   ├── utils.meta.json
│   │   │   │   │   ├── validators.data.json
│   │   │   │   │   ├── validators.meta.json
│   │   │   │   │   ├── version.data.json
│   │   │   │   │   └── version.meta.json
│   │   │   │   ├── validate_call_decorator.data.json
│   │   │   │   ├── validate_call_decorator.meta.json
│   │   │   │   ├── version.data.json
│   │   │   │   ├── version.meta.json
│   │   │   │   ├── warnings.data.json
│   │   │   │   └── warnings.meta.json
│   │   │   ├── pydantic_core
│   │   │   │   ├── __init__.data.json
│   │   │   │   ├── __init__.meta.json
│   │   │   │   ├── _pydantic_core.data.json
│   │   │   │   ├── _pydantic_core.meta.json
│   │   │   │   ├── core_schema.data.json
│   │   │   │   └── core_schema.meta.json
│   │   │   ├── pydoc.data.json
│   │   │   ├── pydoc.meta.json
│   │   │   ├── pyexpat
│   │   │   │   ├── __init__.data.json
│   │   │   │   ├── __init__.meta.json
│   │   │   │   ├── errors.data.json
│   │   │   │   ├── errors.meta.json
│   │   │   │   ├── model.data.json
│   │   │   │   └── model.meta.json
│   │   │   ├── queue.data.json
│   │   │   ├── queue.meta.json
│   │   │   ├── random.data.json
│   │   │   ├── random.meta.json
│   │   │   ├── re.data.json
│   │   │   ├── re.meta.json
│   │   │   ├── rebuild_analysis_table.data.json
│   │   │   ├── rebuild_analysis_table.meta.json
│   │   │   ├── reprlib.data.json
│   │   │   ├── reprlib.meta.json
│   │   │   ├── rich
│   │   │   │   ├── __init__.data.json
│   │   │   │   ├── __init__.meta.json
│   │   │   │   ├── __main__.data.json
│   │   │   │   ├── __main__.meta.json
│   │   │   │   ├── _emoji_codes.data.json
│   │   │   │   ├── _emoji_codes.meta.json
│   │   │   │   ├── _emoji_replace.data.json
│   │   │   │   ├── _emoji_replace.meta.json
│   │   │   │   ├── _export_format.data.json
│   │   │   │   ├── _export_format.meta.json
│   │   │   │   ├── _extension.data.json
│   │   │   │   ├── _extension.meta.json
│   │   │   │   ├── _fileno.data.json
│   │   │   │   ├── _fileno.meta.json
│   │   │   │   ├── _log_render.data.json
│   │   │   │   ├── _log_render.meta.json
│   │   │   │   ├── _loop.data.json
│   │   │   │   ├── _loop.meta.json
│   │   │   │   ├── _null_file.data.json
│   │   │   │   ├── _null_file.meta.json
│   │   │   │   ├── _palettes.data.json
│   │   │   │   ├── _palettes.meta.json
│   │   │   │   ├── _pick.data.json
│   │   │   │   ├── _pick.meta.json
│   │   │   │   ├── _ratio.data.json
│   │   │   │   ├── _ratio.meta.json
│   │   │   │   ├── _spinners.data.json
│   │   │   │   ├── _spinners.meta.json
│   │   │   │   ├── _stack.data.json
│   │   │   │   ├── _stack.meta.json
│   │   │   │   ├── _timer.data.json
│   │   │   │   ├── _timer.meta.json
│   │   │   │   ├── _unicode_data
│   │   │   │   │   ├── __init__.data.json
│   │   │   │   │   ├── __init__.meta.json
│   │   │   │   │   ├── _versions.data.json
│   │   │   │   │   └── _versions.meta.json
│   │   │   │   ├── _win32_console.data.json
│   │   │   │   ├── _win32_console.meta.json
│   │   │   │   ├── _windows.data.json
│   │   │   │   ├── _windows.meta.json
│   │   │   │   ├── _windows_renderer.data.json
│   │   │   │   ├── _windows_renderer.meta.json
│   │   │   │   ├── _wrap.data.json
│   │   │   │   ├── _wrap.meta.json
│   │   │   │   ├── abc.data.json
│   │   │   │   ├── abc.meta.json
│   │   │   │   ├── align.data.json
│   │   │   │   ├── align.meta.json
│   │   │   │   ├── ansi.data.json
│   │   │   │   ├── ansi.meta.json
│   │   │   │   ├── box.data.json
│   │   │   │   ├── box.meta.json
│   │   │   │   ├── cells.data.json
│   │   │   │   ├── cells.meta.json
│   │   │   │   ├── color.data.json
│   │   │   │   ├── color.meta.json
│   │   │   │   ├── color_triplet.data.json
│   │   │   │   ├── color_triplet.meta.json
│   │   │   │   ├── columns.data.json
│   │   │   │   ├── columns.meta.json
│   │   │   │   ├── console.data.json
│   │   │   │   ├── console.meta.json
│   │   │   │   ├── constrain.data.json
│   │   │   │   ├── constrain.meta.json
│   │   │   │   ├── containers.data.json
│   │   │   │   ├── containers.meta.json
│   │   │   │   ├── control.data.json
│   │   │   │   ├── control.meta.json
│   │   │   │   ├── default_styles.data.json
│   │   │   │   ├── default_styles.meta.json
│   │   │   │   ├── emoji.data.json
│   │   │   │   ├── emoji.meta.json
│   │   │   │   ├── errors.data.json
│   │   │   │   ├── errors.meta.json
│   │   │   │   ├── file_proxy.data.json
│   │   │   │   ├── file_proxy.meta.json
│   │   │   │   ├── highlighter.data.json
│   │   │   │   ├── highlighter.meta.json
│   │   │   │   ├── json.data.json
│   │   │   │   ├── json.meta.json
│   │   │   │   ├── jupyter.data.json
│   │   │   │   ├── jupyter.meta.json
│   │   │   │   ├── live.data.json
│   │   │   │   ├── live.meta.json
│   │   │   │   ├── live_render.data.json
│   │   │   │   ├── live_render.meta.json
│   │   │   │   ├── markdown.data.json
│   │   │   │   ├── markdown.meta.json
│   │   │   │   ├── markup.data.json
│   │   │   │   ├── markup.meta.json
│   │   │   │   ├── measure.data.json
│   │   │   │   ├── measure.meta.json
│   │   │   │   ├── padding.data.json
│   │   │   │   ├── padding.meta.json
│   │   │   │   ├── pager.data.json
│   │   │   │   ├── pager.meta.json
│   │   │   │   ├── palette.data.json
│   │   │   │   ├── palette.meta.json
│   │   │   │   ├── panel.data.json
│   │   │   │   ├── panel.meta.json
│   │   │   │   ├── pretty.data.json
│   │   │   │   ├── pretty.meta.json
│   │   │   │   ├── protocol.data.json
│   │   │   │   ├── protocol.meta.json
│   │   │   │   ├── region.data.json
│   │   │   │   ├── region.meta.json
│   │   │   │   ├── repr.data.json
│   │   │   │   ├── repr.meta.json
│   │   │   │   ├── rule.data.json
│   │   │   │   ├── rule.meta.json
│   │   │   │   ├── scope.data.json
│   │   │   │   ├── scope.meta.json
│   │   │   │   ├── screen.data.json
│   │   │   │   ├── screen.meta.json
│   │   │   │   ├── segment.data.json
│   │   │   │   ├── segment.meta.json
│   │   │   │   ├── spinner.data.json
│   │   │   │   ├── spinner.meta.json
│   │   │   │   ├── status.data.json
│   │   │   │   ├── status.meta.json
│   │   │   │   ├── style.data.json
│   │   │   │   ├── style.meta.json
│   │   │   │   ├── styled.data.json
│   │   │   │   ├── styled.meta.json
│   │   │   │   ├── syntax.data.json
│   │   │   │   ├── syntax.meta.json
│   │   │   │   ├── table.data.json
│   │   │   │   ├── table.meta.json
│   │   │   │   ├── terminal_theme.data.json
│   │   │   │   ├── terminal_theme.meta.json
│   │   │   │   ├── text.data.json
│   │   │   │   ├── text.meta.json
│   │   │   │   ├── theme.data.json
│   │   │   │   ├── theme.meta.json
│   │   │   │   ├── themes.data.json
│   │   │   │   ├── themes.meta.json
│   │   │   │   ├── traceback.data.json
│   │   │   │   └── traceback.meta.json
│   │   │   ├── selectors.data.json
│   │   │   ├── selectors.meta.json
│   │   │   ├── shlex.data.json
│   │   │   ├── shlex.meta.json
│   │   │   ├── shutil.data.json
│   │   │   ├── shutil.meta.json
│   │   │   ├── signal.data.json
│   │   │   ├── signal.meta.json
│   │   │   ├── sniffio
│   │   │   │   ├── __init__.data.json
│   │   │   │   ├── __init__.meta.json
│   │   │   │   ├── _impl.data.json
│   │   │   │   ├── _impl.meta.json
│   │   │   │   ├── _version.data.json
│   │   │   │   └── _version.meta.json
│   │   │   ├── socket.data.json
│   │   │   ├── socket.meta.json
│   │   │   ├── sqlalchemy
│   │   │   │   ├── __init__.data.json
│   │   │   │   ├── __init__.meta.json
│   │   │   │   ├── connectors
│   │   │   │   │   ├── __init__.data.json
│   │   │   │   │   ├── __init__.meta.json
│   │   │   │   │   ├── asyncio.data.json
│   │   │   │   │   └── asyncio.meta.json
│   │   │   │   ├── dialects
│   │   │   │   │   ├── __init__.data.json
│   │   │   │   │   └── __init__.meta.json
│   │   │   │   ├── engine
│   │   │   │   │   ├── __init__.data.json
│   │   │   │   │   ├── __init__.meta.json
│   │   │   │   │   ├── _py_processors.data.json
│   │   │   │   │   ├── _py_processors.meta.json
│   │   │   │   │   ├── _py_row.data.json
│   │   │   │   │   ├── _py_row.meta.json
│   │   │   │   │   ├── _py_util.data.json
│   │   │   │   │   ├── _py_util.meta.json
│   │   │   │   │   ├── base.data.json
│   │   │   │   │   ├── base.meta.json
│   │   │   │   │   ├── characteristics.data.json
│   │   │   │   │   ├── characteristics.meta.json
│   │   │   │   │   ├── create.data.json
│   │   │   │   │   ├── create.meta.json
│   │   │   │   │   ├── cursor.data.json
│   │   │   │   │   ├── cursor.meta.json
│   │   │   │   │   ├── default.data.json
│   │   │   │   │   ├── default.meta.json
│   │   │   │   │   ├── events.data.json
│   │   │   │   │   ├── events.meta.json
│   │   │   │   │   ├── interfaces.data.json
│   │   │   │   │   ├── interfaces.meta.json
│   │   │   │   │   ├── mock.data.json
│   │   │   │   │   ├── mock.meta.json
│   │   │   │   │   ├── processors.data.json
│   │   │   │   │   ├── processors.meta.json
│   │   │   │   │   ├── reflection.data.json
│   │   │   │   │   ├── reflection.meta.json
│   │   │   │   │   ├── result.data.json
│   │   │   │   │   ├── result.meta.json
│   │   │   │   │   ├── row.data.json
│   │   │   │   │   ├── row.meta.json
│   │   │   │   │   ├── url.data.json
│   │   │   │   │   ├── url.meta.json
│   │   │   │   │   ├── util.data.json
│   │   │   │   │   └── util.meta.json
│   │   │   │   ├── event
│   │   │   │   │   ├── __init__.data.json
│   │   │   │   │   ├── __init__.meta.json
│   │   │   │   │   ├── api.data.json
│   │   │   │   │   ├── api.meta.json
│   │   │   │   │   ├── attr.data.json
│   │   │   │   │   ├── attr.meta.json
│   │   │   │   │   ├── base.data.json
│   │   │   │   │   ├── base.meta.json
│   │   │   │   │   ├── legacy.data.json
│   │   │   │   │   ├── legacy.meta.json
│   │   │   │   │   ├── registry.data.json
│   │   │   │   │   └── registry.meta.json
│   │   │   │   ├── exc.data.json
│   │   │   │   ├── exc.meta.json
│   │   │   │   ├── ext
│   │   │   │   │   ├── __init__.data.json
│   │   │   │   │   ├── __init__.meta.json
│   │   │   │   │   └── asyncio
│   │   │   │   │       ├── __init__.data.json
│   │   │   │   │       ├── __init__.meta.json
│   │   │   │   │       ├── base.data.json
│   │   │   │   │       ├── base.meta.json
│   │   │   │   │       ├── engine.data.json
│   │   │   │   │       ├── engine.meta.json
│   │   │   │   │       ├── exc.data.json
│   │   │   │   │       ├── exc.meta.json
│   │   │   │   │       ├── result.data.json
│   │   │   │   │       ├── result.meta.json
│   │   │   │   │       ├── scoping.data.json
│   │   │   │   │       ├── scoping.meta.json
│   │   │   │   │       ├── session.data.json
│   │   │   │   │       └── session.meta.json
│   │   │   │   ├── future
│   │   │   │   │   ├── __init__.data.json
│   │   │   │   │   ├── __init__.meta.json
│   │   │   │   │   ├── engine.data.json
│   │   │   │   │   └── engine.meta.json
│   │   │   │   ├── inspection.data.json
│   │   │   │   ├── inspection.meta.json
│   │   │   │   ├── log.data.json
│   │   │   │   ├── log.meta.json
│   │   │   │   ├── orm
│   │   │   │   │   ├── __init__.data.json
│   │   │   │   │   ├── __init__.meta.json
│   │   │   │   │   ├── _orm_constructors.data.json
│   │   │   │   │   ├── _orm_constructors.meta.json
│   │   │   │   │   ├── _typing.data.json
│   │   │   │   │   ├── _typing.meta.json
│   │   │   │   │   ├── attributes.data.json
│   │   │   │   │   ├── attributes.meta.json
│   │   │   │   │   ├── base.data.json
│   │   │   │   │   ├── base.meta.json
│   │   │   │   │   ├── bulk_persistence.data.json
│   │   │   │   │   ├── bulk_persistence.meta.json
│   │   │   │   │   ├── clsregistry.data.json
│   │   │   │   │   ├── clsregistry.meta.json
│   │   │   │   │   ├── collections.data.json
│   │   │   │   │   ├── collections.meta.json
│   │   │   │   │   ├── context.data.json
│   │   │   │   │   ├── context.meta.json
│   │   │   │   │   ├── decl_api.data.json
│   │   │   │   │   ├── decl_api.meta.json
│   │   │   │   │   ├── decl_base.data.json
│   │   │   │   │   ├── decl_base.meta.json
│   │   │   │   │   ├── dependency.data.json
│   │   │   │   │   ├── dependency.meta.json
│   │   │   │   │   ├── descriptor_props.data.json
│   │   │   │   │   ├── descriptor_props.meta.json
│   │   │   │   │   ├── dynamic.data.json
│   │   │   │   │   ├── dynamic.meta.json
│   │   │   │   │   ├── evaluator.data.json
│   │   │   │   │   ├── evaluator.meta.json
│   │   │   │   │   ├── events.data.json
│   │   │   │   │   ├── events.meta.json
│   │   │   │   │   ├── exc.data.json
│   │   │   │   │   ├── exc.meta.json
│   │   │   │   │   ├── identity.data.json
│   │   │   │   │   ├── identity.meta.json
│   │   │   │   │   ├── instrumentation.data.json
│   │   │   │   │   ├── instrumentation.meta.json
│   │   │   │   │   ├── interfaces.data.json
│   │   │   │   │   ├── interfaces.meta.json
│   │   │   │   │   ├── loading.data.json
│   │   │   │   │   ├── loading.meta.json
│   │   │   │   │   ├── mapped_collection.data.json
│   │   │   │   │   ├── mapped_collection.meta.json
│   │   │   │   │   ├── mapper.data.json
│   │   │   │   │   ├── mapper.meta.json
│   │   │   │   │   ├── path_registry.data.json
│   │   │   │   │   ├── path_registry.meta.json
│   │   │   │   │   ├── persistence.data.json
│   │   │   │   │   ├── persistence.meta.json
│   │   │   │   │   ├── properties.data.json
│   │   │   │   │   ├── properties.meta.json
│   │   │   │   │   ├── query.data.json
│   │   │   │   │   ├── query.meta.json
│   │   │   │   │   ├── relationships.data.json
│   │   │   │   │   ├── relationships.meta.json
│   │   │   │   │   ├── scoping.data.json
│   │   │   │   │   ├── scoping.meta.json
│   │   │   │   │   ├── session.data.json
│   │   │   │   │   ├── session.meta.json
│   │   │   │   │   ├── state.data.json
│   │   │   │   │   ├── state.meta.json
│   │   │   │   │   ├── state_changes.data.json
│   │   │   │   │   ├── state_changes.meta.json
│   │   │   │   │   ├── strategies.data.json
│   │   │   │   │   ├── strategies.meta.json
│   │   │   │   │   ├── strategy_options.data.json
│   │   │   │   │   ├── strategy_options.meta.json
│   │   │   │   │   ├── sync.data.json
│   │   │   │   │   ├── sync.meta.json
│   │   │   │   │   ├── unitofwork.data.json
│   │   │   │   │   ├── unitofwork.meta.json
│   │   │   │   │   ├── util.data.json
│   │   │   │   │   ├── util.meta.json
│   │   │   │   │   ├── writeonly.data.json
│   │   │   │   │   └── writeonly.meta.json
│   │   │   │   ├── pool
│   │   │   │   │   ├── __init__.data.json
│   │   │   │   │   ├── __init__.meta.json
│   │   │   │   │   ├── base.data.json
│   │   │   │   │   ├── base.meta.json
│   │   │   │   │   ├── events.data.json
│   │   │   │   │   ├── events.meta.json
│   │   │   │   │   ├── impl.data.json
│   │   │   │   │   └── impl.meta.json
│   │   │   │   ├── schema.data.json
│   │   │   │   ├── schema.meta.json
│   │   │   │   ├── sql
│   │   │   │   │   ├── __init__.data.json
│   │   │   │   │   ├── __init__.meta.json
│   │   │   │   │   ├── _dml_constructors.data.json
│   │   │   │   │   ├── _dml_constructors.meta.json
│   │   │   │   │   ├── _elements_constructors.data.json
│   │   │   │   │   ├── _elements_constructors.meta.json
│   │   │   │   │   ├── _orm_types.data.json
│   │   │   │   │   ├── _orm_types.meta.json
│   │   │   │   │   ├── _py_util.data.json
│   │   │   │   │   ├── _py_util.meta.json
│   │   │   │   │   ├── _selectable_constructors.data.json
│   │   │   │   │   ├── _selectable_constructors.meta.json
│   │   │   │   │   ├── _typing.data.json
│   │   │   │   │   ├── _typing.meta.json
│   │   │   │   │   ├── annotation.data.json
│   │   │   │   │   ├── annotation.meta.json
│   │   │   │   │   ├── base.data.json
│   │   │   │   │   ├── base.meta.json
│   │   │   │   │   ├── cache_key.data.json
│   │   │   │   │   ├── cache_key.meta.json
│   │   │   │   │   ├── coercions.data.json
│   │   │   │   │   ├── coercions.meta.json
│   │   │   │   │   ├── compiler.data.json
│   │   │   │   │   ├── compiler.meta.json
│   │   │   │   │   ├── crud.data.json
│   │   │   │   │   ├── crud.meta.json
│   │   │   │   │   ├── ddl.data.json
│   │   │   │   │   ├── ddl.meta.json
│   │   │   │   │   ├── default_comparator.data.json
│   │   │   │   │   ├── default_comparator.meta.json
│   │   │   │   │   ├── dml.data.json
│   │   │   │   │   ├── dml.meta.json
│   │   │   │   │   ├── elements.data.json
│   │   │   │   │   ├── elements.meta.json
│   │   │   │   │   ├── events.data.json
│   │   │   │   │   ├── events.meta.json
│   │   │   │   │   ├── expression.data.json
│   │   │   │   │   ├── expression.meta.json
│   │   │   │   │   ├── functions.data.json
│   │   │   │   │   ├── functions.meta.json
│   │   │   │   │   ├── lambdas.data.json
│   │   │   │   │   ├── lambdas.meta.json
│   │   │   │   │   ├── naming.data.json
│   │   │   │   │   ├── naming.meta.json
│   │   │   │   │   ├── operators.data.json
│   │   │   │   │   ├── operators.meta.json
│   │   │   │   │   ├── roles.data.json
│   │   │   │   │   ├── roles.meta.json
│   │   │   │   │   ├── schema.data.json
│   │   │   │   │   ├── schema.meta.json
│   │   │   │   │   ├── selectable.data.json
│   │   │   │   │   ├── selectable.meta.json
│   │   │   │   │   ├── sqltypes.data.json
│   │   │   │   │   ├── sqltypes.meta.json
│   │   │   │   │   ├── traversals.data.json
│   │   │   │   │   ├── traversals.meta.json
│   │   │   │   │   ├── type_api.data.json
│   │   │   │   │   ├── type_api.meta.json
│   │   │   │   │   ├── util.data.json
│   │   │   │   │   ├── util.meta.json
│   │   │   │   │   ├── visitors.data.json
│   │   │   │   │   └── visitors.meta.json
│   │   │   │   ├── types.data.json
│   │   │   │   ├── types.meta.json
│   │   │   │   └── util
│   │   │   │       ├── __init__.data.json
│   │   │   │       ├── __init__.meta.json
│   │   │   │       ├── _collections.data.json
│   │   │   │       ├── _collections.meta.json
│   │   │   │       ├── _concurrency_py3k.data.json
│   │   │   │       ├── _concurrency_py3k.meta.json
│   │   │   │       ├── _has_cy.data.json
│   │   │   │       ├── _has_cy.meta.json
│   │   │   │       ├── _py_collections.data.json
│   │   │   │       ├── _py_collections.meta.json
│   │   │   │       ├── compat.data.json
│   │   │   │       ├── compat.meta.json
│   │   │   │       ├── concurrency.data.json
│   │   │   │       ├── concurrency.meta.json
│   │   │   │       ├── deprecations.data.json
│   │   │   │       ├── deprecations.meta.json
│   │   │   │       ├── langhelpers.data.json
│   │   │   │       ├── langhelpers.meta.json
│   │   │   │       ├── preloaded.data.json
│   │   │   │       ├── preloaded.meta.json
│   │   │   │       ├── queue.data.json
│   │   │   │       ├── queue.meta.json
│   │   │   │       ├── topological.data.json
│   │   │   │       ├── topological.meta.json
│   │   │   │       ├── typing.data.json
│   │   │   │       └── typing.meta.json
│   │   │   ├── sqlite3
│   │   │   │   ├── __init__.data.json
│   │   │   │   ├── __init__.meta.json
│   │   │   │   ├── dbapi2.data.json
│   │   │   │   └── dbapi2.meta.json
│   │   │   ├── sre_compile.data.json
│   │   │   ├── sre_compile.meta.json
│   │   │   ├── sre_constants.data.json
│   │   │   ├── sre_constants.meta.json
│   │   │   ├── sre_parse.data.json
│   │   │   ├── sre_parse.meta.json
│   │   │   ├── ssl.data.json
│   │   │   ├── ssl.meta.json
│   │   │   ├── starlette
│   │   │   │   ├── __init__.data.json
│   │   │   │   ├── __init__.meta.json
│   │   │   │   ├── _compat.data.json
│   │   │   │   ├── _compat.meta.json
│   │   │   │   ├── _exception_handler.data.json
│   │   │   │   ├── _exception_handler.meta.json
│   │   │   │   ├── _utils.data.json
│   │   │   │   ├── _utils.meta.json
│   │   │   │   ├── applications.data.json
│   │   │   │   ├── applications.meta.json
│   │   │   │   ├── background.data.json
│   │   │   │   ├── background.meta.json
│   │   │   │   ├── concurrency.data.json
│   │   │   │   ├── concurrency.meta.json
│   │   │   │   ├── convertors.data.json
│   │   │   │   ├── convertors.meta.json
│   │   │   │   ├── datastructures.data.json
│   │   │   │   ├── datastructures.meta.json
│   │   │   │   ├── exceptions.data.json
│   │   │   │   ├── exceptions.meta.json
│   │   │   │   ├── formparsers.data.json
│   │   │   │   ├── formparsers.meta.json
│   │   │   │   ├── middleware
│   │   │   │   │   ├── __init__.data.json
│   │   │   │   │   ├── __init__.meta.json
│   │   │   │   │   ├── base.data.json
│   │   │   │   │   ├── base.meta.json
│   │   │   │   │   ├── cors.data.json
│   │   │   │   │   ├── cors.meta.json
│   │   │   │   │   ├── errors.data.json
│   │   │   │   │   ├── errors.meta.json
│   │   │   │   │   ├── exceptions.data.json
│   │   │   │   │   └── exceptions.meta.json
│   │   │   │   ├── requests.data.json
│   │   │   │   ├── requests.meta.json
│   │   │   │   ├── responses.data.json
│   │   │   │   ├── responses.meta.json
│   │   │   │   ├── routing.data.json
│   │   │   │   ├── routing.meta.json
│   │   │   │   ├── status.data.json
│   │   │   │   ├── status.meta.json
│   │   │   │   ├── types.data.json
│   │   │   │   ├── types.meta.json
│   │   │   │   ├── websockets.data.json
│   │   │   │   └── websockets.meta.json
│   │   │   ├── stat.data.json
│   │   │   ├── stat.meta.json
│   │   │   ├── statistics.data.json
│   │   │   ├── statistics.meta.json
│   │   │   ├── string
│   │   │   │   ├── __init__.data.json
│   │   │   │   └── __init__.meta.json
│   │   │   ├── struct.data.json
│   │   │   ├── struct.meta.json
│   │   │   ├── subprocess.data.json
│   │   │   ├── subprocess.meta.json
│   │   │   ├── sys
│   │   │   │   ├── __init__.data.json
│   │   │   │   └── __init__.meta.json
│   │   │   ├── sysconfig.data.json
│   │   │   ├── sysconfig.meta.json
│   │   │   ├── tarfile.data.json
│   │   │   ├── tarfile.meta.json
│   │   │   ├── tempfile.data.json
│   │   │   ├── tempfile.meta.json
│   │   │   ├── test_auth.data.json
│   │   │   ├── test_auth.meta.json
│   │   │   ├── test_endpoints.data.json
│   │   │   ├── test_endpoints.meta.json
│   │   │   ├── textwrap.data.json
│   │   │   ├── textwrap.meta.json
│   │   │   ├── threading.data.json
│   │   │   ├── threading.meta.json
│   │   │   ├── time.data.json
│   │   │   ├── time.meta.json
│   │   │   ├── traceback.data.json
│   │   │   ├── traceback.meta.json
│   │   │   ├── types.data.json
│   │   │   ├── types.meta.json
│   │   │   ├── typing.data.json
│   │   │   ├── typing.meta.json
│   │   │   ├── typing_extensions.data.json
│   │   │   ├── typing_extensions.meta.json
│   │   │   ├── typing_inspection
│   │   │   │   ├── __init__.data.json
│   │   │   │   ├── __init__.meta.json
│   │   │   │   ├── introspection.data.json
│   │   │   │   ├── introspection.meta.json
│   │   │   │   ├── typing_objects.data.json
│   │   │   │   └── typing_objects.meta.json
│   │   │   ├── unicodedata.data.json
│   │   │   ├── unicodedata.meta.json
│   │   │   ├── urllib
│   │   │   │   ├── __init__.data.json
│   │   │   │   ├── __init__.meta.json
│   │   │   │   ├── parse.data.json
│   │   │   │   └── parse.meta.json
│   │   │   ├── uuid.data.json
│   │   │   ├── uuid.meta.json
│   │   │   ├── warnings.data.json
│   │   │   ├── warnings.meta.json
│   │   │   ├── weakref.data.json
│   │   │   ├── weakref.meta.json
│   │   │   ├── xml
│   │   │   │   ├── __init__.data.json
│   │   │   │   ├── __init__.meta.json
│   │   │   │   ├── dom
│   │   │   │   │   ├── __init__.data.json
│   │   │   │   │   ├── __init__.meta.json
│   │   │   │   │   ├── domreg.data.json
│   │   │   │   │   ├── domreg.meta.json
│   │   │   │   │   ├── minicompat.data.json
│   │   │   │   │   ├── minicompat.meta.json
│   │   │   │   │   ├── minidom.data.json
│   │   │   │   │   ├── minidom.meta.json
│   │   │   │   │   ├── xmlbuilder.data.json
│   │   │   │   │   └── xmlbuilder.meta.json
│   │   │   │   ├── parsers
│   │   │   │   │   ├── __init__.data.json
│   │   │   │   │   ├── __init__.meta.json
│   │   │   │   │   └── expat
│   │   │   │   │       ├── __init__.data.json
│   │   │   │   │       └── __init__.meta.json
│   │   │   │   └── sax
│   │   │   │       ├── __init__.data.json
│   │   │   │       ├── __init__.meta.json
│   │   │   │       ├── _exceptions.data.json
│   │   │   │       ├── _exceptions.meta.json
│   │   │   │       ├── handler.data.json
│   │   │   │       ├── handler.meta.json
│   │   │   │       ├── xmlreader.data.json
│   │   │   │       └── xmlreader.meta.json
│   │   │   ├── zipfile
│   │   │   │   ├── __init__.data.json
│   │   │   │   └── __init__.meta.json
│   │   │   ├── zipimport.data.json
│   │   │   ├── zipimport.meta.json
│   │   │   ├── zlib.data.json
│   │   │   ├── zlib.meta.json
│   │   │   └── zoneinfo
│   │   │       ├── __init__.data.json
│   │   │       ├── __init__.meta.json
│   │   │       ├── _common.data.json
│   │   │       ├── _common.meta.json
│   │   │       ├── _tzpath.data.json
│   │   │       └── _tzpath.meta.json
│   │   ├── CACHEDIR.TAG
│   │   └── missing_stubs
│   ├── .pytest_cache
│   │   ├── .gitignore
│   │   ├── CACHEDIR.TAG
│   │   ├── README.md
│   │   └── v
│   │       └── cache
│   │           ├── lastfailed
│   │           └── nodeids
│   ├── .python-version
│   ├── .ruff_cache
│   │   ├── .gitignore
│   │   ├── 0.15.4
│   │   │   ├── 10073205667726042156
│   │   │   ├── 13364524552644910539
│   │   │   ├── 14418955161346600618
│   │   │   ├── 14902056235196557768
│   │   │   ├── 16198963881876008971
│   │   │   ├── 4349167244384253906
│   │   │   └── 5939891309879527438
│   │   └── CACHEDIR.TAG
│   ├── .vercel
│   │   ├── README.txt
│   │   └── project.json
│   ├── ADVERSARIAL_INTELLIGENCE_REPORT.md
│   ├── EAHIYA_RESUME.pdf
│   ├── INTELLIGENCE_BENCHMARK_REPORT.md
│   ├── PERFORMANCE_REPORT.md
│   ├── Procfile
│   ├── REAL_WORLD_VALIDATION_REPORT.md
│   ├── alembic
│   │   ├── README
│   │   ├── env.py
│   │   ├── script.py.mako
│   │   └── versions
│   │       ├── 7e08f808cc5a_initial_baseline_migration.py
│   │       ├── db1153bf8512_add_reset_password_token_and_expires_at_.py
│   │       └── e66a395d5c91_add_skills_to_analysis_history.py
│   ├── alembic.ini
│   ├── app
│   │   ├── PERFORMANCE_REPORT.md
│   │   ├── REAL_WORLD_VALIDATION_REPORT.md
│   │   ├── __init__.py
│   │   ├── api
│   │   │   ├── analyze_v2.py
│   │   │   └── index.py
│   │   ├── auth.py
│   │   ├── billing_plans.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── db
│   │   │   └── models.py
│   │   ├── evaluation
│   │   │   ├── adversarial_runner.py
│   │   │   ├── benchmark_dataset.py
│   │   │   ├── evaluation_runner.py
│   │   │   └── real_world
│   │   │       ├── real_world_dataset.py
│   │   │       └── real_world_runner.py
│   │   ├── experimental
│   │   │   ├── EXPERIMENTAL_LIMITATIONS.md
│   │   │   ├── README.md
│   │   │   ├── RESUME_PIPELINE_AUDIT.md
│   │   │   ├── SEMANTIC_EVALUATION_REPORT.md
│   │   │   ├── benchmark_semantic.py
│   │   │   ├── candidate_profile_builder.py
│   │   │   ├── embedding_cache.py
│   │   │   ├── intelligence_extractor.py
│   │   │   ├── semantic_matcher.py
│   │   │   ├── test_experimental.py
│   │   │   ├── test_smartmatch_recovery.py
│   │   │   └── trace_smartmatch.py
│   │   ├── limiter_config.py
│   │   ├── main.py
│   │   ├── providers
│   │   │   ├── base_provider.py
│   │   │   ├── gemini_provider.py
│   │   │   ├── mock_provider.py
│   │   │   ├── nvidia_provider.py
│   │   │   └── openrouter_provider.py
│   │   ├── routers
│   │   │   ├── __init__.py
│   │   │   ├── analyze_routes.py
│   │   │   ├── auth_routes.py
│   │   │   ├── billing_routes.py
│   │   │   ├── career_intelligence_routes.py
│   │   │   ├── career_progression_routes.py
│   │   │   ├── cover_letter.py
│   │   │   ├── dsa_routes.py
│   │   │   ├── feedback_routes.py
│   │   │   ├── health_routes.py
│   │   │   ├── history_routes.py
│   │   │   ├── intelligence_routes.py
│   │   │   ├── interview_questions.py
│   │   │   ├── optimize.py
│   │   │   ├── profile_routes.py
│   │   │   ├── recommend_routes.py
│   │   │   └── resume.py
│   │   ├── schemas
│   │   ├── services
│   │   │   ├── achievement_service.py
│   │   │   ├── adaptive_learning_service.py
│   │   │   ├── adversarial_defense.py
│   │   │   ├── ats_score.py
│   │   │   ├── billing_service.py
│   │   │   ├── cache_manager.py
│   │   │   ├── career_feedback_service.py
│   │   │   ├── career_goal_service.py
│   │   │   ├── career_growth_engine.py
│   │   │   ├── career_insight_service.py
│   │   │   ├── career_memory_service.py
│   │   │   ├── career_mission_service.py
│   │   │   ├── career_profile_service.py
│   │   │   ├── career_progression.py
│   │   │   ├── career_streak_service.py
│   │   │   ├── career_trajectory.py
│   │   │   ├── communication_service.py
│   │   │   ├── daily_brief_service.py
│   │   │   ├── dsa_execution_service.py
│   │   │   ├── dsa_intelligence_service.py
│   │   │   ├── dsa_seed_service.py
│   │   │   ├── feedback_service.py
│   │   │   ├── insight_ranking_service.py
│   │   │   ├── intelligence_bridge.py
│   │   │   ├── intelligence_engine
│   │   │   ├── llm_gateway.py
│   │   │   ├── llm_resume_service.py
│   │   │   ├── llm_scoring_engine.py
│   │   │   ├── logger_service.py
│   │   │   ├── market_intelligence_service.py
│   │   │   ├── opportunity_followup_service.py
│   │   │   ├── opportunity_intelligence.py
│   │   │   ├── opportunity_service.py
│   │   │   ├── opportunity_tracker_service.py
│   │   │   ├── performance_monitor.py
│   │   │   ├── recruiter_pov.py
│   │   │   ├── recruiter_rejection.py
│   │   │   ├── recruiter_simulator.py
│   │   │   ├── rejection_engine.py
│   │   │   ├── resume_comparison_service.py
│   │   │   ├── resume_parser.py
│   │   │   ├── resume_risk.py
│   │   │   ├── resume_scoring.py
│   │   │   ├── role_database.py
│   │   │   ├── role_mismatch.py
│   │   │   ├── role_recommender.py
│   │   │   ├── similarity.py
│   │   │   ├── suggestor.py
│   │   │   └── voice
│   │   │       ├── azure_provider.py
│   │   │       ├── base_provider.py
│   │   │       ├── exceptions.py
│   │   │       ├── mock_provider.py
│   │   │       ├── openrouter_provider.py
│   │   │       ├── persona_registry.py
│   │   │       ├── provider_factory.py
│   │   │       ├── ssml_orchestrator.py
│   │   │       └── voice_types.py
│   │   ├── tasks
│   │   │   └── analyze_task.py
│   │   └── utils
│   │       ├── auth_helpers.py
│   │       ├── credit_gate.py
│   │       ├── heuristics.py
│   │       └── prompt_sanitizer.py
│   ├── docs
│   │   ├── AI_INFRASTRUCTURE_ARCHITECTURE.md
│   │   ├── PROMPT_SECURITY_GUIDE.md
│   │   └── PROVIDER_FALLBACK_SYSTEM.md
│   ├── feedback
│   ├── generate_resume.py
│   ├── legacy_app.py
│   ├── migrate_safe.py
│   ├── migrate_track3.py
│   ├── migrate_track4.py
│   ├── neura_reports.db
│   ├── neurahire.db
│   ├── nixpacks.toml
│   ├── out.txt
│   ├── rebuild_analysis_table.py
│   ├── render.yaml
│   ├── requirements.txt
│   ├── runtime.txt
│   ├── sample_resume.pdf
│   ├── scripts
│   │   └── add_problems.py
│   ├── start.sh
│   ├── test.db
│   ├── test_azure.py
│   ├── test_azure_config.py
│   ├── test_career_intelligence.py
│   ├── test_career_progression.py
│   ├── test_error.log
│   ├── test_gemini_api.py
│   ├── test_interview.py
│   ├── test_llama.py
│   ├── test_llm.py
│   ├── test_nvidia_api.py
│   ├── test_openrouter_api.py
│   ├── test_or.py
│   ├── test_output.txt
│   ├── test_prompt.py
│   ├── test_provider.py
│   ├── test_results.log
│   ├── test_results_utf8.txt
│   ├── test_scoring_accuracy.py
│   ├── tests
│   │   ├── test_achievements.py
│   │   ├── test_adaptive_signals.py
│   │   ├── test_career_feedback.py
│   │   ├── test_career_goals.py
│   │   ├── test_career_insights.py
│   │   ├── test_career_streaks.py
│   │   ├── test_closed_beta.py
│   │   ├── test_communication_workspace.py
│   │   ├── test_confidence_calibration.py
│   │   ├── test_daily_brief.py
│   │   ├── test_e2e_user_journeys.py
│   │   ├── test_intelligence.py
│   │   ├── test_layout_intelligence.py
│   │   ├── test_llm_gateway.py
│   │   ├── test_main.py
│   │   ├── test_market_intelligence.py
│   │   ├── test_opportunity.py
│   │   ├── test_opportunity_followup.py
│   │   ├── test_opportunity_tracker.py
│   │   ├── test_resume_comparison.py
│   │   ├── test_signal_hierarchy.py
│   │   ├── test_student_calibration.py
│   │   └── test_weekly_missions.py
│   ├── uploads
│   │   └── reports.json
│   ├── validate_ontology.py
│   ├── venv_py311
│   │   ├── Include
│   │   │   └── site
│   │   │       └── python3.11
│   │   │           └── greenlet
│   │   │               └── greenlet.h
│   │   ├── Lib
│   │   │   └── site-packages
│   │   │       ├── 81d243bd2c585b0f4821__mypyc.cp311-win_amd64.pyd
│   │   │       ├── PyMuPDF-1.24.10.dist-info
│   │   │       │   ├── COPYING
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── README.md
│   │   │       │   ├── RECORD
│   │   │       │   ├── REQUESTED
│   │   │       │   ├── WHEEL
│   │   │       │   └── entry_points.txt
│   │   │       ├── PyMuPDFb-1.24.10.dist-info
│   │   │       │   ├── COPYING
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── README.md
│   │   │       │   ├── RECORD
│   │   │       │   └── WHEEL
│   │   │       ├── PyPDF2
│   │   │       │   ├── __init__.py
│   │   │       │   ├── _cmap.py
│   │   │       │   ├── _codecs
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── adobe_glyphs.py
│   │   │       │   │   ├── pdfdoc.py
│   │   │       │   │   ├── std.py
│   │   │       │   │   ├── symbol.py
│   │   │       │   │   └── zapfding.py
│   │   │       │   ├── _encryption.py
│   │   │       │   ├── _merger.py
│   │   │       │   ├── _page.py
│   │   │       │   ├── _protocols.py
│   │   │       │   ├── _reader.py
│   │   │       │   ├── _security.py
│   │   │       │   ├── _utils.py
│   │   │       │   ├── _version.py
│   │   │       │   ├── _writer.py
│   │   │       │   ├── constants.py
│   │   │       │   ├── errors.py
│   │   │       │   ├── filters.py
│   │   │       │   ├── generic
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _annotations.py
│   │   │       │   │   ├── _base.py
│   │   │       │   │   ├── _data_structures.py
│   │   │       │   │   ├── _fit.py
│   │   │       │   │   ├── _outline.py
│   │   │       │   │   ├── _rectangle.py
│   │   │       │   │   └── _utils.py
│   │   │       │   ├── pagerange.py
│   │   │       │   ├── papersizes.py
│   │   │       │   ├── py.typed
│   │   │       │   ├── types.py
│   │   │       │   └── xmp.py
│   │   │       ├── _cffi_backend.cp311-win_amd64.pyd
│   │   │       ├── _distutils_hack
│   │   │       │   ├── __init__.py
│   │   │       │   └── override.py
│   │   │       ├── _pytest
│   │   │       │   ├── __init__.py
│   │   │       │   ├── _argcomplete.py
│   │   │       │   ├── _code
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── code.py
│   │   │       │   │   └── source.py
│   │   │       │   ├── _io
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── pprint.py
│   │   │       │   │   ├── saferepr.py
│   │   │       │   │   ├── terminalwriter.py
│   │   │       │   │   └── wcwidth.py
│   │   │       │   ├── _py
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── error.py
│   │   │       │   │   └── path.py
│   │   │       │   ├── _version.py
│   │   │       │   ├── assertion
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── rewrite.py
│   │   │       │   │   ├── truncate.py
│   │   │       │   │   └── util.py
│   │   │       │   ├── cacheprovider.py
│   │   │       │   ├── capture.py
│   │   │       │   ├── compat.py
│   │   │       │   ├── config
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── argparsing.py
│   │   │       │   │   ├── compat.py
│   │   │       │   │   ├── exceptions.py
│   │   │       │   │   └── findpaths.py
│   │   │       │   ├── debugging.py
│   │   │       │   ├── deprecated.py
│   │   │       │   ├── doctest.py
│   │   │       │   ├── faulthandler.py
│   │   │       │   ├── fixtures.py
│   │   │       │   ├── freeze_support.py
│   │   │       │   ├── helpconfig.py
│   │   │       │   ├── hookspec.py
│   │   │       │   ├── junitxml.py
│   │   │       │   ├── legacypath.py
│   │   │       │   ├── logging.py
│   │   │       │   ├── main.py
│   │   │       │   ├── mark
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── expression.py
│   │   │       │   │   └── structures.py
│   │   │       │   ├── monkeypatch.py
│   │   │       │   ├── nodes.py
│   │   │       │   ├── outcomes.py
│   │   │       │   ├── pastebin.py
│   │   │       │   ├── pathlib.py
│   │   │       │   ├── py.typed
│   │   │       │   ├── pytester.py
│   │   │       │   ├── pytester_assertions.py
│   │   │       │   ├── python.py
│   │   │       │   ├── python_api.py
│   │   │       │   ├── raises.py
│   │   │       │   ├── recwarn.py
│   │   │       │   ├── reports.py
│   │   │       │   ├── runner.py
│   │   │       │   ├── scope.py
│   │   │       │   ├── setuponly.py
│   │   │       │   ├── setupplan.py
│   │   │       │   ├── skipping.py
│   │   │       │   ├── stash.py
│   │   │       │   ├── stepwise.py
│   │   │       │   ├── subtests.py
│   │   │       │   ├── terminal.py
│   │   │       │   ├── terminalprogress.py
│   │   │       │   ├── threadexception.py
│   │   │       │   ├── timing.py
│   │   │       │   ├── tmpdir.py
│   │   │       │   ├── tracemalloc.py
│   │   │       │   ├── unittest.py
│   │   │       │   ├── unraisableexception.py
│   │   │       │   ├── warning_types.py
│   │   │       │   └── warnings.py
│   │   │       ├── aiohappyeyeballs
│   │   │       │   ├── __init__.py
│   │   │       │   ├── _staggered.py
│   │   │       │   ├── impl.py
│   │   │       │   ├── py.typed
│   │   │       │   ├── types.py
│   │   │       │   └── utils.py
│   │   │       ├── aiohappyeyeballs-2.6.2.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   └── licenses
│   │   │       │       └── LICENSE
│   │   │       ├── aiohttp
│   │   │       │   ├── .hash
│   │   │       │   │   ├── _cparser.pxd.hash
│   │   │       │   │   ├── _find_header.pxd.hash
│   │   │       │   │   ├── _http_parser.pyx.hash
│   │   │       │   │   ├── _http_writer.pyx.hash
│   │   │       │   │   └── hdrs.py.hash
│   │   │       │   ├── __init__.py
│   │   │       │   ├── _cookie_helpers.py
│   │   │       │   ├── _cparser.pxd
│   │   │       │   ├── _find_header.pxd
│   │   │       │   ├── _headers.pxi
│   │   │       │   ├── _http_parser.cp311-win_amd64.pyd
│   │   │       │   ├── _http_parser.pyx
│   │   │       │   ├── _http_writer.cp311-win_amd64.pyd
│   │   │       │   ├── _http_writer.pyx
│   │   │       │   ├── _websocket
│   │   │       │   │   ├── .hash
│   │   │       │   │   │   ├── mask.pxd.hash
│   │   │       │   │   │   ├── mask.pyx.hash
│   │   │       │   │   │   └── reader_c.pxd.hash
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── helpers.py
│   │   │       │   │   ├── mask.cp311-win_amd64.pyd
│   │   │       │   │   ├── mask.pxd
│   │   │       │   │   ├── mask.pyx
│   │   │       │   │   ├── models.py
│   │   │       │   │   ├── reader.py
│   │   │       │   │   ├── reader_c.cp311-win_amd64.pyd
│   │   │       │   │   ├── reader_c.pxd
│   │   │       │   │   ├── reader_c.py
│   │   │       │   │   ├── reader_py.py
│   │   │       │   │   └── writer.py
│   │   │       │   ├── abc.py
│   │   │       │   ├── base_protocol.py
│   │   │       │   ├── client.py
│   │   │       │   ├── client_exceptions.py
│   │   │       │   ├── client_middleware_digest_auth.py
│   │   │       │   ├── client_middlewares.py
│   │   │       │   ├── client_proto.py
│   │   │       │   ├── client_reqrep.py
│   │   │       │   ├── client_ws.py
│   │   │       │   ├── compression_utils.py
│   │   │       │   ├── connector.py
│   │   │       │   ├── cookiejar.py
│   │   │       │   ├── formdata.py
│   │   │       │   ├── hdrs.py
│   │   │       │   ├── helpers.py
│   │   │       │   ├── http.py
│   │   │       │   ├── http_exceptions.py
│   │   │       │   ├── http_parser.py
│   │   │       │   ├── http_websocket.py
│   │   │       │   ├── http_writer.py
│   │   │       │   ├── log.py
│   │   │       │   ├── multipart.py
│   │   │       │   ├── payload.py
│   │   │       │   ├── payload_streamer.py
│   │   │       │   ├── py.typed
│   │   │       │   ├── pytest_plugin.py
│   │   │       │   ├── resolver.py
│   │   │       │   ├── streams.py
│   │   │       │   ├── tcp_helpers.py
│   │   │       │   ├── test_utils.py
│   │   │       │   ├── tracing.py
│   │   │       │   ├── typedefs.py
│   │   │       │   ├── web.py
│   │   │       │   ├── web_app.py
│   │   │       │   ├── web_exceptions.py
│   │   │       │   ├── web_fileresponse.py
│   │   │       │   ├── web_log.py
│   │   │       │   ├── web_middlewares.py
│   │   │       │   ├── web_protocol.py
│   │   │       │   ├── web_request.py
│   │   │       │   ├── web_response.py
│   │   │       │   ├── web_routedef.py
│   │   │       │   ├── web_runner.py
│   │   │       │   ├── web_server.py
│   │   │       │   ├── web_urldispatcher.py
│   │   │       │   ├── web_ws.py
│   │   │       │   └── worker.py
│   │   │       ├── aiohttp-3.14.1.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   ├── licenses
│   │   │       │   │   ├── LICENSE.txt
│   │   │       │   │   └── vendor
│   │   │       │   │       └── llhttp
│   │   │       │   │           └── LICENSE
│   │   │       │   └── top_level.txt
│   │   │       ├── aiosignal
│   │   │       │   ├── __init__.py
│   │   │       │   └── py.typed
│   │   │       ├── aiosignal-1.4.0.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   ├── licenses
│   │   │       │   │   └── LICENSE
│   │   │       │   └── top_level.txt
│   │   │       ├── annotated_doc
│   │   │       │   ├── __init__.py
│   │   │       │   ├── main.py
│   │   │       │   └── py.typed
│   │   │       ├── annotated_doc-0.0.4.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   ├── entry_points.txt
│   │   │       │   └── licenses
│   │   │       │       └── LICENSE
│   │   │       ├── annotated_types
│   │   │       │   ├── __init__.py
│   │   │       │   ├── py.typed
│   │   │       │   └── test_cases.py
│   │   │       ├── annotated_types-0.7.0.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   └── licenses
│   │   │       │       └── LICENSE
│   │   │       ├── anyio
│   │   │       │   ├── __init__.py
│   │   │       │   ├── _backends
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _asyncio.py
│   │   │       │   │   └── _trio.py
│   │   │       │   ├── _core
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _eventloop.py
│   │   │       │   │   ├── _exceptions.py
│   │   │       │   │   ├── _fileio.py
│   │   │       │   │   ├── _resources.py
│   │   │       │   │   ├── _signals.py
│   │   │       │   │   ├── _sockets.py
│   │   │       │   │   ├── _streams.py
│   │   │       │   │   ├── _subprocesses.py
│   │   │       │   │   ├── _synchronization.py
│   │   │       │   │   ├── _tasks.py
│   │   │       │   │   ├── _testing.py
│   │   │       │   │   └── _typedattr.py
│   │   │       │   ├── abc
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _eventloop.py
│   │   │       │   │   ├── _resources.py
│   │   │       │   │   ├── _sockets.py
│   │   │       │   │   ├── _streams.py
│   │   │       │   │   ├── _subprocesses.py
│   │   │       │   │   ├── _tasks.py
│   │   │       │   │   └── _testing.py
│   │   │       │   ├── from_thread.py
│   │   │       │   ├── lowlevel.py
│   │   │       │   ├── py.typed
│   │   │       │   ├── pytest_plugin.py
│   │   │       │   ├── streams
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── buffered.py
│   │   │       │   │   ├── file.py
│   │   │       │   │   ├── memory.py
│   │   │       │   │   ├── stapled.py
│   │   │       │   │   ├── text.py
│   │   │       │   │   └── tls.py
│   │   │       │   ├── to_process.py
│   │   │       │   └── to_thread.py
│   │   │       ├── anyio-4.3.0.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── LICENSE
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── REQUESTED
│   │   │       │   ├── WHEEL
│   │   │       │   ├── entry_points.txt
│   │   │       │   └── top_level.txt
│   │   │       ├── apiclient
│   │   │       │   └── __init__.py
│   │   │       ├── attr
│   │   │       │   ├── __init__.py
│   │   │       │   ├── __init__.pyi
│   │   │       │   ├── _cmp.py
│   │   │       │   ├── _cmp.pyi
│   │   │       │   ├── _compat.py
│   │   │       │   ├── _config.py
│   │   │       │   ├── _funcs.py
│   │   │       │   ├── _make.py
│   │   │       │   ├── _next_gen.py
│   │   │       │   ├── _typing_compat.pyi
│   │   │       │   ├── _version_info.py
│   │   │       │   ├── _version_info.pyi
│   │   │       │   ├── converters.py
│   │   │       │   ├── converters.pyi
│   │   │       │   ├── exceptions.py
│   │   │       │   ├── exceptions.pyi
│   │   │       │   ├── filters.py
│   │   │       │   ├── filters.pyi
│   │   │       │   ├── py.typed
│   │   │       │   ├── setters.py
│   │   │       │   ├── setters.pyi
│   │   │       │   ├── validators.py
│   │   │       │   └── validators.pyi
│   │   │       ├── attrs
│   │   │       │   ├── __init__.py
│   │   │       │   ├── __init__.pyi
│   │   │       │   ├── converters.py
│   │   │       │   ├── exceptions.py
│   │   │       │   ├── filters.py
│   │   │       │   ├── py.typed
│   │   │       │   ├── setters.py
│   │   │       │   └── validators.py
│   │   │       ├── attrs-26.1.0.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   └── licenses
│   │   │       │       └── LICENSE
│   │   │       ├── bcrypt
│   │   │       │   ├── __init__.py
│   │   │       │   ├── __init__.pyi
│   │   │       │   ├── _bcrypt.pyd
│   │   │       │   └── py.typed
│   │   │       ├── bcrypt-4.1.2.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── LICENSE
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── REQUESTED
│   │   │       │   ├── WHEEL
│   │   │       │   └── top_level.txt
│   │   │       ├── build-1.5.0.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── REQUESTED
│   │   │       │   ├── WHEEL
│   │   │       │   ├── entry_points.txt
│   │   │       │   └── licenses
│   │   │       │       └── LICENSE
│   │   │       ├── certifi
│   │   │       │   ├── __init__.py
│   │   │       │   ├── __main__.py
│   │   │       │   ├── cacert.pem
│   │   │       │   ├── core.py
│   │   │       │   └── py.typed
│   │   │       ├── certifi-2026.4.22.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   ├── licenses
│   │   │       │   │   └── LICENSE
│   │   │       │   └── top_level.txt
│   │   │       ├── cffi
│   │   │       │   ├── __init__.py
│   │   │       │   ├── _cffi_errors.h
│   │   │       │   ├── _cffi_include.h
│   │   │       │   ├── _embedding.h
│   │   │       │   ├── _imp_emulation.py
│   │   │       │   ├── _shimmed_dist_utils.py
│   │   │       │   ├── api.py
│   │   │       │   ├── backend_ctypes.py
│   │   │       │   ├── cffi_opcode.py
│   │   │       │   ├── commontypes.py
│   │   │       │   ├── cparser.py
│   │   │       │   ├── error.py
│   │   │       │   ├── ffiplatform.py
│   │   │       │   ├── lock.py
│   │   │       │   ├── model.py
│   │   │       │   ├── parse_c_type.h
│   │   │       │   ├── pkgconfig.py
│   │   │       │   ├── recompiler.py
│   │   │       │   ├── setuptools_ext.py
│   │   │       │   ├── vengine_cpy.py
│   │   │       │   ├── vengine_gen.py
│   │   │       │   └── verifier.py
│   │   │       ├── cffi-2.0.0.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   ├── entry_points.txt
│   │   │       │   ├── licenses
│   │   │       │   │   ├── AUTHORS
│   │   │       │   │   └── LICENSE
│   │   │       │   └── top_level.txt
│   │   │       ├── charset_normalizer
│   │   │       │   ├── __init__.py
│   │   │       │   ├── __main__.py
│   │   │       │   ├── api.py
│   │   │       │   ├── cd.cp311-win_amd64.pyd
│   │   │       │   ├── cd.py
│   │   │       │   ├── cli
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   └── __main__.py
│   │   │       │   ├── constant.py
│   │   │       │   ├── legacy.py
│   │   │       │   ├── md.cp311-win_amd64.pyd
│   │   │       │   ├── md.py
│   │   │       │   ├── models.py
│   │   │       │   ├── py.typed
│   │   │       │   ├── utils.py
│   │   │       │   └── version.py
│   │   │       ├── charset_normalizer-3.4.7.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   ├── entry_points.txt
│   │   │       │   ├── licenses
│   │   │       │   │   └── LICENSE
│   │   │       │   └── top_level.txt
│   │   │       ├── click
│   │   │       │   ├── __init__.py
│   │   │       │   ├── _compat.py
│   │   │       │   ├── _termui_impl.py
│   │   │       │   ├── _textwrap.py
│   │   │       │   ├── _utils.py
│   │   │       │   ├── _winconsole.py
│   │   │       │   ├── core.py
│   │   │       │   ├── decorators.py
│   │   │       │   ├── exceptions.py
│   │   │       │   ├── formatting.py
│   │   │       │   ├── globals.py
│   │   │       │   ├── parser.py
│   │   │       │   ├── py.typed
│   │   │       │   ├── shell_completion.py
│   │   │       │   ├── termui.py
│   │   │       │   ├── testing.py
│   │   │       │   ├── types.py
│   │   │       │   └── utils.py
│   │   │       ├── click-8.3.3.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   └── licenses
│   │   │       │       └── LICENSE.txt
│   │   │       ├── colorama
│   │   │       │   ├── __init__.py
│   │   │       │   ├── ansi.py
│   │   │       │   ├── ansitowin32.py
│   │   │       │   ├── initialise.py
│   │   │       │   ├── tests
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── ansi_test.py
│   │   │       │   │   ├── ansitowin32_test.py
│   │   │       │   │   ├── initialise_test.py
│   │   │       │   │   ├── isatty_test.py
│   │   │       │   │   ├── utils.py
│   │   │       │   │   └── winterm_test.py
│   │   │       │   ├── win32.py
│   │   │       │   └── winterm.py
│   │   │       ├── colorama-0.4.6.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   └── licenses
│   │   │       │       └── LICENSE.txt
│   │   │       ├── cryptography
│   │   │       │   ├── __about__.py
│   │   │       │   ├── __init__.py
│   │   │       │   ├── exceptions.py
│   │   │       │   ├── fernet.py
│   │   │       │   ├── hazmat
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _oid.py
│   │   │       │   │   ├── backends
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   └── openssl
│   │   │       │   │   │       ├── __init__.py
│   │   │       │   │   │       ├── aead.py
│   │   │       │   │   │       ├── backend.py
│   │   │       │   │   │       ├── ciphers.py
│   │   │       │   │   │       └── decode_asn1.py
│   │   │       │   │   ├── bindings
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _rust
│   │   │       │   │   │   │   ├── __init__.pyi
│   │   │       │   │   │   │   ├── _openssl.pyi
│   │   │       │   │   │   │   ├── asn1.pyi
│   │   │       │   │   │   │   ├── exceptions.pyi
│   │   │       │   │   │   │   ├── ocsp.pyi
│   │   │       │   │   │   │   ├── openssl
│   │   │       │   │   │   │   │   ├── __init__.pyi
│   │   │       │   │   │   │   │   ├── aead.pyi
│   │   │       │   │   │   │   │   ├── cmac.pyi
│   │   │       │   │   │   │   │   ├── dh.pyi
│   │   │       │   │   │   │   │   ├── dsa.pyi
│   │   │       │   │   │   │   │   ├── ec.pyi
│   │   │       │   │   │   │   │   ├── ed25519.pyi
│   │   │       │   │   │   │   │   ├── ed448.pyi
│   │   │       │   │   │   │   │   ├── hashes.pyi
│   │   │       │   │   │   │   │   ├── hmac.pyi
│   │   │       │   │   │   │   │   ├── kdf.pyi
│   │   │       │   │   │   │   │   ├── keys.pyi
│   │   │       │   │   │   │   │   ├── poly1305.pyi
│   │   │       │   │   │   │   │   ├── rsa.pyi
│   │   │       │   │   │   │   │   ├── x25519.pyi
│   │   │       │   │   │   │   │   └── x448.pyi
│   │   │       │   │   │   │   ├── pkcs7.pyi
│   │   │       │   │   │   │   └── x509.pyi
│   │   │       │   │   │   ├── _rust.pyd
│   │   │       │   │   │   └── openssl
│   │   │       │   │   │       ├── __init__.py
│   │   │       │   │   │       ├── _conditional.py
│   │   │       │   │   │       └── binding.py
│   │   │       │   │   └── primitives
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── _asymmetric.py
│   │   │       │   │       ├── _cipheralgorithm.py
│   │   │       │   │       ├── _serialization.py
│   │   │       │   │       ├── asymmetric
│   │   │       │   │       │   ├── __init__.py
│   │   │       │   │       │   ├── dh.py
│   │   │       │   │       │   ├── dsa.py
│   │   │       │   │       │   ├── ec.py
│   │   │       │   │       │   ├── ed25519.py
│   │   │       │   │       │   ├── ed448.py
│   │   │       │   │       │   ├── padding.py
│   │   │       │   │       │   ├── rsa.py
│   │   │       │   │       │   ├── types.py
│   │   │       │   │       │   ├── utils.py
│   │   │       │   │       │   ├── x25519.py
│   │   │       │   │       │   └── x448.py
│   │   │       │   │       ├── ciphers
│   │   │       │   │       │   ├── __init__.py
│   │   │       │   │       │   ├── aead.py
│   │   │       │   │       │   ├── algorithms.py
│   │   │       │   │       │   ├── base.py
│   │   │       │   │       │   └── modes.py
│   │   │       │   │       ├── cmac.py
│   │   │       │   │       ├── constant_time.py
│   │   │       │   │       ├── hashes.py
│   │   │       │   │       ├── hmac.py
│   │   │       │   │       ├── kdf
│   │   │       │   │       │   ├── __init__.py
│   │   │       │   │       │   ├── concatkdf.py
│   │   │       │   │       │   ├── hkdf.py
│   │   │       │   │       │   ├── kbkdf.py
│   │   │       │   │       │   ├── pbkdf2.py
│   │   │       │   │       │   ├── scrypt.py
│   │   │       │   │       │   └── x963kdf.py
│   │   │       │   │       ├── keywrap.py
│   │   │       │   │       ├── padding.py
│   │   │       │   │       ├── poly1305.py
│   │   │       │   │       ├── serialization
│   │   │       │   │       │   ├── __init__.py
│   │   │       │   │       │   ├── base.py
│   │   │       │   │       │   ├── pkcs12.py
│   │   │       │   │       │   ├── pkcs7.py
│   │   │       │   │       │   └── ssh.py
│   │   │       │   │       └── twofactor
│   │   │       │   │           ├── __init__.py
│   │   │       │   │           ├── hotp.py
│   │   │       │   │           └── totp.py
│   │   │       │   ├── py.typed
│   │   │       │   ├── utils.py
│   │   │       │   └── x509
│   │   │       │       ├── __init__.py
│   │   │       │       ├── base.py
│   │   │       │       ├── certificate_transparency.py
│   │   │       │       ├── extensions.py
│   │   │       │       ├── general_name.py
│   │   │       │       ├── name.py
│   │   │       │       ├── ocsp.py
│   │   │       │       ├── oid.py
│   │   │       │       └── verification.py
│   │   │       ├── cryptography-42.0.5.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── LICENSE
│   │   │       │   ├── LICENSE.APACHE
│   │   │       │   ├── LICENSE.BSD
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── REQUESTED
│   │   │       │   ├── WHEEL
│   │   │       │   └── top_level.txt
│   │   │       ├── deprecated
│   │   │       │   ├── __init__.py
│   │   │       │   ├── classic.py
│   │   │       │   ├── params.py
│   │   │       │   └── sphinx.py
│   │   │       ├── deprecated-1.3.1.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   ├── licenses
│   │   │       │   │   └── LICENSE.rst
│   │   │       │   └── top_level.txt
│   │   │       ├── distutils-precedence.pth
│   │   │       ├── dotenv
│   │   │       │   ├── __init__.py
│   │   │       │   ├── __main__.py
│   │   │       │   ├── cli.py
│   │   │       │   ├── ipython.py
│   │   │       │   ├── main.py
│   │   │       │   ├── parser.py
│   │   │       │   ├── py.typed
│   │   │       │   ├── variables.py
│   │   │       │   └── version.py
│   │   │       ├── ecdsa
│   │   │       │   ├── __init__.py
│   │   │       │   ├── _compat.py
│   │   │       │   ├── _rwlock.py
│   │   │       │   ├── _sha3.py
│   │   │       │   ├── _version.py
│   │   │       │   ├── curves.py
│   │   │       │   ├── der.py
│   │   │       │   ├── ecdh.py
│   │   │       │   ├── ecdsa.py
│   │   │       │   ├── eddsa.py
│   │   │       │   ├── ellipticcurve.py
│   │   │       │   ├── errors.py
│   │   │       │   ├── keys.py
│   │   │       │   ├── numbertheory.py
│   │   │       │   ├── rfc6979.py
│   │   │       │   ├── ssh.py
│   │   │       │   ├── test_curves.py
│   │   │       │   ├── test_der.py
│   │   │       │   ├── test_ecdh.py
│   │   │       │   ├── test_ecdsa.py
│   │   │       │   ├── test_eddsa.py
│   │   │       │   ├── test_ellipticcurve.py
│   │   │       │   ├── test_jacobi.py
│   │   │       │   ├── test_keys.py
│   │   │       │   ├── test_malformed_sigs.py
│   │   │       │   ├── test_numbertheory.py
│   │   │       │   ├── test_pyecdsa.py
│   │   │       │   ├── test_rw_lock.py
│   │   │       │   ├── test_sha3.py
│   │   │       │   └── util.py
│   │   │       ├── ecdsa-0.19.2.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── LICENSE
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   └── top_level.txt
│   │   │       ├── edge_playback
│   │   │       │   ├── __init__.py
│   │   │       │   ├── __main__.py
│   │   │       │   ├── py.typed
│   │   │       │   ├── util.py
│   │   │       │   └── win32_playback.py
│   │   │       ├── edge_tts
│   │   │       │   ├── __init__.py
│   │   │       │   ├── __main__.py
│   │   │       │   ├── communicate.py
│   │   │       │   ├── constants.py
│   │   │       │   ├── data_classes.py
│   │   │       │   ├── drm.py
│   │   │       │   ├── exceptions.py
│   │   │       │   ├── py.typed
│   │   │       │   ├── srt_composer.py
│   │   │       │   ├── submaker.py
│   │   │       │   ├── typing.py
│   │   │       │   ├── util.py
│   │   │       │   ├── version.py
│   │   │       │   └── voices.py
│   │   │       ├── edge_tts-7.2.8.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── REQUESTED
│   │   │       │   ├── WHEEL
│   │   │       │   ├── entry_points.txt
│   │   │       │   ├── licenses
│   │   │       │   │   └── LICENSE
│   │   │       │   └── top_level.txt
│   │   │       ├── fastapi
│   │   │       │   ├── __init__.py
│   │   │       │   ├── __main__.py
│   │   │       │   ├── _compat.py
│   │   │       │   ├── applications.py
│   │   │       │   ├── background.py
│   │   │       │   ├── cli.py
│   │   │       │   ├── concurrency.py
│   │   │       │   ├── datastructures.py
│   │   │       │   ├── dependencies
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── models.py
│   │   │       │   │   └── utils.py
│   │   │       │   ├── encoders.py
│   │   │       │   ├── exception_handlers.py
│   │   │       │   ├── exceptions.py
│   │   │       │   ├── logger.py
│   │   │       │   ├── middleware
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── cors.py
│   │   │       │   │   ├── gzip.py
│   │   │       │   │   ├── httpsredirect.py
│   │   │       │   │   ├── trustedhost.py
│   │   │       │   │   └── wsgi.py
│   │   │       │   ├── openapi
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── constants.py
│   │   │       │   │   ├── docs.py
│   │   │       │   │   ├── models.py
│   │   │       │   │   └── utils.py
│   │   │       │   ├── param_functions.py
│   │   │       │   ├── params.py
│   │   │       │   ├── py.typed
│   │   │       │   ├── requests.py
│   │   │       │   ├── responses.py
│   │   │       │   ├── routing.py
│   │   │       │   ├── security
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── api_key.py
│   │   │       │   │   ├── base.py
│   │   │       │   │   ├── http.py
│   │   │       │   │   ├── oauth2.py
│   │   │       │   │   ├── open_id_connect_url.py
│   │   │       │   │   └── utils.py
│   │   │       │   ├── staticfiles.py
│   │   │       │   ├── templating.py
│   │   │       │   ├── testclient.py
│   │   │       │   ├── types.py
│   │   │       │   ├── utils.py
│   │   │       │   └── websockets.py
│   │   │       ├── fastapi-0.115.0.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── REQUESTED
│   │   │       │   ├── WHEEL
│   │   │       │   ├── entry_points.txt
│   │   │       │   └── licenses
│   │   │       │       └── LICENSE
│   │   │       ├── fitz
│   │   │       │   ├── __init__.py
│   │   │       │   ├── table.py
│   │   │       │   └── utils.py
│   │   │       ├── frozenlist
│   │   │       │   ├── __init__.py
│   │   │       │   ├── __init__.pyi
│   │   │       │   ├── _frozenlist.cp311-win_amd64.pyd
│   │   │       │   ├── _frozenlist.pyx
│   │   │       │   └── py.typed
│   │   │       ├── frozenlist-1.8.0.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   ├── licenses
│   │   │       │   │   └── LICENSE
│   │   │       │   └── top_level.txt
│   │   │       ├── google
│   │   │       │   ├── _upb
│   │   │       │   │   └── _message.pyd
│   │   │       │   ├── ai
│   │   │       │   │   ├── generativelanguage
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── gapic_version.py
│   │   │       │   │   │   └── py.typed
│   │   │       │   │   ├── generativelanguage_v1
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── gapic_metadata.json
│   │   │       │   │   │   ├── gapic_version.py
│   │   │       │   │   │   ├── py.typed
│   │   │       │   │   │   ├── services
│   │   │       │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   ├── generative_service
│   │   │       │   │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   │   ├── async_client.py
│   │   │       │   │   │   │   │   ├── client.py
│   │   │       │   │   │   │   │   └── transports
│   │   │       │   │   │   │   │       ├── __init__.py
│   │   │       │   │   │   │   │       ├── base.py
│   │   │       │   │   │   │   │       ├── grpc.py
│   │   │       │   │   │   │   │       ├── grpc_asyncio.py
│   │   │       │   │   │   │   │       └── rest.py
│   │   │       │   │   │   │   └── model_service
│   │   │       │   │   │   │       ├── __init__.py
│   │   │       │   │   │   │       ├── async_client.py
│   │   │       │   │   │   │       ├── client.py
│   │   │       │   │   │   │       ├── pagers.py
│   │   │       │   │   │   │       └── transports
│   │   │       │   │   │   │           ├── __init__.py
│   │   │       │   │   │   │           ├── base.py
│   │   │       │   │   │   │           ├── grpc.py
│   │   │       │   │   │   │           ├── grpc_asyncio.py
│   │   │       │   │   │   │           └── rest.py
│   │   │       │   │   │   └── types
│   │   │       │   │   │       ├── __init__.py
│   │   │       │   │   │       ├── citation.py
│   │   │       │   │   │       ├── content.py
│   │   │       │   │   │       ├── generative_service.py
│   │   │       │   │   │       ├── model.py
│   │   │       │   │   │       ├── model_service.py
│   │   │       │   │   │       └── safety.py
│   │   │       │   │   ├── generativelanguage_v1beta
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── gapic_metadata.json
│   │   │       │   │   │   ├── gapic_version.py
│   │   │       │   │   │   ├── py.typed
│   │   │       │   │   │   ├── services
│   │   │       │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   ├── cache_service
│   │   │       │   │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   │   ├── async_client.py
│   │   │       │   │   │   │   │   ├── client.py
│   │   │       │   │   │   │   │   ├── pagers.py
│   │   │       │   │   │   │   │   └── transports
│   │   │       │   │   │   │   │       ├── __init__.py
│   │   │       │   │   │   │   │       ├── base.py
│   │   │       │   │   │   │   │       ├── grpc.py
│   │   │       │   │   │   │   │       ├── grpc_asyncio.py
│   │   │       │   │   │   │   │       └── rest.py
│   │   │       │   │   │   │   ├── discuss_service
│   │   │       │   │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   │   ├── async_client.py
│   │   │       │   │   │   │   │   ├── client.py
│   │   │       │   │   │   │   │   └── transports
│   │   │       │   │   │   │   │       ├── __init__.py
│   │   │       │   │   │   │   │       ├── base.py
│   │   │       │   │   │   │   │       ├── grpc.py
│   │   │       │   │   │   │   │       ├── grpc_asyncio.py
│   │   │       │   │   │   │   │       └── rest.py
│   │   │       │   │   │   │   ├── file_service
│   │   │       │   │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   │   ├── async_client.py
│   │   │       │   │   │   │   │   ├── client.py
│   │   │       │   │   │   │   │   ├── pagers.py
│   │   │       │   │   │   │   │   └── transports
│   │   │       │   │   │   │   │       ├── __init__.py
│   │   │       │   │   │   │   │       ├── base.py
│   │   │       │   │   │   │   │       ├── grpc.py
│   │   │       │   │   │   │   │       ├── grpc_asyncio.py
│   │   │       │   │   │   │   │       └── rest.py
│   │   │       │   │   │   │   ├── generative_service
│   │   │       │   │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   │   ├── async_client.py
│   │   │       │   │   │   │   │   ├── client.py
│   │   │       │   │   │   │   │   └── transports
│   │   │       │   │   │   │   │       ├── __init__.py
│   │   │       │   │   │   │   │       ├── base.py
│   │   │       │   │   │   │   │       ├── grpc.py
│   │   │       │   │   │   │   │       ├── grpc_asyncio.py
│   │   │       │   │   │   │   │       └── rest.py
│   │   │       │   │   │   │   ├── model_service
│   │   │       │   │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   │   ├── async_client.py
│   │   │       │   │   │   │   │   ├── client.py
│   │   │       │   │   │   │   │   ├── pagers.py
│   │   │       │   │   │   │   │   └── transports
│   │   │       │   │   │   │   │       ├── __init__.py
│   │   │       │   │   │   │   │       ├── base.py
│   │   │       │   │   │   │   │       ├── grpc.py
│   │   │       │   │   │   │   │       ├── grpc_asyncio.py
│   │   │       │   │   │   │   │       └── rest.py
│   │   │       │   │   │   │   ├── permission_service
│   │   │       │   │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   │   ├── async_client.py
│   │   │       │   │   │   │   │   ├── client.py
│   │   │       │   │   │   │   │   ├── pagers.py
│   │   │       │   │   │   │   │   └── transports
│   │   │       │   │   │   │   │       ├── __init__.py
│   │   │       │   │   │   │   │       ├── base.py
│   │   │       │   │   │   │   │       ├── grpc.py
│   │   │       │   │   │   │   │       ├── grpc_asyncio.py
│   │   │       │   │   │   │   │       └── rest.py
│   │   │       │   │   │   │   ├── prediction_service
│   │   │       │   │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   │   ├── async_client.py
│   │   │       │   │   │   │   │   ├── client.py
│   │   │       │   │   │   │   │   └── transports
│   │   │       │   │   │   │   │       ├── __init__.py
│   │   │       │   │   │   │   │       ├── base.py
│   │   │       │   │   │   │   │       ├── grpc.py
│   │   │       │   │   │   │   │       ├── grpc_asyncio.py
│   │   │       │   │   │   │   │       └── rest.py
│   │   │       │   │   │   │   ├── retriever_service
│   │   │       │   │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   │   ├── async_client.py
│   │   │       │   │   │   │   │   ├── client.py
│   │   │       │   │   │   │   │   ├── pagers.py
│   │   │       │   │   │   │   │   └── transports
│   │   │       │   │   │   │   │       ├── __init__.py
│   │   │       │   │   │   │   │       ├── base.py
│   │   │       │   │   │   │   │       ├── grpc.py
│   │   │       │   │   │   │   │       ├── grpc_asyncio.py
│   │   │       │   │   │   │   │       └── rest.py
│   │   │       │   │   │   │   └── text_service
│   │   │       │   │   │   │       ├── __init__.py
│   │   │       │   │   │   │       ├── async_client.py
│   │   │       │   │   │   │       ├── client.py
│   │   │       │   │   │   │       └── transports
│   │   │       │   │   │   │           ├── __init__.py
│   │   │       │   │   │   │           ├── base.py
│   │   │       │   │   │   │           ├── grpc.py
│   │   │       │   │   │   │           ├── grpc_asyncio.py
│   │   │       │   │   │   │           └── rest.py
│   │   │       │   │   │   └── types
│   │   │       │   │   │       ├── __init__.py
│   │   │       │   │   │       ├── cache_service.py
│   │   │       │   │   │       ├── cached_content.py
│   │   │       │   │   │       ├── citation.py
│   │   │       │   │   │       ├── content.py
│   │   │       │   │   │       ├── discuss_service.py
│   │   │       │   │   │       ├── file.py
│   │   │       │   │   │       ├── file_service.py
│   │   │       │   │   │       ├── generative_service.py
│   │   │       │   │   │       ├── model.py
│   │   │       │   │   │       ├── model_service.py
│   │   │       │   │   │       ├── permission.py
│   │   │       │   │   │       ├── permission_service.py
│   │   │       │   │   │       ├── prediction_service.py
│   │   │       │   │   │       ├── retriever.py
│   │   │       │   │   │       ├── retriever_service.py
│   │   │       │   │   │       ├── safety.py
│   │   │       │   │   │       ├── text_service.py
│   │   │       │   │   │       └── tuned_model.py
│   │   │       │   │   ├── generativelanguage_v1beta2
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── gapic_metadata.json
│   │   │       │   │   │   ├── gapic_version.py
│   │   │       │   │   │   ├── py.typed
│   │   │       │   │   │   ├── services
│   │   │       │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   ├── discuss_service
│   │   │       │   │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   │   ├── async_client.py
│   │   │       │   │   │   │   │   ├── client.py
│   │   │       │   │   │   │   │   └── transports
│   │   │       │   │   │   │   │       ├── __init__.py
│   │   │       │   │   │   │   │       ├── base.py
│   │   │       │   │   │   │   │       ├── grpc.py
│   │   │       │   │   │   │   │       ├── grpc_asyncio.py
│   │   │       │   │   │   │   │       └── rest.py
│   │   │       │   │   │   │   ├── model_service
│   │   │       │   │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   │   ├── async_client.py
│   │   │       │   │   │   │   │   ├── client.py
│   │   │       │   │   │   │   │   ├── pagers.py
│   │   │       │   │   │   │   │   └── transports
│   │   │       │   │   │   │   │       ├── __init__.py
│   │   │       │   │   │   │   │       ├── base.py
│   │   │       │   │   │   │   │       ├── grpc.py
│   │   │       │   │   │   │   │       ├── grpc_asyncio.py
│   │   │       │   │   │   │   │       └── rest.py
│   │   │       │   │   │   │   └── text_service
│   │   │       │   │   │   │       ├── __init__.py
│   │   │       │   │   │   │       ├── async_client.py
│   │   │       │   │   │   │       ├── client.py
│   │   │       │   │   │   │       └── transports
│   │   │       │   │   │   │           ├── __init__.py
│   │   │       │   │   │   │           ├── base.py
│   │   │       │   │   │   │           ├── grpc.py
│   │   │       │   │   │   │           ├── grpc_asyncio.py
│   │   │       │   │   │   │           └── rest.py
│   │   │       │   │   │   └── types
│   │   │       │   │   │       ├── __init__.py
│   │   │       │   │   │       ├── citation.py
│   │   │       │   │   │       ├── discuss_service.py
│   │   │       │   │   │       ├── model.py
│   │   │       │   │   │       ├── model_service.py
│   │   │       │   │   │       ├── safety.py
│   │   │       │   │   │       └── text_service.py
│   │   │       │   │   └── generativelanguage_v1beta3
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── gapic_metadata.json
│   │   │       │   │       ├── gapic_version.py
│   │   │       │   │       ├── py.typed
│   │   │       │   │       ├── services
│   │   │       │   │       │   ├── __init__.py
│   │   │       │   │       │   ├── discuss_service
│   │   │       │   │       │   │   ├── __init__.py
│   │   │       │   │       │   │   ├── async_client.py
│   │   │       │   │       │   │   ├── client.py
│   │   │       │   │       │   │   └── transports
│   │   │       │   │       │   │       ├── __init__.py
│   │   │       │   │       │   │       ├── base.py
│   │   │       │   │       │   │       ├── grpc.py
│   │   │       │   │       │   │       ├── grpc_asyncio.py
│   │   │       │   │       │   │       └── rest.py
│   │   │       │   │       │   ├── model_service
│   │   │       │   │       │   │   ├── __init__.py
│   │   │       │   │       │   │   ├── async_client.py
│   │   │       │   │       │   │   ├── client.py
│   │   │       │   │       │   │   ├── pagers.py
│   │   │       │   │       │   │   └── transports
│   │   │       │   │       │   │       ├── __init__.py
│   │   │       │   │       │   │       ├── base.py
│   │   │       │   │       │   │       ├── grpc.py
│   │   │       │   │       │   │       ├── grpc_asyncio.py
│   │   │       │   │       │   │       └── rest.py
│   │   │       │   │       │   ├── permission_service
│   │   │       │   │       │   │   ├── __init__.py
│   │   │       │   │       │   │   ├── async_client.py
│   │   │       │   │       │   │   ├── client.py
│   │   │       │   │       │   │   ├── pagers.py
│   │   │       │   │       │   │   └── transports
│   │   │       │   │       │   │       ├── __init__.py
│   │   │       │   │       │   │       ├── base.py
│   │   │       │   │       │   │       ├── grpc.py
│   │   │       │   │       │   │       ├── grpc_asyncio.py
│   │   │       │   │       │   │       └── rest.py
│   │   │       │   │       │   └── text_service
│   │   │       │   │       │       ├── __init__.py
│   │   │       │   │       │       ├── async_client.py
│   │   │       │   │       │       ├── client.py
│   │   │       │   │       │       └── transports
│   │   │       │   │       │           ├── __init__.py
│   │   │       │   │       │           ├── base.py
│   │   │       │   │       │           ├── grpc.py
│   │   │       │   │       │           ├── grpc_asyncio.py
│   │   │       │   │       │           └── rest.py
│   │   │       │   │       └── types
│   │   │       │   │           ├── __init__.py
│   │   │       │   │           ├── citation.py
│   │   │       │   │           ├── discuss_service.py
│   │   │       │   │           ├── model.py
│   │   │       │   │           ├── model_service.py
│   │   │       │   │           ├── permission.py
│   │   │       │   │           ├── permission_service.py
│   │   │       │   │           ├── safety.py
│   │   │       │   │           ├── text_service.py
│   │   │       │   │           └── tuned_model.py
│   │   │       │   ├── api
│   │   │       │   │   ├── annotations.proto
│   │   │       │   │   ├── annotations_pb2.py
│   │   │       │   │   ├── annotations_pb2.pyi
│   │   │       │   │   ├── auth.proto
│   │   │       │   │   ├── auth_pb2.py
│   │   │       │   │   ├── auth_pb2.pyi
│   │   │       │   │   ├── backend.proto
│   │   │       │   │   ├── backend_pb2.py
│   │   │       │   │   ├── backend_pb2.pyi
│   │   │       │   │   ├── billing.proto
│   │   │       │   │   ├── billing_pb2.py
│   │   │       │   │   ├── billing_pb2.pyi
│   │   │       │   │   ├── client.proto
│   │   │       │   │   ├── client_pb2.py
│   │   │       │   │   ├── client_pb2.pyi
│   │   │       │   │   ├── config_change.proto
│   │   │       │   │   ├── config_change_pb2.py
│   │   │       │   │   ├── config_change_pb2.pyi
│   │   │       │   │   ├── consumer.proto
│   │   │       │   │   ├── consumer_pb2.py
│   │   │       │   │   ├── consumer_pb2.pyi
│   │   │       │   │   ├── context.proto
│   │   │       │   │   ├── context_pb2.py
│   │   │       │   │   ├── context_pb2.pyi
│   │   │       │   │   ├── control.proto
│   │   │       │   │   ├── control_pb2.py
│   │   │       │   │   ├── control_pb2.pyi
│   │   │       │   │   ├── distribution.proto
│   │   │       │   │   ├── distribution_pb2.py
│   │   │       │   │   ├── distribution_pb2.pyi
│   │   │       │   │   ├── documentation.proto
│   │   │       │   │   ├── documentation_pb2.py
│   │   │       │   │   ├── documentation_pb2.pyi
│   │   │       │   │   ├── endpoint.proto
│   │   │       │   │   ├── endpoint_pb2.py
│   │   │       │   │   ├── endpoint_pb2.pyi
│   │   │       │   │   ├── error_reason.proto
│   │   │       │   │   ├── error_reason_pb2.py
│   │   │       │   │   ├── error_reason_pb2.pyi
│   │   │       │   │   ├── field_behavior.proto
│   │   │       │   │   ├── field_behavior_pb2.py
│   │   │       │   │   ├── field_behavior_pb2.pyi
│   │   │       │   │   ├── field_info.proto
│   │   │       │   │   ├── field_info_pb2.py
│   │   │       │   │   ├── field_info_pb2.pyi
│   │   │       │   │   ├── http.proto
│   │   │       │   │   ├── http_pb2.py
│   │   │       │   │   ├── http_pb2.pyi
│   │   │       │   │   ├── httpbody.proto
│   │   │       │   │   ├── httpbody_pb2.py
│   │   │       │   │   ├── httpbody_pb2.pyi
│   │   │       │   │   ├── label.proto
│   │   │       │   │   ├── label_pb2.py
│   │   │       │   │   ├── label_pb2.pyi
│   │   │       │   │   ├── launch_stage.proto
│   │   │       │   │   ├── launch_stage_pb2.py
│   │   │       │   │   ├── launch_stage_pb2.pyi
│   │   │       │   │   ├── log.proto
│   │   │       │   │   ├── log_pb2.py
│   │   │       │   │   ├── log_pb2.pyi
│   │   │       │   │   ├── logging.proto
│   │   │       │   │   ├── logging_pb2.py
│   │   │       │   │   ├── logging_pb2.pyi
│   │   │       │   │   ├── metric.proto
│   │   │       │   │   ├── metric_pb2.py
│   │   │       │   │   ├── metric_pb2.pyi
│   │   │       │   │   ├── monitored_resource.proto
│   │   │       │   │   ├── monitored_resource_pb2.py
│   │   │       │   │   ├── monitored_resource_pb2.pyi
│   │   │       │   │   ├── monitoring.proto
│   │   │       │   │   ├── monitoring_pb2.py
│   │   │       │   │   ├── monitoring_pb2.pyi
│   │   │       │   │   ├── policy.proto
│   │   │       │   │   ├── policy_pb2.py
│   │   │       │   │   ├── policy_pb2.pyi
│   │   │       │   │   ├── quota.proto
│   │   │       │   │   ├── quota_pb2.py
│   │   │       │   │   ├── quota_pb2.pyi
│   │   │       │   │   ├── resource.proto
│   │   │       │   │   ├── resource_pb2.py
│   │   │       │   │   ├── resource_pb2.pyi
│   │   │       │   │   ├── routing.proto
│   │   │       │   │   ├── routing_pb2.py
│   │   │       │   │   ├── routing_pb2.pyi
│   │   │       │   │   ├── service.proto
│   │   │       │   │   ├── service_pb2.py
│   │   │       │   │   ├── service_pb2.pyi
│   │   │       │   │   ├── source_info.proto
│   │   │       │   │   ├── source_info_pb2.py
│   │   │       │   │   ├── source_info_pb2.pyi
│   │   │       │   │   ├── system_parameter.proto
│   │   │       │   │   ├── system_parameter_pb2.py
│   │   │       │   │   ├── system_parameter_pb2.pyi
│   │   │       │   │   ├── usage.proto
│   │   │       │   │   ├── usage_pb2.py
│   │   │       │   │   ├── usage_pb2.pyi
│   │   │       │   │   ├── visibility.proto
│   │   │       │   │   ├── visibility_pb2.py
│   │   │       │   │   └── visibility_pb2.pyi
│   │   │       │   ├── api_core
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _python_package_support.py
│   │   │       │   │   ├── _python_version_support.py
│   │   │       │   │   ├── _rest_streaming_base.py
│   │   │       │   │   ├── bidi.py
│   │   │       │   │   ├── bidi_async.py
│   │   │       │   │   ├── bidi_base.py
│   │   │       │   │   ├── client_info.py
│   │   │       │   │   ├── client_logging.py
│   │   │       │   │   ├── client_options.py
│   │   │       │   │   ├── datetime_helpers.py
│   │   │       │   │   ├── exceptions.py
│   │   │       │   │   ├── extended_operation.py
│   │   │       │   │   ├── future
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _helpers.py
│   │   │       │   │   │   ├── async_future.py
│   │   │       │   │   │   ├── base.py
│   │   │       │   │   │   └── polling.py
│   │   │       │   │   ├── gapic_v1
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── client_info.py
│   │   │       │   │   │   ├── config.py
│   │   │       │   │   │   ├── config_async.py
│   │   │       │   │   │   ├── method.py
│   │   │       │   │   │   ├── method_async.py
│   │   │       │   │   │   └── routing_header.py
│   │   │       │   │   ├── general_helpers.py
│   │   │       │   │   ├── grpc_helpers.py
│   │   │       │   │   ├── grpc_helpers_async.py
│   │   │       │   │   ├── iam.py
│   │   │       │   │   ├── operation.py
│   │   │       │   │   ├── operation_async.py
│   │   │       │   │   ├── operations_v1
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── abstract_operations_base_client.py
│   │   │       │   │   │   ├── abstract_operations_client.py
│   │   │       │   │   │   ├── operations_async_client.py
│   │   │       │   │   │   ├── operations_client.py
│   │   │       │   │   │   ├── operations_client_config.py
│   │   │       │   │   │   ├── operations_rest_client_async.py
│   │   │       │   │   │   ├── pagers.py
│   │   │       │   │   │   ├── pagers_async.py
│   │   │       │   │   │   ├── pagers_base.py
│   │   │       │   │   │   └── transports
│   │   │       │   │   │       ├── __init__.py
│   │   │       │   │   │       ├── base.py
│   │   │       │   │   │       ├── rest.py
│   │   │       │   │   │       └── rest_asyncio.py
│   │   │       │   │   ├── page_iterator.py
│   │   │       │   │   ├── page_iterator_async.py
│   │   │       │   │   ├── path_template.py
│   │   │       │   │   ├── protobuf_helpers.py
│   │   │       │   │   ├── py.typed
│   │   │       │   │   ├── rest_helpers.py
│   │   │       │   │   ├── rest_streaming.py
│   │   │       │   │   ├── rest_streaming_async.py
│   │   │       │   │   ├── retry
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── retry_base.py
│   │   │       │   │   │   ├── retry_streaming.py
│   │   │       │   │   │   ├── retry_streaming_async.py
│   │   │       │   │   │   ├── retry_unary.py
│   │   │       │   │   │   └── retry_unary_async.py
│   │   │       │   │   ├── retry_async.py
│   │   │       │   │   ├── timeout.py
│   │   │       │   │   ├── universe.py
│   │   │       │   │   ├── version.py
│   │   │       │   │   └── version_header.py
│   │   │       │   ├── auth
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _agent_identity_utils.py
│   │   │       │   │   ├── _cache.py
│   │   │       │   │   ├── _cloud_sdk.py
│   │   │       │   │   ├── _credentials_async.py
│   │   │       │   │   ├── _credentials_base.py
│   │   │       │   │   ├── _default.py
│   │   │       │   │   ├── _default_async.py
│   │   │       │   │   ├── _exponential_backoff.py
│   │   │       │   │   ├── _helpers.py
│   │   │       │   │   ├── _jwt_async.py
│   │   │       │   │   ├── _oauth2client.py
│   │   │       │   │   ├── _refresh_worker.py
│   │   │       │   │   ├── _regional_access_boundary_utils.py
│   │   │       │   │   ├── _service_account_info.py
│   │   │       │   │   ├── aio
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _helpers.py
│   │   │       │   │   │   ├── credentials.py
│   │   │       │   │   │   └── transport
│   │   │       │   │   │       ├── __init__.py
│   │   │       │   │   │       ├── aiohttp.py
│   │   │       │   │   │       ├── mtls.py
│   │   │       │   │   │       └── sessions.py
│   │   │       │   │   ├── api_key.py
│   │   │       │   │   ├── app_engine.py
│   │   │       │   │   ├── aws.py
│   │   │       │   │   ├── compute_engine
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _metadata.py
│   │   │       │   │   │   ├── _mtls.py
│   │   │       │   │   │   └── credentials.py
│   │   │       │   │   ├── credentials.py
│   │   │       │   │   ├── crypt
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _cryptography_rsa.py
│   │   │       │   │   │   ├── _helpers.py
│   │   │       │   │   │   ├── _python_rsa.py
│   │   │       │   │   │   ├── base.py
│   │   │       │   │   │   ├── es.py
│   │   │       │   │   │   ├── es256.py
│   │   │       │   │   │   └── rsa.py
│   │   │       │   │   ├── downscoped.py
│   │   │       │   │   ├── environment_vars.py
│   │   │       │   │   ├── exceptions.py
│   │   │       │   │   ├── external_account.py
│   │   │       │   │   ├── external_account_authorized_user.py
│   │   │       │   │   ├── iam.py
│   │   │       │   │   ├── identity_pool.py
│   │   │       │   │   ├── impersonated_credentials.py
│   │   │       │   │   ├── jwt.py
│   │   │       │   │   ├── metrics.py
│   │   │       │   │   ├── pluggable.py
│   │   │       │   │   ├── py.typed
│   │   │       │   │   ├── transport
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _aiohttp_requests.py
│   │   │       │   │   │   ├── _custom_tls_signer.py
│   │   │       │   │   │   ├── _http_client.py
│   │   │       │   │   │   ├── _mtls_helper.py
│   │   │       │   │   │   ├── _requests_base.py
│   │   │       │   │   │   ├── grpc.py
│   │   │       │   │   │   ├── mtls.py
│   │   │       │   │   │   ├── requests.py
│   │   │       │   │   │   └── urllib3.py
│   │   │       │   │   └── version.py
│   │   │       │   ├── cloud
│   │   │       │   │   ├── common_resources.proto
│   │   │       │   │   ├── common_resources_pb2.py
│   │   │       │   │   ├── common_resources_pb2.pyi
│   │   │       │   │   ├── extended_operations.proto
│   │   │       │   │   ├── extended_operations_pb2.py
│   │   │       │   │   ├── extended_operations_pb2.pyi
│   │   │       │   │   └── location
│   │   │       │   │       ├── locations.proto
│   │   │       │   │       ├── locations_pb2.py
│   │   │       │   │       └── locations_pb2.pyi
│   │   │       │   ├── gapic
│   │   │       │   │   └── metadata
│   │   │       │   │       ├── gapic_metadata.proto
│   │   │       │   │       ├── gapic_metadata_pb2.py
│   │   │       │   │       └── gapic_metadata_pb2.pyi
│   │   │       │   ├── generativeai
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── answer.py
│   │   │       │   │   ├── caching.py
│   │   │       │   │   ├── client.py
│   │   │       │   │   ├── embedding.py
│   │   │       │   │   ├── files.py
│   │   │       │   │   ├── generative_models.py
│   │   │       │   │   ├── models.py
│   │   │       │   │   ├── notebook
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── argument_parser.py
│   │   │       │   │   │   ├── cmd_line_parser.py
│   │   │       │   │   │   ├── command.py
│   │   │       │   │   │   ├── command_utils.py
│   │   │       │   │   │   ├── compare_cmd.py
│   │   │       │   │   │   ├── compile_cmd.py
│   │   │       │   │   │   ├── eval_cmd.py
│   │   │       │   │   │   ├── flag_def.py
│   │   │       │   │   │   ├── gspread_client.py
│   │   │       │   │   │   ├── html_utils.py
│   │   │       │   │   │   ├── input_utils.py
│   │   │       │   │   │   ├── ipython_env.py
│   │   │       │   │   │   ├── ipython_env_impl.py
│   │   │       │   │   │   ├── lib
│   │   │       │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   ├── llm_function.py
│   │   │       │   │   │   │   ├── llmfn_input_utils.py
│   │   │       │   │   │   │   ├── llmfn_inputs_source.py
│   │   │       │   │   │   │   ├── llmfn_output_row.py
│   │   │       │   │   │   │   ├── llmfn_outputs.py
│   │   │       │   │   │   │   ├── llmfn_post_process.py
│   │   │       │   │   │   │   ├── llmfn_post_process_cmds.py
│   │   │       │   │   │   │   ├── model.py
│   │   │       │   │   │   │   ├── prompt_utils.py
│   │   │       │   │   │   │   └── unique_fn.py
│   │   │       │   │   │   ├── magics.py
│   │   │       │   │   │   ├── magics_engine.py
│   │   │       │   │   │   ├── model_registry.py
│   │   │       │   │   │   ├── output_utils.py
│   │   │       │   │   │   ├── parsed_args_lib.py
│   │   │       │   │   │   ├── post_process_utils.py
│   │   │       │   │   │   ├── post_process_utils_test_helper.py
│   │   │       │   │   │   ├── py_utils.py
│   │   │       │   │   │   ├── run_cmd.py
│   │   │       │   │   │   ├── sheets_id.py
│   │   │       │   │   │   ├── sheets_sanitize_url.py
│   │   │       │   │   │   ├── sheets_utils.py
│   │   │       │   │   │   └── text_model.py
│   │   │       │   │   ├── operations.py
│   │   │       │   │   ├── permission.py
│   │   │       │   │   ├── protos.py
│   │   │       │   │   ├── responder.py
│   │   │       │   │   ├── retriever.py
│   │   │       │   │   ├── string_utils.py
│   │   │       │   │   ├── types
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── answer_types.py
│   │   │       │   │   │   ├── caching_types.py
│   │   │       │   │   │   ├── citation_types.py
│   │   │       │   │   │   ├── content_types.py
│   │   │       │   │   │   ├── file_types.py
│   │   │       │   │   │   ├── generation_types.py
│   │   │       │   │   │   ├── helper_types.py
│   │   │       │   │   │   ├── model_types.py
│   │   │       │   │   │   ├── palm_safety_types.py
│   │   │       │   │   │   ├── permission_types.py
│   │   │       │   │   │   ├── retriever_types.py
│   │   │       │   │   │   ├── safety_types.py
│   │   │       │   │   │   └── text_types.py
│   │   │       │   │   ├── utils.py
│   │   │       │   │   └── version.py
│   │   │       │   ├── logging
│   │   │       │   │   └── type
│   │   │       │   │       ├── http_request.proto
│   │   │       │   │       ├── http_request_pb2.py
│   │   │       │   │       ├── http_request_pb2.pyi
│   │   │       │   │       ├── log_severity.proto
│   │   │       │   │       ├── log_severity_pb2.py
│   │   │       │   │       └── log_severity_pb2.pyi
│   │   │       │   ├── longrunning
│   │   │       │   │   ├── operations_grpc.py
│   │   │       │   │   ├── operations_grpc_pb2.py
│   │   │       │   │   ├── operations_pb2.py
│   │   │       │   │   ├── operations_pb2_grpc.py
│   │   │       │   │   ├── operations_proto.proto
│   │   │       │   │   ├── operations_proto.py
│   │   │       │   │   ├── operations_proto_pb2.py
│   │   │       │   │   └── operations_proto_pb2.pyi
│   │   │       │   ├── oauth2
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _client.py
│   │   │       │   │   ├── _client_async.py
│   │   │       │   │   ├── _credentials_async.py
│   │   │       │   │   ├── _id_token_async.py
│   │   │       │   │   ├── _reauth_async.py
│   │   │       │   │   ├── _service_account_async.py
│   │   │       │   │   ├── challenges.py
│   │   │       │   │   ├── credentials.py
│   │   │       │   │   ├── gdch_credentials.py
│   │   │       │   │   ├── id_token.py
│   │   │       │   │   ├── py.typed
│   │   │       │   │   ├── reauth.py
│   │   │       │   │   ├── service_account.py
│   │   │       │   │   ├── sts.py
│   │   │       │   │   ├── utils.py
│   │   │       │   │   ├── webauthn_handler.py
│   │   │       │   │   ├── webauthn_handler_factory.py
│   │   │       │   │   └── webauthn_types.py
│   │   │       │   ├── protobuf
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── any.py
│   │   │       │   │   ├── any_pb2.py
│   │   │       │   │   ├── api_pb2.py
│   │   │       │   │   ├── compiler
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   └── plugin_pb2.py
│   │   │       │   │   ├── descriptor.py
│   │   │       │   │   ├── descriptor_database.py
│   │   │       │   │   ├── descriptor_pb2.py
│   │   │       │   │   ├── descriptor_pool.py
│   │   │       │   │   ├── duration.py
│   │   │       │   │   ├── duration_pb2.py
│   │   │       │   │   ├── empty_pb2.py
│   │   │       │   │   ├── field_mask_pb2.py
│   │   │       │   │   ├── internal
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _parameterized.py
│   │   │       │   │   │   ├── api_implementation.py
│   │   │       │   │   │   ├── builder.py
│   │   │       │   │   │   ├── containers.py
│   │   │       │   │   │   ├── decoder.py
│   │   │       │   │   │   ├── encoder.py
│   │   │       │   │   │   ├── enum_type_wrapper.py
│   │   │       │   │   │   ├── extension_dict.py
│   │   │       │   │   │   ├── field_mask.py
│   │   │       │   │   │   ├── message_listener.py
│   │   │       │   │   │   ├── python_edition_defaults.py
│   │   │       │   │   │   ├── python_message.py
│   │   │       │   │   │   ├── testing_refleaks.py
│   │   │       │   │   │   ├── type_checkers.py
│   │   │       │   │   │   ├── well_known_types.py
│   │   │       │   │   │   └── wire_format.py
│   │   │       │   │   ├── json_format.py
│   │   │       │   │   ├── message.py
│   │   │       │   │   ├── message_factory.py
│   │   │       │   │   ├── proto.py
│   │   │       │   │   ├── proto_builder.py
│   │   │       │   │   ├── proto_json.py
│   │   │       │   │   ├── pyext
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   └── cpp_message.py
│   │   │       │   │   ├── reflection.py
│   │   │       │   │   ├── runtime_version.py
│   │   │       │   │   ├── service.py
│   │   │       │   │   ├── service_reflection.py
│   │   │       │   │   ├── source_context_pb2.py
│   │   │       │   │   ├── struct_pb2.py
│   │   │       │   │   ├── symbol_database.py
│   │   │       │   │   ├── testdata
│   │   │       │   │   │   └── __init__.py
│   │   │       │   │   ├── text_encoding.py
│   │   │       │   │   ├── text_format.py
│   │   │       │   │   ├── timestamp.py
│   │   │       │   │   ├── timestamp_pb2.py
│   │   │       │   │   ├── type_pb2.py
│   │   │       │   │   ├── unknown_fields.py
│   │   │       │   │   ├── util
│   │   │       │   │   │   └── __init__.py
│   │   │       │   │   └── wrappers_pb2.py
│   │   │       │   ├── rpc
│   │   │       │   │   ├── code.proto
│   │   │       │   │   ├── code_pb2.py
│   │   │       │   │   ├── code_pb2.pyi
│   │   │       │   │   ├── context
│   │   │       │   │   │   ├── attribute_context.proto
│   │   │       │   │   │   ├── attribute_context_pb2.py
│   │   │       │   │   │   ├── attribute_context_pb2.pyi
│   │   │       │   │   │   ├── audit_context.proto
│   │   │       │   │   │   ├── audit_context_pb2.py
│   │   │       │   │   │   └── audit_context_pb2.pyi
│   │   │       │   │   ├── error_details.proto
│   │   │       │   │   ├── error_details_pb2.py
│   │   │       │   │   ├── error_details_pb2.pyi
│   │   │       │   │   ├── http.proto
│   │   │       │   │   ├── http_pb2.py
│   │   │       │   │   ├── http_pb2.pyi
│   │   │       │   │   ├── status.proto
│   │   │       │   │   ├── status_pb2.py
│   │   │       │   │   └── status_pb2.pyi
│   │   │       │   └── type
│   │   │       │       ├── calendar_period.proto
│   │   │       │       ├── calendar_period_pb2.py
│   │   │       │       ├── calendar_period_pb2.pyi
│   │   │       │       ├── color.proto
│   │   │       │       ├── color_pb2.py
│   │   │       │       ├── color_pb2.pyi
│   │   │       │       ├── date.proto
│   │   │       │       ├── date_pb2.py
│   │   │       │       ├── date_pb2.pyi
│   │   │       │       ├── datetime.proto
│   │   │       │       ├── datetime_pb2.py
│   │   │       │       ├── datetime_pb2.pyi
│   │   │       │       ├── dayofweek.proto
│   │   │       │       ├── dayofweek_pb2.py
│   │   │       │       ├── dayofweek_pb2.pyi
│   │   │       │       ├── decimal.proto
│   │   │       │       ├── decimal_pb2.py
│   │   │       │       ├── decimal_pb2.pyi
│   │   │       │       ├── expr.proto
│   │   │       │       ├── expr_pb2.py
│   │   │       │       ├── expr_pb2.pyi
│   │   │       │       ├── fraction.proto
│   │   │       │       ├── fraction_pb2.py
│   │   │       │       ├── fraction_pb2.pyi
│   │   │       │       ├── interval.proto
│   │   │       │       ├── interval_pb2.py
│   │   │       │       ├── interval_pb2.pyi
│   │   │       │       ├── latlng.proto
│   │   │       │       ├── latlng_pb2.py
│   │   │       │       ├── latlng_pb2.pyi
│   │   │       │       ├── localized_text.proto
│   │   │       │       ├── localized_text_pb2.py
│   │   │       │       ├── localized_text_pb2.pyi
│   │   │       │       ├── money.proto
│   │   │       │       ├── money_pb2.py
│   │   │       │       ├── money_pb2.pyi
│   │   │       │       ├── month.proto
│   │   │       │       ├── month_pb2.py
│   │   │       │       ├── month_pb2.pyi
│   │   │       │       ├── phone_number.proto
│   │   │       │       ├── phone_number_pb2.py
│   │   │       │       ├── phone_number_pb2.pyi
│   │   │       │       ├── postal_address.proto
│   │   │       │       ├── postal_address_pb2.py
│   │   │       │       ├── postal_address_pb2.pyi
│   │   │       │       ├── quaternion.proto
│   │   │       │       ├── quaternion_pb2.py
│   │   │       │       ├── quaternion_pb2.pyi
│   │   │       │       ├── timeofday.proto
│   │   │       │       ├── timeofday_pb2.py
│   │   │       │       └── timeofday_pb2.pyi
│   │   │       ├── google_ai_generativelanguage-0.6.10.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── LICENSE
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   └── top_level.txt
│   │   │       ├── google_api_core-2.30.3.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   ├── licenses
│   │   │       │   │   └── LICENSE
│   │   │       │   └── top_level.txt
│   │   │       ├── google_api_python_client-2.196.0.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   ├── licenses
│   │   │       │   │   └── LICENSE
│   │   │       │   └── top_level.txt
│   │   │       ├── google_auth-2.52.0.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   ├── licenses
│   │   │       │   │   └── LICENSE
│   │   │       │   └── top_level.txt
│   │   │       ├── google_auth_httplib2-0.4.0.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   ├── licenses
│   │   │       │   │   └── LICENSE
│   │   │       │   └── top_level.txt
│   │   │       ├── google_auth_httplib2.py
│   │   │       ├── google_generativeai-0.8.2-py3.12-nspkg.pth
│   │   │       ├── google_generativeai-0.8.2.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── LICENSE
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── REQUESTED
│   │   │       │   ├── WHEEL
│   │   │       │   ├── namespace_packages.txt
│   │   │       │   └── top_level.txt
│   │   │       ├── googleapiclient
│   │   │       │   ├── __init__.py
│   │   │       │   ├── _auth.py
│   │   │       │   ├── _helpers.py
│   │   │       │   ├── channel.py
│   │   │       │   ├── discovery.py
│   │   │       │   ├── discovery_cache
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── appengine_memcache.py
│   │   │       │   │   ├── base.py
│   │   │       │   │   ├── documents
│   │   │       │   │   │   ├── abusiveexperiencereport.v1.json
│   │   │       │   │   │   ├── acceleratedmobilepageurl.v1.json
│   │   │       │   │   │   ├── accessapproval.v1.json
│   │   │       │   │   │   ├── accesscontextmanager.v1.json
│   │   │       │   │   │   ├── accesscontextmanager.v1beta.json
│   │   │       │   │   │   ├── acmedns.v1.json
│   │   │       │   │   │   ├── addressvalidation.v1.json
│   │   │       │   │   │   ├── adexchangebuyer.v1.2.json
│   │   │       │   │   │   ├── adexchangebuyer.v1.3.json
│   │   │       │   │   │   ├── adexchangebuyer.v1.4.json
│   │   │       │   │   │   ├── adexchangebuyer2.v2beta1.json
│   │   │       │   │   │   ├── adexperiencereport.v1.json
│   │   │       │   │   │   ├── admin.datatransfer_v1.json
│   │   │       │   │   │   ├── admin.datatransferv1.json
│   │   │       │   │   │   ├── admin.directory_v1.json
│   │   │       │   │   │   ├── admin.directoryv1.json
│   │   │       │   │   │   ├── admin.reports_v1.json
│   │   │       │   │   │   ├── admin.reportsv1.json
│   │   │       │   │   │   ├── admob.v1.json
│   │   │       │   │   │   ├── admob.v1beta.json
│   │   │       │   │   │   ├── adsense.v2.json
│   │   │       │   │   │   ├── adsensehost.v4.1.json
│   │   │       │   │   │   ├── adsenseplatform.v1.json
│   │   │       │   │   │   ├── adsenseplatform.v1alpha.json
│   │   │       │   │   │   ├── advisorynotifications.v1.json
│   │   │       │   │   │   ├── agentregistry.v1alpha.json
│   │   │       │   │   │   ├── aiplatform.v1.json
│   │   │       │   │   │   ├── aiplatform.v1beta1.json
│   │   │       │   │   │   ├── airquality.v1.json
│   │   │       │   │   │   ├── alertcenter.v1beta1.json
│   │   │       │   │   │   ├── alloydb.v1.json
│   │   │       │   │   │   ├── alloydb.v1alpha.json
│   │   │       │   │   │   ├── alloydb.v1beta.json
│   │   │       │   │   │   ├── analytics.v3.json
│   │   │       │   │   │   ├── analyticsadmin.v1alpha.json
│   │   │       │   │   │   ├── analyticsadmin.v1beta.json
│   │   │       │   │   │   ├── analyticsdata.v1alpha.json
│   │   │       │   │   │   ├── analyticsdata.v1beta.json
│   │   │       │   │   │   ├── analyticshub.v1.json
│   │   │       │   │   │   ├── analyticshub.v1beta1.json
│   │   │       │   │   │   ├── analyticsreporting.v4.json
│   │   │       │   │   │   ├── androiddeviceprovisioning.v1.json
│   │   │       │   │   │   ├── androidenterprise.v1.json
│   │   │       │   │   │   ├── androidmanagement.v1.json
│   │   │       │   │   │   ├── androidpublisher.v3.json
│   │   │       │   │   │   ├── apigateway.v1.json
│   │   │       │   │   │   ├── apigateway.v1beta.json
│   │   │       │   │   │   ├── apigee.v1.json
│   │   │       │   │   │   ├── apigeeregistry.v1.json
│   │   │       │   │   │   ├── apihub.v1.json
│   │   │       │   │   │   ├── apikeys.v2.json
│   │   │       │   │   │   ├── apim.v1alpha.json
│   │   │       │   │   │   ├── appengine.v1.json
│   │   │       │   │   │   ├── appengine.v1alpha.json
│   │   │       │   │   │   ├── appengine.v1beta.json
│   │   │       │   │   │   ├── appengine.v1beta4.json
│   │   │       │   │   │   ├── appengine.v1beta5.json
│   │   │       │   │   │   ├── apphub.v1.json
│   │   │       │   │   │   ├── apphub.v1alpha.json
│   │   │       │   │   │   ├── appsmarket.v2.json
│   │   │       │   │   │   ├── area120tables.v1alpha1.json
│   │   │       │   │   │   ├── areainsights.v1.json
│   │   │       │   │   │   ├── artifactregistry.v1.json
│   │   │       │   │   │   ├── artifactregistry.v1beta1.json
│   │   │       │   │   │   ├── artifactregistry.v1beta2.json
│   │   │       │   │   │   ├── assuredworkloads.v1.json
│   │   │       │   │   │   ├── assuredworkloads.v1beta1.json
│   │   │       │   │   │   ├── authorizedbuyersmarketplace.v1.json
│   │   │       │   │   │   ├── authorizedbuyersmarketplace.v1alpha.json
│   │   │       │   │   │   ├── authorizedbuyersmarketplace.v1beta.json
│   │   │       │   │   │   ├── backupdr.v1.json
│   │   │       │   │   │   ├── baremetalsolution.v1.json
│   │   │       │   │   │   ├── baremetalsolution.v1alpha1.json
│   │   │       │   │   │   ├── baremetalsolution.v2.json
│   │   │       │   │   │   ├── batch.v1.json
│   │   │       │   │   │   ├── beyondcorp.v1.json
│   │   │       │   │   │   ├── beyondcorp.v1alpha.json
│   │   │       │   │   │   ├── biglake.v1.json
│   │   │       │   │   │   ├── bigquery.v2.json
│   │   │       │   │   │   ├── bigqueryconnection.v1.json
│   │   │       │   │   │   ├── bigqueryconnection.v1beta1.json
│   │   │       │   │   │   ├── bigquerydatapolicy.v1.json
│   │   │       │   │   │   ├── bigquerydatapolicy.v2.json
│   │   │       │   │   │   ├── bigquerydatatransfer.v1.json
│   │   │       │   │   │   ├── bigqueryreservation.v1.json
│   │   │       │   │   │   ├── bigqueryreservation.v1alpha2.json
│   │   │       │   │   │   ├── bigqueryreservation.v1beta1.json
│   │   │       │   │   │   ├── bigtableadmin.v1.json
│   │   │       │   │   │   ├── bigtableadmin.v2.json
│   │   │       │   │   │   ├── billingbudgets.v1.json
│   │   │       │   │   │   ├── billingbudgets.v1beta1.json
│   │   │       │   │   │   ├── binaryauthorization.v1.json
│   │   │       │   │   │   ├── binaryauthorization.v1beta1.json
│   │   │       │   │   │   ├── blockchainnodeengine.v1.json
│   │   │       │   │   │   ├── blogger.v2.json
│   │   │       │   │   │   ├── blogger.v3.json
│   │   │       │   │   │   ├── books.v1.json
│   │   │       │   │   │   ├── businessprofileperformance.v1.json
│   │   │       │   │   │   ├── calendar.v3.json
│   │   │       │   │   │   ├── certificatemanager.v1.json
│   │   │       │   │   │   ├── ces.v1.json
│   │   │       │   │   │   ├── ces.v1beta.json
│   │   │       │   │   │   ├── chat.v1.json
│   │   │       │   │   │   ├── checks.v1alpha.json
│   │   │       │   │   │   ├── chromemanagement.v1.json
│   │   │       │   │   │   ├── chromepolicy.v1.json
│   │   │       │   │   │   ├── chromeuxreport.v1.json
│   │   │       │   │   │   ├── chromewebstore.v1.1.json
│   │   │       │   │   │   ├── chromewebstore.v2.json
│   │   │       │   │   │   ├── civicinfo.v2.json
│   │   │       │   │   │   ├── classroom.v1.json
│   │   │       │   │   │   ├── cloudasset.v1.json
│   │   │       │   │   │   ├── cloudasset.v1beta1.json
│   │   │       │   │   │   ├── cloudasset.v1p1beta1.json
│   │   │       │   │   │   ├── cloudasset.v1p4beta1.json
│   │   │       │   │   │   ├── cloudasset.v1p5beta1.json
│   │   │       │   │   │   ├── cloudasset.v1p7beta1.json
│   │   │       │   │   │   ├── cloudbilling.v1.json
│   │   │       │   │   │   ├── cloudbilling.v1beta.json
│   │   │       │   │   │   ├── cloudbuild.v1.json
│   │   │       │   │   │   ├── cloudbuild.v1alpha1.json
│   │   │       │   │   │   ├── cloudbuild.v1alpha2.json
│   │   │       │   │   │   ├── cloudbuild.v1beta1.json
│   │   │       │   │   │   ├── cloudbuild.v2.json
│   │   │       │   │   │   ├── cloudchannel.v1.json
│   │   │       │   │   │   ├── cloudcommerceprocurement.v1.json
│   │   │       │   │   │   ├── cloudcontrolspartner.v1.json
│   │   │       │   │   │   ├── cloudcontrolspartner.v1beta.json
│   │   │       │   │   │   ├── clouddebugger.v2.json
│   │   │       │   │   │   ├── clouddeploy.v1.json
│   │   │       │   │   │   ├── clouderrorreporting.v1beta1.json
│   │   │       │   │   │   ├── cloudfunctions.v1.json
│   │   │       │   │   │   ├── cloudfunctions.v2.json
│   │   │       │   │   │   ├── cloudfunctions.v2alpha.json
│   │   │       │   │   │   ├── cloudfunctions.v2beta.json
│   │   │       │   │   │   ├── cloudidentity.v1.json
│   │   │       │   │   │   ├── cloudidentity.v1beta1.json
│   │   │       │   │   │   ├── cloudiot.v1.json
│   │   │       │   │   │   ├── cloudkms.v1.json
│   │   │       │   │   │   ├── cloudlocationfinder.v1.json
│   │   │       │   │   │   ├── cloudlocationfinder.v1alpha.json
│   │   │       │   │   │   ├── cloudprofiler.v2.json
│   │   │       │   │   │   ├── cloudresourcemanager.v1.json
│   │   │       │   │   │   ├── cloudresourcemanager.v1beta1.json
│   │   │       │   │   │   ├── cloudresourcemanager.v2.json
│   │   │       │   │   │   ├── cloudresourcemanager.v2beta1.json
│   │   │       │   │   │   ├── cloudresourcemanager.v3.json
│   │   │       │   │   │   ├── cloudscheduler.v1.json
│   │   │       │   │   │   ├── cloudscheduler.v1beta1.json
│   │   │       │   │   │   ├── cloudsearch.v1.json
│   │   │       │   │   │   ├── cloudshell.v1.json
│   │   │       │   │   │   ├── cloudshell.v1alpha1.json
│   │   │       │   │   │   ├── cloudsupport.v2.json
│   │   │       │   │   │   ├── cloudsupport.v2beta.json
│   │   │       │   │   │   ├── cloudtasks.v2.json
│   │   │       │   │   │   ├── cloudtasks.v2beta2.json
│   │   │       │   │   │   ├── cloudtasks.v2beta3.json
│   │   │       │   │   │   ├── cloudtrace.v1.json
│   │   │       │   │   │   ├── cloudtrace.v2.json
│   │   │       │   │   │   ├── cloudtrace.v2beta1.json
│   │   │       │   │   │   ├── composer.v1.json
│   │   │       │   │   │   ├── composer.v1beta1.json
│   │   │       │   │   │   ├── compute.alpha.json
│   │   │       │   │   │   ├── compute.beta.json
│   │   │       │   │   │   ├── compute.v1.json
│   │   │       │   │   │   ├── config.v1.json
│   │   │       │   │   │   ├── connectors.v1.json
│   │   │       │   │   │   ├── connectors.v2.json
│   │   │       │   │   │   ├── contactcenteraiplatform.v1alpha1.json
│   │   │       │   │   │   ├── contactcenterinsights.v1.json
│   │   │       │   │   │   ├── container.v1.json
│   │   │       │   │   │   ├── container.v1beta1.json
│   │   │       │   │   │   ├── containeranalysis.v1.json
│   │   │       │   │   │   ├── containeranalysis.v1alpha1.json
│   │   │       │   │   │   ├── containeranalysis.v1beta1.json
│   │   │       │   │   │   ├── content.v2.1.json
│   │   │       │   │   │   ├── content.v2.json
│   │   │       │   │   │   ├── contentwarehouse.v1.json
│   │   │       │   │   │   ├── css.v1.json
│   │   │       │   │   │   ├── customsearch.v1.json
│   │   │       │   │   │   ├── datacatalog.v1.json
│   │   │       │   │   │   ├── datacatalog.v1beta1.json
│   │   │       │   │   │   ├── dataflow.v1b3.json
│   │   │       │   │   │   ├── dataform.v1.json
│   │   │       │   │   │   ├── dataform.v1beta1.json
│   │   │       │   │   │   ├── datafusion.v1.json
│   │   │       │   │   │   ├── datafusion.v1beta1.json
│   │   │       │   │   │   ├── datalabeling.v1beta1.json
│   │   │       │   │   │   ├── datalineage.v1.json
│   │   │       │   │   │   ├── datamanager.v1.json
│   │   │       │   │   │   ├── datamigration.v1.json
│   │   │       │   │   │   ├── datamigration.v1beta1.json
│   │   │       │   │   │   ├── datapipelines.v1.json
│   │   │       │   │   │   ├── dataplex.v1.json
│   │   │       │   │   │   ├── dataportability.v1.json
│   │   │       │   │   │   ├── dataportability.v1beta.json
│   │   │       │   │   │   ├── dataproc.v1.json
│   │   │       │   │   │   ├── dataproc.v1beta2.json
│   │   │       │   │   │   ├── datastore.v1.json
│   │   │       │   │   │   ├── datastore.v1beta1.json
│   │   │       │   │   │   ├── datastore.v1beta3.json
│   │   │       │   │   │   ├── datastream.v1.json
│   │   │       │   │   │   ├── datastream.v1alpha1.json
│   │   │       │   │   │   ├── deploymentmanager.alpha.json
│   │   │       │   │   │   ├── deploymentmanager.v2.json
│   │   │       │   │   │   ├── deploymentmanager.v2beta.json
│   │   │       │   │   │   ├── developerconnect.v1.json
│   │   │       │   │   │   ├── developerknowledge.v1.json
│   │   │       │   │   │   ├── developerknowledge.v1alpha.json
│   │   │       │   │   │   ├── dfareporting.v3.3.json
│   │   │       │   │   │   ├── dfareporting.v3.4.json
│   │   │       │   │   │   ├── dfareporting.v3.5.json
│   │   │       │   │   │   ├── dfareporting.v4.json
│   │   │       │   │   │   ├── dfareporting.v5.json
│   │   │       │   │   │   ├── dialogflow.v2.json
│   │   │       │   │   │   ├── dialogflow.v2beta1.json
│   │   │       │   │   │   ├── dialogflow.v3.json
│   │   │       │   │   │   ├── dialogflow.v3beta1.json
│   │   │       │   │   │   ├── digitalassetlinks.v1.json
│   │   │       │   │   │   ├── discovery.v1.json
│   │   │       │   │   │   ├── discoveryengine.v1.json
│   │   │       │   │   │   ├── discoveryengine.v1alpha.json
│   │   │       │   │   │   ├── discoveryengine.v1beta.json
│   │   │       │   │   │   ├── displayvideo.v1.json
│   │   │       │   │   │   ├── displayvideo.v2.json
│   │   │       │   │   │   ├── displayvideo.v3.json
│   │   │       │   │   │   ├── displayvideo.v4.json
│   │   │       │   │   │   ├── dlp.v2.json
│   │   │       │   │   │   ├── dns.v1.json
│   │   │       │   │   │   ├── dns.v1beta2.json
│   │   │       │   │   │   ├── dns.v2.json
│   │   │       │   │   │   ├── docs.v1.json
│   │   │       │   │   │   ├── documentai.v1.json
│   │   │       │   │   │   ├── documentai.v1beta2.json
│   │   │       │   │   │   ├── documentai.v1beta3.json
│   │   │       │   │   │   ├── domains.v1.json
│   │   │       │   │   │   ├── domains.v1alpha2.json
│   │   │       │   │   │   ├── domains.v1beta1.json
│   │   │       │   │   │   ├── domainsrdap.v1.json
│   │   │       │   │   │   ├── doubleclickbidmanager.v1.1.json
│   │   │       │   │   │   ├── doubleclickbidmanager.v1.json
│   │   │       │   │   │   ├── doubleclickbidmanager.v2.json
│   │   │       │   │   │   ├── doubleclicksearch.v2.json
│   │   │       │   │   │   ├── drive.v2.json
│   │   │       │   │   │   ├── drive.v3.json
│   │   │       │   │   │   ├── driveactivity.v2.json
│   │   │       │   │   │   ├── drivelabels.v2.json
│   │   │       │   │   │   ├── drivelabels.v2beta.json
│   │   │       │   │   │   ├── essentialcontacts.v1.json
│   │   │       │   │   │   ├── eventarc.v1.json
│   │   │       │   │   │   ├── eventarc.v1beta1.json
│   │   │       │   │   │   ├── factchecktools.v1alpha1.json
│   │   │       │   │   │   ├── fcm.v1.json
│   │   │       │   │   │   ├── fcmdata.v1beta1.json
│   │   │       │   │   │   ├── file.v1.json
│   │   │       │   │   │   ├── file.v1beta1.json
│   │   │       │   │   │   ├── firebase.v1beta1.json
│   │   │       │   │   │   ├── firebaseappcheck.v1.json
│   │   │       │   │   │   ├── firebaseappcheck.v1beta.json
│   │   │       │   │   │   ├── firebaseappdistribution.v1.json
│   │   │       │   │   │   ├── firebaseappdistribution.v1alpha.json
│   │   │       │   │   │   ├── firebaseapphosting.v1.json
│   │   │       │   │   │   ├── firebaseapphosting.v1beta.json
│   │   │       │   │   │   ├── firebasedatabase.v1beta.json
│   │   │       │   │   │   ├── firebasedataconnect.v1.json
│   │   │       │   │   │   ├── firebasedataconnect.v1beta.json
│   │   │       │   │   │   ├── firebasedynamiclinks.v1.json
│   │   │       │   │   │   ├── firebasehosting.v1.json
│   │   │       │   │   │   ├── firebasehosting.v1beta1.json
│   │   │       │   │   │   ├── firebaseml.v1.json
│   │   │       │   │   │   ├── firebaseml.v1beta2.json
│   │   │       │   │   │   ├── firebaseml.v2beta.json
│   │   │       │   │   │   ├── firebaserules.v1.json
│   │   │       │   │   │   ├── firebasestorage.v1beta.json
│   │   │       │   │   │   ├── firestore.v1.json
│   │   │       │   │   │   ├── firestore.v1beta1.json
│   │   │       │   │   │   ├── firestore.v1beta2.json
│   │   │       │   │   │   ├── fitness.v1.json
│   │   │       │   │   │   ├── forms.v1.json
│   │   │       │   │   │   ├── games.v1.json
│   │   │       │   │   │   ├── gamesConfiguration.v1configuration.json
│   │   │       │   │   │   ├── gamesManagement.v1management.json
│   │   │       │   │   │   ├── gameservices.v1.json
│   │   │       │   │   │   ├── gameservices.v1beta.json
│   │   │       │   │   │   ├── genomics.v1.json
│   │   │       │   │   │   ├── genomics.v1alpha2.json
│   │   │       │   │   │   ├── genomics.v2alpha1.json
│   │   │       │   │   │   ├── gkebackup.v1.json
│   │   │       │   │   │   ├── gkehub.v1.json
│   │   │       │   │   │   ├── gkehub.v1alpha.json
│   │   │       │   │   │   ├── gkehub.v1alpha2.json
│   │   │       │   │   │   ├── gkehub.v1beta.json
│   │   │       │   │   │   ├── gkehub.v1beta1.json
│   │   │       │   │   │   ├── gkehub.v2.json
│   │   │       │   │   │   ├── gkehub.v2alpha.json
│   │   │       │   │   │   ├── gkehub.v2beta.json
│   │   │       │   │   │   ├── gkeonprem.v1.json
│   │   │       │   │   │   ├── gmail.v1.json
│   │   │       │   │   │   ├── gmailpostmastertools.v1.json
│   │   │       │   │   │   ├── gmailpostmastertools.v1beta1.json
│   │   │       │   │   │   ├── gmailpostmastertools.v2.json
│   │   │       │   │   │   ├── groupsmigration.v1.json
│   │   │       │   │   │   ├── groupssettings.v1.json
│   │   │       │   │   │   ├── health.v4.json
│   │   │       │   │   │   ├── healthcare.v1.json
│   │   │       │   │   │   ├── healthcare.v1beta1.json
│   │   │       │   │   │   ├── homegraph.v1.json
│   │   │       │   │   │   ├── hypercomputecluster.v1.json
│   │   │       │   │   │   ├── iam.v1.json
│   │   │       │   │   │   ├── iam.v2.json
│   │   │       │   │   │   ├── iam.v2beta.json
│   │   │       │   │   │   ├── iamcredentials.v1.json
│   │   │       │   │   │   ├── iap.v1.json
│   │   │       │   │   │   ├── iap.v1beta1.json
│   │   │       │   │   │   ├── ideahub.v1alpha.json
│   │   │       │   │   │   ├── ideahub.v1beta.json
│   │   │       │   │   │   ├── identitytoolkit.v1.json
│   │   │       │   │   │   ├── identitytoolkit.v2.json
│   │   │       │   │   │   ├── identitytoolkit.v3.json
│   │   │       │   │   │   ├── ids.v1.json
│   │   │       │   │   │   ├── index.json
│   │   │       │   │   │   ├── indexing.v3.json
│   │   │       │   │   │   ├── integrations.v1.json
│   │   │       │   │   │   ├── integrations.v1alpha.json
│   │   │       │   │   │   ├── jobs.v2.json
│   │   │       │   │   │   ├── jobs.v3.json
│   │   │       │   │   │   ├── jobs.v3p1beta1.json
│   │   │       │   │   │   ├── jobs.v4.json
│   │   │       │   │   │   ├── keep.v1.json
│   │   │       │   │   │   ├── kgsearch.v1.json
│   │   │       │   │   │   ├── kmsinventory.v1.json
│   │   │       │   │   │   ├── language.v1.json
│   │   │       │   │   │   ├── language.v1beta1.json
│   │   │       │   │   │   ├── language.v1beta2.json
│   │   │       │   │   │   ├── language.v2.json
│   │   │       │   │   │   ├── libraryagent.v1.json
│   │   │       │   │   │   ├── licensing.v1.json
│   │   │       │   │   │   ├── lifesciences.v2beta.json
│   │   │       │   │   │   ├── localservices.v1.json
│   │   │       │   │   │   ├── logging.v2.json
│   │   │       │   │   │   ├── looker.v1.json
│   │   │       │   │   │   ├── managedidentities.v1.json
│   │   │       │   │   │   ├── managedidentities.v1alpha1.json
│   │   │       │   │   │   ├── managedidentities.v1beta1.json
│   │   │       │   │   │   ├── managedkafka.v1.json
│   │   │       │   │   │   ├── manufacturers.v1.json
│   │   │       │   │   │   ├── marketingplatformadmin.v1alpha.json
│   │   │       │   │   │   ├── meet.v2.json
│   │   │       │   │   │   ├── memcache.v1.json
│   │   │       │   │   │   ├── memcache.v1beta2.json
│   │   │       │   │   │   ├── merchantapi.accounts_v1.json
│   │   │       │   │   │   ├── merchantapi.accounts_v1beta.json
│   │   │       │   │   │   ├── merchantapi.conversions_v1.json
│   │   │       │   │   │   ├── merchantapi.conversions_v1beta.json
│   │   │       │   │   │   ├── merchantapi.datasources_v1.json
│   │   │       │   │   │   ├── merchantapi.datasources_v1beta.json
│   │   │       │   │   │   ├── merchantapi.inventories_v1.json
│   │   │       │   │   │   ├── merchantapi.inventories_v1beta.json
│   │   │       │   │   │   ├── merchantapi.issueresolution_v1.json
│   │   │       │   │   │   ├── merchantapi.issueresolution_v1beta.json
│   │   │       │   │   │   ├── merchantapi.lfp_v1.json
│   │   │       │   │   │   ├── merchantapi.lfp_v1beta.json
│   │   │       │   │   │   ├── merchantapi.notifications_v1.json
│   │   │       │   │   │   ├── merchantapi.notifications_v1beta.json
│   │   │       │   │   │   ├── merchantapi.ordertracking_v1.json
│   │   │       │   │   │   ├── merchantapi.ordertracking_v1beta.json
│   │   │       │   │   │   ├── merchantapi.products_v1.json
│   │   │       │   │   │   ├── merchantapi.products_v1beta.json
│   │   │       │   │   │   ├── merchantapi.promotions_v1.json
│   │   │       │   │   │   ├── merchantapi.promotions_v1beta.json
│   │   │       │   │   │   ├── merchantapi.quota_v1.json
│   │   │       │   │   │   ├── merchantapi.quota_v1beta.json
│   │   │       │   │   │   ├── merchantapi.reports_v1.json
│   │   │       │   │   │   ├── merchantapi.reports_v1beta.json
│   │   │       │   │   │   ├── merchantapi.reviews_v1beta.json
│   │   │       │   │   │   ├── metastore.v1.json
│   │   │       │   │   │   ├── metastore.v1alpha.json
│   │   │       │   │   │   ├── metastore.v1beta.json
│   │   │       │   │   │   ├── metastore.v2.json
│   │   │       │   │   │   ├── metastore.v2alpha.json
│   │   │       │   │   │   ├── metastore.v2beta.json
│   │   │       │   │   │   ├── migrationcenter.v1.json
│   │   │       │   │   │   ├── migrationcenter.v1alpha1.json
│   │   │       │   │   │   ├── ml.v1.json
│   │   │       │   │   │   ├── monitoring.v1.json
│   │   │       │   │   │   ├── monitoring.v3.json
│   │   │       │   │   │   ├── mybusinessaccountmanagement.v1.json
│   │   │       │   │   │   ├── mybusinessbusinesscalls.v1.json
│   │   │       │   │   │   ├── mybusinessbusinessinformation.v1.json
│   │   │       │   │   │   ├── mybusinesslodging.v1.json
│   │   │       │   │   │   ├── mybusinessnotifications.v1.json
│   │   │       │   │   │   ├── mybusinessplaceactions.v1.json
│   │   │       │   │   │   ├── mybusinessqanda.v1.json
│   │   │       │   │   │   ├── mybusinessverifications.v1.json
│   │   │       │   │   │   ├── netapp.v1.json
│   │   │       │   │   │   ├── netapp.v1beta1.json
│   │   │       │   │   │   ├── networkconnectivity.v1.json
│   │   │       │   │   │   ├── networkconnectivity.v1alpha1.json
│   │   │       │   │   │   ├── networkmanagement.v1.json
│   │   │       │   │   │   ├── networkmanagement.v1beta1.json
│   │   │       │   │   │   ├── networksecurity.v1.json
│   │   │       │   │   │   ├── networksecurity.v1beta1.json
│   │   │       │   │   │   ├── networkservices.v1.json
│   │   │       │   │   │   ├── networkservices.v1beta1.json
│   │   │       │   │   │   ├── notebooks.v1.json
│   │   │       │   │   │   ├── notebooks.v2.json
│   │   │       │   │   │   ├── oauth2.v2.json
│   │   │       │   │   │   ├── observability.v1.json
│   │   │       │   │   │   ├── ondemandscanning.v1.json
│   │   │       │   │   │   ├── ondemandscanning.v1beta1.json
│   │   │       │   │   │   ├── oracledatabase.v1.json
│   │   │       │   │   │   ├── orgpolicy.v2.json
│   │   │       │   │   │   ├── osconfig.v1.json
│   │   │       │   │   │   ├── osconfig.v1alpha.json
│   │   │       │   │   │   ├── osconfig.v1beta.json
│   │   │       │   │   │   ├── osconfig.v2.json
│   │   │       │   │   │   ├── osconfig.v2beta.json
│   │   │       │   │   │   ├── oslogin.v1.json
│   │   │       │   │   │   ├── oslogin.v1alpha.json
│   │   │       │   │   │   ├── oslogin.v1beta.json
│   │   │       │   │   │   ├── pagespeedonline.v5.json
│   │   │       │   │   │   ├── parallelstore.v1.json
│   │   │       │   │   │   ├── parallelstore.v1beta.json
│   │   │       │   │   │   ├── parametermanager.v1.json
│   │   │       │   │   │   ├── paymentsresellersubscription.v1.json
│   │   │       │   │   │   ├── people.v1.json
│   │   │       │   │   │   ├── places.v1.json
│   │   │       │   │   │   ├── playablelocations.v3.json
│   │   │       │   │   │   ├── playcustomapp.v1.json
│   │   │       │   │   │   ├── playdeveloperreporting.v1alpha1.json
│   │   │       │   │   │   ├── playdeveloperreporting.v1beta1.json
│   │   │       │   │   │   ├── playgrouping.v1alpha1.json
│   │   │       │   │   │   ├── playintegrity.v1.json
│   │   │       │   │   │   ├── policyanalyzer.v1.json
│   │   │       │   │   │   ├── policyanalyzer.v1beta1.json
│   │   │       │   │   │   ├── policysimulator.v1.json
│   │   │       │   │   │   ├── policysimulator.v1alpha.json
│   │   │       │   │   │   ├── policysimulator.v1beta.json
│   │   │       │   │   │   ├── policysimulator.v1beta1.json
│   │   │       │   │   │   ├── policytroubleshooter.v1.json
│   │   │       │   │   │   ├── policytroubleshooter.v1beta.json
│   │   │       │   │   │   ├── policytroubleshooter.v3.json
│   │   │       │   │   │   ├── policytroubleshooter.v3beta.json
│   │   │       │   │   │   ├── pollen.v1.json
│   │   │       │   │   │   ├── poly.v1.json
│   │   │       │   │   │   ├── privateca.v1.json
│   │   │       │   │   │   ├── privateca.v1beta1.json
│   │   │       │   │   │   ├── prod_tt_sasportal.v1alpha1.json
│   │   │       │   │   │   ├── publicca.v1.json
│   │   │       │   │   │   ├── publicca.v1alpha1.json
│   │   │       │   │   │   ├── publicca.v1beta1.json
│   │   │       │   │   │   ├── pubsub.v1.json
│   │   │       │   │   │   ├── pubsub.v1beta1a.json
│   │   │       │   │   │   ├── pubsub.v1beta2.json
│   │   │       │   │   │   ├── pubsublite.v1.json
│   │   │       │   │   │   ├── rapidmigrationassessment.v1.json
│   │   │       │   │   │   ├── readerrevenuesubscriptionlinking.v1.json
│   │   │       │   │   │   ├── realtimebidding.v1.json
│   │   │       │   │   │   ├── realtimebidding.v1alpha.json
│   │   │       │   │   │   ├── recaptchaenterprise.v1.json
│   │   │       │   │   │   ├── recommendationengine.v1beta1.json
│   │   │       │   │   │   ├── recommender.v1.json
│   │   │       │   │   │   ├── recommender.v1beta1.json
│   │   │       │   │   │   ├── redis.v1.json
│   │   │       │   │   │   ├── redis.v1beta1.json
│   │   │       │   │   │   ├── remotebuildexecution.v1.json
│   │   │       │   │   │   ├── remotebuildexecution.v1alpha.json
│   │   │       │   │   │   ├── remotebuildexecution.v2.json
│   │   │       │   │   │   ├── reseller.v1.json
│   │   │       │   │   │   ├── resourcesettings.v1.json
│   │   │       │   │   │   ├── retail.v2.json
│   │   │       │   │   │   ├── retail.v2alpha.json
│   │   │       │   │   │   ├── retail.v2beta.json
│   │   │       │   │   │   ├── run.v1.json
│   │   │       │   │   │   ├── run.v1alpha1.json
│   │   │       │   │   │   ├── run.v1beta1.json
│   │   │       │   │   │   ├── run.v2.json
│   │   │       │   │   │   ├── runtimeconfig.v1.json
│   │   │       │   │   │   ├── runtimeconfig.v1beta1.json
│   │   │       │   │   │   ├── saasservicemgmt.v1.json
│   │   │       │   │   │   ├── saasservicemgmt.v1beta1.json
│   │   │       │   │   │   ├── safebrowsing.v4.json
│   │   │       │   │   │   ├── safebrowsing.v5.json
│   │   │       │   │   │   ├── sasportal.v1alpha1.json
│   │   │       │   │   │   ├── script.v1.json
│   │   │       │   │   │   ├── searchads360.v0.json
│   │   │       │   │   │   ├── searchconsole.v1.json
│   │   │       │   │   │   ├── secretmanager.v1.json
│   │   │       │   │   │   ├── secretmanager.v1beta1.json
│   │   │       │   │   │   ├── secretmanager.v1beta2.json
│   │   │       │   │   │   ├── securesourcemanager.v1.json
│   │   │       │   │   │   ├── securitycenter.v1.json
│   │   │       │   │   │   ├── securitycenter.v1beta1.json
│   │   │       │   │   │   ├── securitycenter.v1beta2.json
│   │   │       │   │   │   ├── securityposture.v1.json
│   │   │       │   │   │   ├── serviceconsumermanagement.v1.json
│   │   │       │   │   │   ├── serviceconsumermanagement.v1beta1.json
│   │   │       │   │   │   ├── servicecontrol.v1.json
│   │   │       │   │   │   ├── servicecontrol.v2.json
│   │   │       │   │   │   ├── servicedirectory.v1.json
│   │   │       │   │   │   ├── servicedirectory.v1beta1.json
│   │   │       │   │   │   ├── servicemanagement.v1.json
│   │   │       │   │   │   ├── servicenetworking.v1.json
│   │   │       │   │   │   ├── servicenetworking.v1beta.json
│   │   │       │   │   │   ├── serviceusage.v1.json
│   │   │       │   │   │   ├── serviceusage.v1beta1.json
│   │   │       │   │   │   ├── sheets.v4.json
│   │   │       │   │   │   ├── siteVerification.v1.json
│   │   │       │   │   │   ├── slides.v1.json
│   │   │       │   │   │   ├── smartdevicemanagement.v1.json
│   │   │       │   │   │   ├── solar.v1.json
│   │   │       │   │   │   ├── sourcerepo.v1.json
│   │   │       │   │   │   ├── spanner.v1.json
│   │   │       │   │   │   ├── speech.v1.json
│   │   │       │   │   │   ├── speech.v1p1beta1.json
│   │   │       │   │   │   ├── speech.v2beta1.json
│   │   │       │   │   │   ├── sqladmin.v1.json
│   │   │       │   │   │   ├── sqladmin.v1beta4.json
│   │   │       │   │   │   ├── storage.v1.json
│   │   │       │   │   │   ├── storagebatchoperations.v1.json
│   │   │       │   │   │   ├── storagetransfer.v1.json
│   │   │       │   │   │   ├── streetviewpublish.v1.json
│   │   │       │   │   │   ├── sts.v1.json
│   │   │       │   │   │   ├── sts.v1beta.json
│   │   │       │   │   │   ├── tagmanager.v1.json
│   │   │       │   │   │   ├── tagmanager.v2.json
│   │   │       │   │   │   ├── tasks.v1.json
│   │   │       │   │   │   ├── testing.v1.json
│   │   │       │   │   │   ├── texttospeech.v1.json
│   │   │       │   │   │   ├── texttospeech.v1beta1.json
│   │   │       │   │   │   ├── threatintelligence.v1beta.json
│   │   │       │   │   │   ├── toolresults.v1beta3.json
│   │   │       │   │   │   ├── tpu.v1.json
│   │   │       │   │   │   ├── tpu.v1alpha1.json
│   │   │       │   │   │   ├── tpu.v2.json
│   │   │       │   │   │   ├── tpu.v2alpha1.json
│   │   │       │   │   │   ├── trafficdirector.v2.json
│   │   │       │   │   │   ├── trafficdirector.v3.json
│   │   │       │   │   │   ├── transcoder.v1.json
│   │   │       │   │   │   ├── transcoder.v1beta1.json
│   │   │       │   │   │   ├── translate.v2.json
│   │   │       │   │   │   ├── translate.v3.json
│   │   │       │   │   │   ├── translate.v3beta1.json
│   │   │       │   │   │   ├── travelimpactmodel.v1.json
│   │   │       │   │   │   ├── vault.v1.json
│   │   │       │   │   │   ├── vectortile.v1.json
│   │   │       │   │   │   ├── verifiedaccess.v1.json
│   │   │       │   │   │   ├── verifiedaccess.v2.json
│   │   │       │   │   │   ├── versionhistory.v1.json
│   │   │       │   │   │   ├── videointelligence.v1.json
│   │   │       │   │   │   ├── videointelligence.v1beta2.json
│   │   │       │   │   │   ├── videointelligence.v1p1beta1.json
│   │   │       │   │   │   ├── videointelligence.v1p2beta1.json
│   │   │       │   │   │   ├── videointelligence.v1p3beta1.json
│   │   │       │   │   │   ├── vision.v1.json
│   │   │       │   │   │   ├── vision.v1p1beta1.json
│   │   │       │   │   │   ├── vision.v1p2beta1.json
│   │   │       │   │   │   ├── vmmigration.v1.json
│   │   │       │   │   │   ├── vmmigration.v1alpha1.json
│   │   │       │   │   │   ├── vmwareengine.v1.json
│   │   │       │   │   │   ├── vpcaccess.v1.json
│   │   │       │   │   │   ├── vpcaccess.v1beta1.json
│   │   │       │   │   │   ├── walletobjects.v1.json
│   │   │       │   │   │   ├── webfonts.v1.json
│   │   │       │   │   │   ├── webmasters.v3.json
│   │   │       │   │   │   ├── webrisk.v1.json
│   │   │       │   │   │   ├── websecurityscanner.v1.json
│   │   │       │   │   │   ├── websecurityscanner.v1alpha.json
│   │   │       │   │   │   ├── websecurityscanner.v1beta.json
│   │   │       │   │   │   ├── workflowexecutions.v1.json
│   │   │       │   │   │   ├── workflowexecutions.v1beta.json
│   │   │       │   │   │   ├── workflows.v1.json
│   │   │       │   │   │   ├── workflows.v1beta.json
│   │   │       │   │   │   ├── workloadmanager.v1.json
│   │   │       │   │   │   ├── workspaceevents.v1.json
│   │   │       │   │   │   ├── workstations.v1.json
│   │   │       │   │   │   ├── workstations.v1beta.json
│   │   │       │   │   │   ├── youtube.v3.json
│   │   │       │   │   │   ├── youtubeAnalytics.v1.json
│   │   │       │   │   │   ├── youtubeAnalytics.v2.json
│   │   │       │   │   │   └── youtubereporting.v1.json
│   │   │       │   │   └── file_cache.py
│   │   │       │   ├── errors.py
│   │   │       │   ├── http.py
│   │   │       │   ├── mimeparse.py
│   │   │       │   ├── model.py
│   │   │       │   ├── sample_tools.py
│   │   │       │   ├── schema.py
│   │   │       │   └── version.py
│   │   │       ├── googleapis_common_protos-1.75.0.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   ├── licenses
│   │   │       │   │   └── LICENSE
│   │   │       │   └── top_level.txt
│   │   │       ├── greenlet
│   │   │       │   ├── CObjects.cpp
│   │   │       │   ├── PyGreenlet.cpp
│   │   │       │   ├── PyGreenlet.hpp
│   │   │       │   ├── PyGreenletUnswitchable.cpp
│   │   │       │   ├── PyModule.cpp
│   │   │       │   ├── TBrokenGreenlet.cpp
│   │   │       │   ├── TExceptionState.cpp
│   │   │       │   ├── TGreenlet.cpp
│   │   │       │   ├── TGreenlet.hpp
│   │   │       │   ├── TGreenletGlobals.cpp
│   │   │       │   ├── TMainGreenlet.cpp
│   │   │       │   ├── TPythonState.cpp
│   │   │       │   ├── TStackState.cpp
│   │   │       │   ├── TThreadState.hpp
│   │   │       │   ├── TThreadStateCreator.hpp
│   │   │       │   ├── TThreadStateDestroy.cpp
│   │   │       │   ├── TUserGreenlet.cpp
│   │   │       │   ├── __init__.py
│   │   │       │   ├── _greenlet.cp311-win_amd64.pyd
│   │   │       │   ├── greenlet.cpp
│   │   │       │   ├── greenlet.h
│   │   │       │   ├── greenlet_allocator.hpp
│   │   │       │   ├── greenlet_compiler_compat.hpp
│   │   │       │   ├── greenlet_cpython_compat.hpp
│   │   │       │   ├── greenlet_exceptions.hpp
│   │   │       │   ├── greenlet_internal.hpp
│   │   │       │   ├── greenlet_msvc_compat.hpp
│   │   │       │   ├── greenlet_refs.hpp
│   │   │       │   ├── greenlet_slp_switch.hpp
│   │   │       │   ├── greenlet_thread_support.hpp
│   │   │       │   ├── platform
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── setup_switch_x64_masm.cmd
│   │   │       │   │   ├── switch_aarch64_gcc.h
│   │   │       │   │   ├── switch_alpha_unix.h
│   │   │       │   │   ├── switch_amd64_unix.h
│   │   │       │   │   ├── switch_arm32_gcc.h
│   │   │       │   │   ├── switch_arm32_ios.h
│   │   │       │   │   ├── switch_arm64_masm.asm
│   │   │       │   │   ├── switch_arm64_masm.obj
│   │   │       │   │   ├── switch_arm64_msvc.h
│   │   │       │   │   ├── switch_csky_gcc.h
│   │   │       │   │   ├── switch_loongarch64_linux.h
│   │   │       │   │   ├── switch_m68k_gcc.h
│   │   │       │   │   ├── switch_mips_unix.h
│   │   │       │   │   ├── switch_ppc64_aix.h
│   │   │       │   │   ├── switch_ppc64_linux.h
│   │   │       │   │   ├── switch_ppc_aix.h
│   │   │       │   │   ├── switch_ppc_linux.h
│   │   │       │   │   ├── switch_ppc_macosx.h
│   │   │       │   │   ├── switch_ppc_unix.h
│   │   │       │   │   ├── switch_riscv_unix.h
│   │   │       │   │   ├── switch_s390_unix.h
│   │   │       │   │   ├── switch_sh_gcc.h
│   │   │       │   │   ├── switch_sparc_sun_gcc.h
│   │   │       │   │   ├── switch_x32_unix.h
│   │   │       │   │   ├── switch_x64_masm.asm
│   │   │       │   │   ├── switch_x64_masm.obj
│   │   │       │   │   ├── switch_x64_msvc.h
│   │   │       │   │   ├── switch_x86_msvc.h
│   │   │       │   │   └── switch_x86_unix.h
│   │   │       │   ├── slp_platformselect.h
│   │   │       │   └── tests
│   │   │       │       ├── __init__.py
│   │   │       │       ├── _test_extension.c
│   │   │       │       ├── _test_extension.cp311-win_amd64.pyd
│   │   │       │       ├── _test_extension_cpp.cp311-win_amd64.pyd
│   │   │       │       ├── _test_extension_cpp.cpp
│   │   │       │       ├── fail_clearing_run_switches.py
│   │   │       │       ├── fail_cpp_exception.py
│   │   │       │       ├── fail_initialstub_already_started.py
│   │   │       │       ├── fail_slp_switch.py
│   │   │       │       ├── fail_switch_three_greenlets.py
│   │   │       │       ├── fail_switch_three_greenlets2.py
│   │   │       │       ├── fail_switch_two_greenlets.py
│   │   │       │       ├── leakcheck.py
│   │   │       │       ├── test_contextvars.py
│   │   │       │       ├── test_cpp.py
│   │   │       │       ├── test_extension_interface.py
│   │   │       │       ├── test_gc.py
│   │   │       │       ├── test_generator.py
│   │   │       │       ├── test_generator_nested.py
│   │   │       │       ├── test_greenlet.py
│   │   │       │       ├── test_greenlet_trash.py
│   │   │       │       ├── test_interpreter_shutdown.py
│   │   │       │       ├── test_leaks.py
│   │   │       │       ├── test_stack_saved.py
│   │   │       │       ├── test_throw.py
│   │   │       │       ├── test_tracing.py
│   │   │       │       ├── test_version.py
│   │   │       │       └── test_weakref.py
│   │   │       ├── greenlet-3.5.0.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   ├── licenses
│   │   │       │   │   ├── LICENSE
│   │   │       │   │   └── LICENSE.PSF
│   │   │       │   └── top_level.txt
│   │   │       ├── grpc
│   │   │       │   ├── __init__.py
│   │   │       │   ├── _auth.py
│   │   │       │   ├── _channel.py
│   │   │       │   ├── _common.py
│   │   │       │   ├── _compression.py
│   │   │       │   ├── _cython
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _credentials
│   │   │       │   │   │   └── roots.pem
│   │   │       │   │   ├── _cygrpc
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   └── private_key_signing
│   │   │       │   │   │       ├── private_key_signer_py_wrapper.cc
│   │   │       │   │   │       └── private_key_signer_py_wrapper.h
│   │   │       │   │   └── cygrpc.cp311-win_amd64.pyd
│   │   │       │   ├── _grpcio_metadata.py
│   │   │       │   ├── _interceptor.py
│   │   │       │   ├── _observability.py
│   │   │       │   ├── _plugin_wrapping.py
│   │   │       │   ├── _runtime_protos.py
│   │   │       │   ├── _server.py
│   │   │       │   ├── _simple_stubs.py
│   │   │       │   ├── _typing.py
│   │   │       │   ├── _utilities.py
│   │   │       │   ├── aio
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _base_call.py
│   │   │       │   │   ├── _base_channel.py
│   │   │       │   │   ├── _base_server.py
│   │   │       │   │   ├── _call.py
│   │   │       │   │   ├── _channel.py
│   │   │       │   │   ├── _interceptor.py
│   │   │       │   │   ├── _metadata.py
│   │   │       │   │   ├── _server.py
│   │   │       │   │   ├── _typing.py
│   │   │       │   │   └── _utils.py
│   │   │       │   ├── beta
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _client_adaptations.py
│   │   │       │   │   ├── _metadata.py
│   │   │       │   │   ├── _server_adaptations.py
│   │   │       │   │   ├── implementations.py
│   │   │       │   │   ├── interfaces.py
│   │   │       │   │   └── utilities.py
│   │   │       │   ├── experimental
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── aio
│   │   │       │   │   │   └── __init__.py
│   │   │       │   │   ├── gevent.py
│   │   │       │   │   └── session_cache.py
│   │   │       │   └── framework
│   │   │       │       ├── __init__.py
│   │   │       │       ├── common
│   │   │       │       │   ├── __init__.py
│   │   │       │       │   ├── cardinality.py
│   │   │       │       │   └── style.py
│   │   │       │       ├── foundation
│   │   │       │       │   ├── __init__.py
│   │   │       │       │   ├── abandonment.py
│   │   │       │       │   ├── callable_util.py
│   │   │       │       │   ├── future.py
│   │   │       │       │   ├── logging_pool.py
│   │   │       │       │   ├── stream.py
│   │   │       │       │   └── stream_util.py
│   │   │       │       └── interfaces
│   │   │       │           ├── __init__.py
│   │   │       │           ├── base
│   │   │       │           │   ├── __init__.py
│   │   │       │           │   ├── base.py
│   │   │       │           │   └── utilities.py
│   │   │       │           └── face
│   │   │       │               ├── __init__.py
│   │   │       │               ├── face.py
│   │   │       │               └── utilities.py
│   │   │       ├── grpc_status
│   │   │       │   ├── __init__.py
│   │   │       │   ├── _async.py
│   │   │       │   ├── _common.py
│   │   │       │   └── rpc_status.py
│   │   │       ├── grpcio-1.80.0.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   ├── licenses
│   │   │       │   │   └── LICENSE
│   │   │       │   └── top_level.txt
│   │   │       ├── grpcio_status-1.71.2.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── LICENSE
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   └── top_level.txt
│   │   │       ├── h11
│   │   │       │   ├── __init__.py
│   │   │       │   ├── _abnf.py
│   │   │       │   ├── _connection.py
│   │   │       │   ├── _events.py
│   │   │       │   ├── _headers.py
│   │   │       │   ├── _readers.py
│   │   │       │   ├── _receivebuffer.py
│   │   │       │   ├── _state.py
│   │   │       │   ├── _util.py
│   │   │       │   ├── _version.py
│   │   │       │   ├── _writers.py
│   │   │       │   └── py.typed
│   │   │       ├── h11-0.16.0.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   ├── licenses
│   │   │       │   │   └── LICENSE.txt
│   │   │       │   └── top_level.txt
│   │   │       ├── httpcore
│   │   │       │   ├── __init__.py
│   │   │       │   ├── _api.py
│   │   │       │   ├── _async
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── connection.py
│   │   │       │   │   ├── connection_pool.py
│   │   │       │   │   ├── http11.py
│   │   │       │   │   ├── http2.py
│   │   │       │   │   ├── http_proxy.py
│   │   │       │   │   ├── interfaces.py
│   │   │       │   │   └── socks_proxy.py
│   │   │       │   ├── _backends
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── anyio.py
│   │   │       │   │   ├── auto.py
│   │   │       │   │   ├── base.py
│   │   │       │   │   ├── mock.py
│   │   │       │   │   ├── sync.py
│   │   │       │   │   └── trio.py
│   │   │       │   ├── _exceptions.py
│   │   │       │   ├── _models.py
│   │   │       │   ├── _ssl.py
│   │   │       │   ├── _sync
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── connection.py
│   │   │       │   │   ├── connection_pool.py
│   │   │       │   │   ├── http11.py
│   │   │       │   │   ├── http2.py
│   │   │       │   │   ├── http_proxy.py
│   │   │       │   │   ├── interfaces.py
│   │   │       │   │   └── socks_proxy.py
│   │   │       │   ├── _synchronization.py
│   │   │       │   ├── _trace.py
│   │   │       │   ├── _utils.py
│   │   │       │   └── py.typed
│   │   │       ├── httpcore-1.0.9.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   └── licenses
│   │   │       │       └── LICENSE.md
│   │   │       ├── httplib2
│   │   │       │   ├── __init__.py
│   │   │       │   ├── auth.py
│   │   │       │   ├── cacerts.txt
│   │   │       │   ├── certs.py
│   │   │       │   ├── error.py
│   │   │       │   └── iri2uri.py
│   │   │       ├── httplib2-0.31.2.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   ├── licenses
│   │   │       │   │   └── LICENSE
│   │   │       │   └── top_level.txt
│   │   │       ├── httpx
│   │   │       │   ├── __init__.py
│   │   │       │   ├── __version__.py
│   │   │       │   ├── _api.py
│   │   │       │   ├── _auth.py
│   │   │       │   ├── _client.py
│   │   │       │   ├── _config.py
│   │   │       │   ├── _content.py
│   │   │       │   ├── _decoders.py
│   │   │       │   ├── _exceptions.py
│   │   │       │   ├── _main.py
│   │   │       │   ├── _models.py
│   │   │       │   ├── _multipart.py
│   │   │       │   ├── _status_codes.py
│   │   │       │   ├── _transports
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── asgi.py
│   │   │       │   │   ├── base.py
│   │   │       │   │   ├── default.py
│   │   │       │   │   ├── mock.py
│   │   │       │   │   └── wsgi.py
│   │   │       │   ├── _types.py
│   │   │       │   ├── _urlparse.py
│   │   │       │   ├── _urls.py
│   │   │       │   ├── _utils.py
│   │   │       │   └── py.typed
│   │   │       ├── httpx-0.28.1.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── REQUESTED
│   │   │       │   ├── WHEEL
│   │   │       │   ├── entry_points.txt
│   │   │       │   └── licenses
│   │   │       │       └── LICENSE.md
│   │   │       ├── idna
│   │   │       │   ├── __init__.py
│   │   │       │   ├── codec.py
│   │   │       │   ├── compat.py
│   │   │       │   ├── core.py
│   │   │       │   ├── idnadata.py
│   │   │       │   ├── intranges.py
│   │   │       │   ├── package_data.py
│   │   │       │   ├── py.typed
│   │   │       │   └── uts46data.py
│   │   │       ├── idna-3.15.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   └── licenses
│   │   │       │       └── LICENSE.md
│   │   │       ├── iniconfig
│   │   │       │   ├── __init__.py
│   │   │       │   ├── _parse.py
│   │   │       │   ├── _version.py
│   │   │       │   ├── exceptions.py
│   │   │       │   └── py.typed
│   │   │       ├── iniconfig-2.3.0.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   ├── licenses
│   │   │       │   │   └── LICENSE
│   │   │       │   └── top_level.txt
│   │   │       ├── jinja2
│   │   │       │   ├── __init__.py
│   │   │       │   ├── _identifier.py
│   │   │       │   ├── async_utils.py
│   │   │       │   ├── bccache.py
│   │   │       │   ├── compiler.py
│   │   │       │   ├── constants.py
│   │   │       │   ├── debug.py
│   │   │       │   ├── defaults.py
│   │   │       │   ├── environment.py
│   │   │       │   ├── exceptions.py
│   │   │       │   ├── ext.py
│   │   │       │   ├── filters.py
│   │   │       │   ├── idtracking.py
│   │   │       │   ├── lexer.py
│   │   │       │   ├── loaders.py
│   │   │       │   ├── meta.py
│   │   │       │   ├── nativetypes.py
│   │   │       │   ├── nodes.py
│   │   │       │   ├── optimizer.py
│   │   │       │   ├── parser.py
│   │   │       │   ├── py.typed
│   │   │       │   ├── runtime.py
│   │   │       │   ├── sandbox.py
│   │   │       │   ├── tests.py
│   │   │       │   ├── utils.py
│   │   │       │   └── visitor.py
│   │   │       ├── jinja2-3.1.4.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── LICENSE.txt
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── REQUESTED
│   │   │       │   ├── WHEEL
│   │   │       │   └── entry_points.txt
│   │   │       ├── joblib
│   │   │       │   ├── __init__.py
│   │   │       │   ├── _cloudpickle_wrapper.py
│   │   │       │   ├── _dask.py
│   │   │       │   ├── _memmapping_reducer.py
│   │   │       │   ├── _multiprocessing_helpers.py
│   │   │       │   ├── _parallel_backends.py
│   │   │       │   ├── _store_backends.py
│   │   │       │   ├── _utils.py
│   │   │       │   ├── backports.py
│   │   │       │   ├── compressor.py
│   │   │       │   ├── disk.py
│   │   │       │   ├── executor.py
│   │   │       │   ├── externals
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── cloudpickle
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── cloudpickle.py
│   │   │       │   │   │   ├── cloudpickle_fast.py
│   │   │       │   │   │   └── compat.py
│   │   │       │   │   └── loky
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── _base.py
│   │   │       │   │       ├── backend
│   │   │       │   │       │   ├── __init__.py
│   │   │       │   │       │   ├── _posix_reduction.py
│   │   │       │   │       │   ├── _win_reduction.py
│   │   │       │   │       │   ├── context.py
│   │   │       │   │       │   ├── fork_exec.py
│   │   │       │   │       │   ├── popen_loky_posix.py
│   │   │       │   │       │   ├── popen_loky_win32.py
│   │   │       │   │       │   ├── process.py
│   │   │       │   │       │   ├── queues.py
│   │   │       │   │       │   ├── reduction.py
│   │   │       │   │       │   ├── resource_tracker.py
│   │   │       │   │       │   ├── spawn.py
│   │   │       │   │       │   ├── synchronize.py
│   │   │       │   │       │   └── utils.py
│   │   │       │   │       ├── cloudpickle_wrapper.py
│   │   │       │   │       ├── initializers.py
│   │   │       │   │       ├── process_executor.py
│   │   │       │   │       └── reusable_executor.py
│   │   │       │   ├── func_inspect.py
│   │   │       │   ├── hashing.py
│   │   │       │   ├── logger.py
│   │   │       │   ├── memory.py
│   │   │       │   ├── numpy_pickle.py
│   │   │       │   ├── numpy_pickle_compat.py
│   │   │       │   ├── numpy_pickle_utils.py
│   │   │       │   ├── parallel.py
│   │   │       │   ├── pool.py
│   │   │       │   ├── test
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── common.py
│   │   │       │   │   ├── data
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── create_numpy_pickle.py
│   │   │       │   │   │   ├── joblib_0.10.0_compressed_pickle_py27_np16.gz
│   │   │       │   │   │   ├── joblib_0.10.0_compressed_pickle_py27_np17.gz
│   │   │       │   │   │   ├── joblib_0.10.0_compressed_pickle_py33_np18.gz
│   │   │       │   │   │   ├── joblib_0.10.0_compressed_pickle_py34_np19.gz
│   │   │       │   │   │   ├── joblib_0.10.0_compressed_pickle_py35_np19.gz
│   │   │       │   │   │   ├── joblib_0.10.0_pickle_py27_np17.pkl
│   │   │       │   │   │   ├── joblib_0.10.0_pickle_py27_np17.pkl.bz2
│   │   │       │   │   │   ├── joblib_0.10.0_pickle_py27_np17.pkl.gzip
│   │   │       │   │   │   ├── joblib_0.10.0_pickle_py27_np17.pkl.lzma
│   │   │       │   │   │   ├── joblib_0.10.0_pickle_py27_np17.pkl.xz
│   │   │       │   │   │   ├── joblib_0.10.0_pickle_py33_np18.pkl
│   │   │       │   │   │   ├── joblib_0.10.0_pickle_py33_np18.pkl.bz2
│   │   │       │   │   │   ├── joblib_0.10.0_pickle_py33_np18.pkl.gzip
│   │   │       │   │   │   ├── joblib_0.10.0_pickle_py33_np18.pkl.lzma
│   │   │       │   │   │   ├── joblib_0.10.0_pickle_py33_np18.pkl.xz
│   │   │       │   │   │   ├── joblib_0.10.0_pickle_py34_np19.pkl
│   │   │       │   │   │   ├── joblib_0.10.0_pickle_py34_np19.pkl.bz2
│   │   │       │   │   │   ├── joblib_0.10.0_pickle_py34_np19.pkl.gzip
│   │   │       │   │   │   ├── joblib_0.10.0_pickle_py34_np19.pkl.lzma
│   │   │       │   │   │   ├── joblib_0.10.0_pickle_py34_np19.pkl.xz
│   │   │       │   │   │   ├── joblib_0.10.0_pickle_py35_np19.pkl
│   │   │       │   │   │   ├── joblib_0.10.0_pickle_py35_np19.pkl.bz2
│   │   │       │   │   │   ├── joblib_0.10.0_pickle_py35_np19.pkl.gzip
│   │   │       │   │   │   ├── joblib_0.10.0_pickle_py35_np19.pkl.lzma
│   │   │       │   │   │   ├── joblib_0.10.0_pickle_py35_np19.pkl.xz
│   │   │       │   │   │   ├── joblib_0.11.0_compressed_pickle_py36_np111.gz
│   │   │       │   │   │   ├── joblib_0.11.0_pickle_py36_np111.pkl
│   │   │       │   │   │   ├── joblib_0.11.0_pickle_py36_np111.pkl.bz2
│   │   │       │   │   │   ├── joblib_0.11.0_pickle_py36_np111.pkl.gzip
│   │   │       │   │   │   ├── joblib_0.11.0_pickle_py36_np111.pkl.lzma
│   │   │       │   │   │   ├── joblib_0.11.0_pickle_py36_np111.pkl.xz
│   │   │       │   │   │   ├── joblib_0.8.4_compressed_pickle_py27_np17.gz
│   │   │       │   │   │   ├── joblib_0.9.2_compressed_pickle_py27_np16.gz
│   │   │       │   │   │   ├── joblib_0.9.2_compressed_pickle_py27_np17.gz
│   │   │       │   │   │   ├── joblib_0.9.2_compressed_pickle_py34_np19.gz
│   │   │       │   │   │   ├── joblib_0.9.2_compressed_pickle_py35_np19.gz
│   │   │       │   │   │   ├── joblib_0.9.2_pickle_py27_np16.pkl
│   │   │       │   │   │   ├── joblib_0.9.2_pickle_py27_np16.pkl_01.npy
│   │   │       │   │   │   ├── joblib_0.9.2_pickle_py27_np16.pkl_02.npy
│   │   │       │   │   │   ├── joblib_0.9.2_pickle_py27_np16.pkl_03.npy
│   │   │       │   │   │   ├── joblib_0.9.2_pickle_py27_np16.pkl_04.npy
│   │   │       │   │   │   ├── joblib_0.9.2_pickle_py27_np17.pkl
│   │   │       │   │   │   ├── joblib_0.9.2_pickle_py27_np17.pkl_01.npy
│   │   │       │   │   │   ├── joblib_0.9.2_pickle_py27_np17.pkl_02.npy
│   │   │       │   │   │   ├── joblib_0.9.2_pickle_py27_np17.pkl_03.npy
│   │   │       │   │   │   ├── joblib_0.9.2_pickle_py27_np17.pkl_04.npy
│   │   │       │   │   │   ├── joblib_0.9.2_pickle_py33_np18.pkl
│   │   │       │   │   │   ├── joblib_0.9.2_pickle_py33_np18.pkl_01.npy
│   │   │       │   │   │   ├── joblib_0.9.2_pickle_py33_np18.pkl_02.npy
│   │   │       │   │   │   ├── joblib_0.9.2_pickle_py33_np18.pkl_03.npy
│   │   │       │   │   │   ├── joblib_0.9.2_pickle_py33_np18.pkl_04.npy
│   │   │       │   │   │   ├── joblib_0.9.2_pickle_py34_np19.pkl
│   │   │       │   │   │   ├── joblib_0.9.2_pickle_py34_np19.pkl_01.npy
│   │   │       │   │   │   ├── joblib_0.9.2_pickle_py34_np19.pkl_02.npy
│   │   │       │   │   │   ├── joblib_0.9.2_pickle_py34_np19.pkl_03.npy
│   │   │       │   │   │   ├── joblib_0.9.2_pickle_py34_np19.pkl_04.npy
│   │   │       │   │   │   ├── joblib_0.9.2_pickle_py35_np19.pkl
│   │   │       │   │   │   ├── joblib_0.9.2_pickle_py35_np19.pkl_01.npy
│   │   │       │   │   │   ├── joblib_0.9.2_pickle_py35_np19.pkl_02.npy
│   │   │       │   │   │   ├── joblib_0.9.2_pickle_py35_np19.pkl_03.npy
│   │   │       │   │   │   ├── joblib_0.9.2_pickle_py35_np19.pkl_04.npy
│   │   │       │   │   │   ├── joblib_0.9.4.dev0_compressed_cache_size_pickle_py35_np19.gz
│   │   │       │   │   │   ├── joblib_0.9.4.dev0_compressed_cache_size_pickle_py35_np19.gz_01.npy.z
│   │   │       │   │   │   ├── joblib_0.9.4.dev0_compressed_cache_size_pickle_py35_np19.gz_02.npy.z
│   │   │       │   │   │   └── joblib_0.9.4.dev0_compressed_cache_size_pickle_py35_np19.gz_03.npy.z
│   │   │       │   │   ├── test_backports.py
│   │   │       │   │   ├── test_cloudpickle_wrapper.py
│   │   │       │   │   ├── test_config.py
│   │   │       │   │   ├── test_dask.py
│   │   │       │   │   ├── test_disk.py
│   │   │       │   │   ├── test_func_inspect.py
│   │   │       │   │   ├── test_func_inspect_special_encoding.py
│   │   │       │   │   ├── test_hashing.py
│   │   │       │   │   ├── test_init.py
│   │   │       │   │   ├── test_logger.py
│   │   │       │   │   ├── test_memmapping.py
│   │   │       │   │   ├── test_memory.py
│   │   │       │   │   ├── test_missing_multiprocessing.py
│   │   │       │   │   ├── test_module.py
│   │   │       │   │   ├── test_numpy_pickle.py
│   │   │       │   │   ├── test_numpy_pickle_compat.py
│   │   │       │   │   ├── test_numpy_pickle_utils.py
│   │   │       │   │   ├── test_parallel.py
│   │   │       │   │   ├── test_store_backends.py
│   │   │       │   │   ├── test_testing.py
│   │   │       │   │   ├── test_utils.py
│   │   │       │   │   └── testutils.py
│   │   │       │   └── testing.py
│   │   │       ├── joblib-1.3.2.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── LICENSE.txt
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── REQUESTED
│   │   │       │   ├── WHEEL
│   │   │       │   └── top_level.txt
│   │   │       ├── jose
│   │   │       │   ├── __init__.py
│   │   │       │   ├── backends
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _asn1.py
│   │   │       │   │   ├── base.py
│   │   │       │   │   ├── cryptography_backend.py
│   │   │       │   │   ├── ecdsa_backend.py
│   │   │       │   │   ├── native.py
│   │   │       │   │   └── rsa_backend.py
│   │   │       │   ├── constants.py
│   │   │       │   ├── exceptions.py
│   │   │       │   ├── jwe.py
│   │   │       │   ├── jwk.py
│   │   │       │   ├── jws.py
│   │   │       │   ├── jwt.py
│   │   │       │   └── utils.py
│   │   │       ├── limits
│   │   │       │   ├── __init__.py
│   │   │       │   ├── _storage_scheme.py
│   │   │       │   ├── _version.py
│   │   │       │   ├── _version.pyi
│   │   │       │   ├── aio
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── storage
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── base.py
│   │   │       │   │   │   ├── memcached
│   │   │       │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   ├── bridge.py
│   │   │       │   │   │   │   ├── emcache.py
│   │   │       │   │   │   │   └── memcachio.py
│   │   │       │   │   │   ├── memory.py
│   │   │       │   │   │   ├── mongodb.py
│   │   │       │   │   │   └── redis
│   │   │       │   │   │       ├── __init__.py
│   │   │       │   │   │       ├── bridge.py
│   │   │       │   │   │       ├── coredis.py
│   │   │       │   │   │       ├── redispy.py
│   │   │       │   │   │       └── valkey.py
│   │   │       │   │   └── strategies.py
│   │   │       │   ├── errors.py
│   │   │       │   ├── limits.py
│   │   │       │   ├── py.typed
│   │   │       │   ├── resources
│   │   │       │   │   └── redis
│   │   │       │   │       └── lua_scripts
│   │   │       │   │           ├── acquire_moving_window.lua
│   │   │       │   │           ├── acquire_sliding_window.lua
│   │   │       │   │           ├── clear_keys.lua
│   │   │       │   │           ├── incr_expire.lua
│   │   │       │   │           ├── moving_window.lua
│   │   │       │   │           └── sliding_window.lua
│   │   │       │   ├── storage
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── base.py
│   │   │       │   │   ├── memcached.py
│   │   │       │   │   ├── memory.py
│   │   │       │   │   ├── mongodb.py
│   │   │       │   │   ├── redis.py
│   │   │       │   │   ├── redis_cluster.py
│   │   │       │   │   └── redis_sentinel.py
│   │   │       │   ├── strategies.py
│   │   │       │   ├── typing.py
│   │   │       │   └── util.py
│   │   │       ├── limits-5.8.0.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   └── licenses
│   │   │       │       └── LICENSE.txt
│   │   │       ├── markupsafe
│   │   │       │   ├── __init__.py
│   │   │       │   ├── _native.py
│   │   │       │   ├── _speedups.c
│   │   │       │   ├── _speedups.cp311-win_amd64.pyd
│   │   │       │   ├── _speedups.pyi
│   │   │       │   └── py.typed
│   │   │       ├── markupsafe-3.0.3.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   ├── licenses
│   │   │       │   │   └── LICENSE.txt
│   │   │       │   └── top_level.txt
│   │   │       ├── multidict
│   │   │       │   ├── __init__.py
│   │   │       │   ├── _abc.py
│   │   │       │   ├── _compat.py
│   │   │       │   ├── _multidict.cp311-win_amd64.pyd
│   │   │       │   ├── _multidict_py.py
│   │   │       │   └── py.typed
│   │   │       ├── multidict-6.7.1.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   ├── licenses
│   │   │       │   │   └── LICENSE
│   │   │       │   └── top_level.txt
│   │   │       ├── multipart
│   │   │       │   ├── __init__.py
│   │   │       │   ├── decoders.py
│   │   │       │   ├── exceptions.py
│   │   │       │   └── multipart.py
│   │   │       ├── numpy
│   │   │       │   ├── .libs
│   │   │       │   │   └── libopenblas64__v0.3.21-gcc_10_3_0.dll
│   │   │       │   ├── LICENSE.txt
│   │   │       │   ├── __config__.py
│   │   │       │   ├── __init__.cython-30.pxd
│   │   │       │   ├── __init__.pxd
│   │   │       │   ├── __init__.py
│   │   │       │   ├── __init__.pyi
│   │   │       │   ├── _distributor_init.py
│   │   │       │   ├── _globals.py
│   │   │       │   ├── _pyinstaller
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── hook-numpy.py
│   │   │       │   │   ├── pyinstaller-smoke.py
│   │   │       │   │   └── test_pyinstaller.py
│   │   │       │   ├── _pytesttester.py
│   │   │       │   ├── _pytesttester.pyi
│   │   │       │   ├── _typing
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _add_docstring.py
│   │   │       │   │   ├── _array_like.py
│   │   │       │   │   ├── _callable.pyi
│   │   │       │   │   ├── _char_codes.py
│   │   │       │   │   ├── _dtype_like.py
│   │   │       │   │   ├── _extended_precision.py
│   │   │       │   │   ├── _generic_alias.py
│   │   │       │   │   ├── _nbit.py
│   │   │       │   │   ├── _nested_sequence.py
│   │   │       │   │   ├── _scalars.py
│   │   │       │   │   ├── _shape.py
│   │   │       │   │   ├── _ufunc.pyi
│   │   │       │   │   └── setup.py
│   │   │       │   ├── _version.py
│   │   │       │   ├── array_api
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _array_object.py
│   │   │       │   │   ├── _constants.py
│   │   │       │   │   ├── _creation_functions.py
│   │   │       │   │   ├── _data_type_functions.py
│   │   │       │   │   ├── _dtypes.py
│   │   │       │   │   ├── _elementwise_functions.py
│   │   │       │   │   ├── _manipulation_functions.py
│   │   │       │   │   ├── _searching_functions.py
│   │   │       │   │   ├── _set_functions.py
│   │   │       │   │   ├── _sorting_functions.py
│   │   │       │   │   ├── _statistical_functions.py
│   │   │       │   │   ├── _typing.py
│   │   │       │   │   ├── _utility_functions.py
│   │   │       │   │   ├── linalg.py
│   │   │       │   │   ├── setup.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── test_array_object.py
│   │   │       │   │       ├── test_creation_functions.py
│   │   │       │   │       ├── test_data_type_functions.py
│   │   │       │   │       ├── test_elementwise_functions.py
│   │   │       │   │       ├── test_set_functions.py
│   │   │       │   │       ├── test_sorting_functions.py
│   │   │       │   │       └── test_validation.py
│   │   │       │   ├── compat
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _inspect.py
│   │   │       │   │   ├── _pep440.py
│   │   │       │   │   ├── py3k.py
│   │   │       │   │   ├── setup.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       └── test_compat.py
│   │   │       │   ├── conftest.py
│   │   │       │   ├── core
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── __init__.pyi
│   │   │       │   │   ├── _add_newdocs.py
│   │   │       │   │   ├── _add_newdocs_scalars.py
│   │   │       │   │   ├── _asarray.py
│   │   │       │   │   ├── _asarray.pyi
│   │   │       │   │   ├── _dtype.py
│   │   │       │   │   ├── _dtype_ctypes.py
│   │   │       │   │   ├── _exceptions.py
│   │   │       │   │   ├── _internal.py
│   │   │       │   │   ├── _internal.pyi
│   │   │       │   │   ├── _machar.py
│   │   │       │   │   ├── _methods.py
│   │   │       │   │   ├── _multiarray_tests.cp311-win_amd64.pyd
│   │   │       │   │   ├── _multiarray_umath.cp311-win_amd64.pyd
│   │   │       │   │   ├── _operand_flag_tests.cp311-win_amd64.pyd
│   │   │       │   │   ├── _rational_tests.cp311-win_amd64.pyd
│   │   │       │   │   ├── _simd.cp311-win_amd64.pyd
│   │   │       │   │   ├── _string_helpers.py
│   │   │       │   │   ├── _struct_ufunc_tests.cp311-win_amd64.pyd
│   │   │       │   │   ├── _type_aliases.py
│   │   │       │   │   ├── _type_aliases.pyi
│   │   │       │   │   ├── _ufunc_config.py
│   │   │       │   │   ├── _ufunc_config.pyi
│   │   │       │   │   ├── _umath_tests.cp311-win_amd64.pyd
│   │   │       │   │   ├── arrayprint.py
│   │   │       │   │   ├── arrayprint.pyi
│   │   │       │   │   ├── cversions.py
│   │   │       │   │   ├── defchararray.py
│   │   │       │   │   ├── defchararray.pyi
│   │   │       │   │   ├── einsumfunc.py
│   │   │       │   │   ├── einsumfunc.pyi
│   │   │       │   │   ├── fromnumeric.py
│   │   │       │   │   ├── fromnumeric.pyi
│   │   │       │   │   ├── function_base.py
│   │   │       │   │   ├── function_base.pyi
│   │   │       │   │   ├── generate_numpy_api.py
│   │   │       │   │   ├── getlimits.py
│   │   │       │   │   ├── getlimits.pyi
│   │   │       │   │   ├── include
│   │   │       │   │   │   └── numpy
│   │   │       │   │   │       ├── .doxyfile
│   │   │       │   │   │       ├── __multiarray_api.h
│   │   │       │   │   │       ├── __ufunc_api.h
│   │   │       │   │   │       ├── _neighborhood_iterator_imp.h
│   │   │       │   │   │       ├── _numpyconfig.h
│   │   │       │   │   │       ├── arrayobject.h
│   │   │       │   │   │       ├── arrayscalars.h
│   │   │       │   │   │       ├── experimental_dtype_api.h
│   │   │       │   │   │       ├── halffloat.h
│   │   │       │   │   │       ├── libdivide
│   │   │       │   │   │       │   ├── LICENSE.txt
│   │   │       │   │   │       │   └── libdivide.h
│   │   │       │   │   │       ├── multiarray_api.txt
│   │   │       │   │   │       ├── ndarrayobject.h
│   │   │       │   │   │       ├── ndarraytypes.h
│   │   │       │   │   │       ├── noprefix.h
│   │   │       │   │   │       ├── npy_1_7_deprecated_api.h
│   │   │       │   │   │       ├── npy_3kcompat.h
│   │   │       │   │   │       ├── npy_common.h
│   │   │       │   │   │       ├── npy_cpu.h
│   │   │       │   │   │       ├── npy_endian.h
│   │   │       │   │   │       ├── npy_interrupt.h
│   │   │       │   │   │       ├── npy_math.h
│   │   │       │   │   │       ├── npy_no_deprecated_api.h
│   │   │       │   │   │       ├── npy_os.h
│   │   │       │   │   │       ├── numpyconfig.h
│   │   │       │   │   │       ├── old_defines.h
│   │   │       │   │   │       ├── oldnumeric.h
│   │   │       │   │   │       ├── random
│   │   │       │   │   │       │   ├── bitgen.h
│   │   │       │   │   │       │   └── distributions.h
│   │   │       │   │   │       ├── ufunc_api.txt
│   │   │       │   │   │       ├── ufuncobject.h
│   │   │       │   │   │       └── utils.h
│   │   │       │   │   ├── lib
│   │   │       │   │   │   ├── npy-pkg-config
│   │   │       │   │   │   │   ├── mlib.ini
│   │   │       │   │   │   │   └── npymath.ini
│   │   │       │   │   │   └── npymath.lib
│   │   │       │   │   ├── memmap.py
│   │   │       │   │   ├── memmap.pyi
│   │   │       │   │   ├── multiarray.py
│   │   │       │   │   ├── multiarray.pyi
│   │   │       │   │   ├── numeric.py
│   │   │       │   │   ├── numeric.pyi
│   │   │       │   │   ├── numerictypes.py
│   │   │       │   │   ├── numerictypes.pyi
│   │   │       │   │   ├── overrides.py
│   │   │       │   │   ├── records.py
│   │   │       │   │   ├── records.pyi
│   │   │       │   │   ├── setup.py
│   │   │       │   │   ├── setup_common.py
│   │   │       │   │   ├── shape_base.py
│   │   │       │   │   ├── shape_base.pyi
│   │   │       │   │   ├── tests
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _locales.py
│   │   │       │   │   │   ├── data
│   │   │       │   │   │   │   ├── astype_copy.pkl
│   │   │       │   │   │   │   ├── generate_umath_validation_data.cpp
│   │   │       │   │   │   │   ├── recarray_from_file.fits
│   │   │       │   │   │   │   ├── umath-validation-set-README.txt
│   │   │       │   │   │   │   ├── umath-validation-set-arccos.csv
│   │   │       │   │   │   │   ├── umath-validation-set-arccosh.csv
│   │   │       │   │   │   │   ├── umath-validation-set-arcsin.csv
│   │   │       │   │   │   │   ├── umath-validation-set-arcsinh.csv
│   │   │       │   │   │   │   ├── umath-validation-set-arctan.csv
│   │   │       │   │   │   │   ├── umath-validation-set-arctanh.csv
│   │   │       │   │   │   │   ├── umath-validation-set-cbrt.csv
│   │   │       │   │   │   │   ├── umath-validation-set-cos.csv
│   │   │       │   │   │   │   ├── umath-validation-set-cosh.csv
│   │   │       │   │   │   │   ├── umath-validation-set-exp.csv
│   │   │       │   │   │   │   ├── umath-validation-set-exp2.csv
│   │   │       │   │   │   │   ├── umath-validation-set-expm1.csv
│   │   │       │   │   │   │   ├── umath-validation-set-log.csv
│   │   │       │   │   │   │   ├── umath-validation-set-log10.csv
│   │   │       │   │   │   │   ├── umath-validation-set-log1p.csv
│   │   │       │   │   │   │   ├── umath-validation-set-log2.csv
│   │   │       │   │   │   │   ├── umath-validation-set-sin.csv
│   │   │       │   │   │   │   ├── umath-validation-set-sinh.csv
│   │   │       │   │   │   │   ├── umath-validation-set-tan.csv
│   │   │       │   │   │   │   └── umath-validation-set-tanh.csv
│   │   │       │   │   │   ├── examples
│   │   │       │   │   │   │   ├── cython
│   │   │       │   │   │   │   │   ├── checks.pyx
│   │   │       │   │   │   │   │   └── setup.py
│   │   │       │   │   │   │   └── limited_api
│   │   │       │   │   │   │       ├── limited_api.c
│   │   │       │   │   │   │       └── setup.py
│   │   │       │   │   │   ├── test__exceptions.py
│   │   │       │   │   │   ├── test_abc.py
│   │   │       │   │   │   ├── test_api.py
│   │   │       │   │   │   ├── test_argparse.py
│   │   │       │   │   │   ├── test_array_coercion.py
│   │   │       │   │   │   ├── test_array_interface.py
│   │   │       │   │   │   ├── test_arraymethod.py
│   │   │       │   │   │   ├── test_arrayprint.py
│   │   │       │   │   │   ├── test_casting_floatingpoint_errors.py
│   │   │       │   │   │   ├── test_casting_unittests.py
│   │   │       │   │   │   ├── test_conversion_utils.py
│   │   │       │   │   │   ├── test_cpu_dispatcher.py
│   │   │       │   │   │   ├── test_cpu_features.py
│   │   │       │   │   │   ├── test_custom_dtypes.py
│   │   │       │   │   │   ├── test_cython.py
│   │   │       │   │   │   ├── test_datetime.py
│   │   │       │   │   │   ├── test_defchararray.py
│   │   │       │   │   │   ├── test_deprecations.py
│   │   │       │   │   │   ├── test_dlpack.py
│   │   │       │   │   │   ├── test_dtype.py
│   │   │       │   │   │   ├── test_einsum.py
│   │   │       │   │   │   ├── test_errstate.py
│   │   │       │   │   │   ├── test_extint128.py
│   │   │       │   │   │   ├── test_function_base.py
│   │   │       │   │   │   ├── test_getlimits.py
│   │   │       │   │   │   ├── test_half.py
│   │   │       │   │   │   ├── test_hashtable.py
│   │   │       │   │   │   ├── test_indexerrors.py
│   │   │       │   │   │   ├── test_indexing.py
│   │   │       │   │   │   ├── test_item_selection.py
│   │   │       │   │   │   ├── test_limited_api.py
│   │   │       │   │   │   ├── test_longdouble.py
│   │   │       │   │   │   ├── test_machar.py
│   │   │       │   │   │   ├── test_mem_overlap.py
│   │   │       │   │   │   ├── test_mem_policy.py
│   │   │       │   │   │   ├── test_memmap.py
│   │   │       │   │   │   ├── test_multiarray.py
│   │   │       │   │   │   ├── test_nditer.py
│   │   │       │   │   │   ├── test_nep50_promotions.py
│   │   │       │   │   │   ├── test_numeric.py
│   │   │       │   │   │   ├── test_numerictypes.py
│   │   │       │   │   │   ├── test_overrides.py
│   │   │       │   │   │   ├── test_print.py
│   │   │       │   │   │   ├── test_protocols.py
│   │   │       │   │   │   ├── test_records.py
│   │   │       │   │   │   ├── test_regression.py
│   │   │       │   │   │   ├── test_scalar_ctors.py
│   │   │       │   │   │   ├── test_scalar_methods.py
│   │   │       │   │   │   ├── test_scalarbuffer.py
│   │   │       │   │   │   ├── test_scalarinherit.py
│   │   │       │   │   │   ├── test_scalarmath.py
│   │   │       │   │   │   ├── test_scalarprint.py
│   │   │       │   │   │   ├── test_shape_base.py
│   │   │       │   │   │   ├── test_simd.py
│   │   │       │   │   │   ├── test_simd_module.py
│   │   │       │   │   │   ├── test_strings.py
│   │   │       │   │   │   ├── test_ufunc.py
│   │   │       │   │   │   ├── test_umath.py
│   │   │       │   │   │   ├── test_umath_accuracy.py
│   │   │       │   │   │   ├── test_umath_complex.py
│   │   │       │   │   │   └── test_unicode.py
│   │   │       │   │   ├── umath.py
│   │   │       │   │   └── umath_tests.py
│   │   │       │   ├── ctypeslib.py
│   │   │       │   ├── ctypeslib.pyi
│   │   │       │   ├── distutils
│   │   │       │   │   ├── __config__.py
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── __init__.pyi
│   │   │       │   │   ├── _shell_utils.py
│   │   │       │   │   ├── armccompiler.py
│   │   │       │   │   ├── ccompiler.py
│   │   │       │   │   ├── ccompiler_opt.py
│   │   │       │   │   ├── checks
│   │   │       │   │   │   ├── cpu_asimd.c
│   │   │       │   │   │   ├── cpu_asimddp.c
│   │   │       │   │   │   ├── cpu_asimdfhm.c
│   │   │       │   │   │   ├── cpu_asimdhp.c
│   │   │       │   │   │   ├── cpu_avx.c
│   │   │       │   │   │   ├── cpu_avx2.c
│   │   │       │   │   │   ├── cpu_avx512_clx.c
│   │   │       │   │   │   ├── cpu_avx512_cnl.c
│   │   │       │   │   │   ├── cpu_avx512_icl.c
│   │   │       │   │   │   ├── cpu_avx512_knl.c
│   │   │       │   │   │   ├── cpu_avx512_knm.c
│   │   │       │   │   │   ├── cpu_avx512_skx.c
│   │   │       │   │   │   ├── cpu_avx512cd.c
│   │   │       │   │   │   ├── cpu_avx512f.c
│   │   │       │   │   │   ├── cpu_f16c.c
│   │   │       │   │   │   ├── cpu_fma3.c
│   │   │       │   │   │   ├── cpu_fma4.c
│   │   │       │   │   │   ├── cpu_neon.c
│   │   │       │   │   │   ├── cpu_neon_fp16.c
│   │   │       │   │   │   ├── cpu_neon_vfpv4.c
│   │   │       │   │   │   ├── cpu_popcnt.c
│   │   │       │   │   │   ├── cpu_sse.c
│   │   │       │   │   │   ├── cpu_sse2.c
│   │   │       │   │   │   ├── cpu_sse3.c
│   │   │       │   │   │   ├── cpu_sse41.c
│   │   │       │   │   │   ├── cpu_sse42.c
│   │   │       │   │   │   ├── cpu_ssse3.c
│   │   │       │   │   │   ├── cpu_vsx.c
│   │   │       │   │   │   ├── cpu_vsx2.c
│   │   │       │   │   │   ├── cpu_vsx3.c
│   │   │       │   │   │   ├── cpu_vsx4.c
│   │   │       │   │   │   ├── cpu_vx.c
│   │   │       │   │   │   ├── cpu_vxe.c
│   │   │       │   │   │   ├── cpu_vxe2.c
│   │   │       │   │   │   ├── cpu_xop.c
│   │   │       │   │   │   ├── extra_avx512bw_mask.c
│   │   │       │   │   │   ├── extra_avx512dq_mask.c
│   │   │       │   │   │   ├── extra_avx512f_reduce.c
│   │   │       │   │   │   ├── extra_vsx4_mma.c
│   │   │       │   │   │   ├── extra_vsx_asm.c
│   │   │       │   │   │   └── test_flags.c
│   │   │       │   │   ├── command
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── autodist.py
│   │   │       │   │   │   ├── bdist_rpm.py
│   │   │       │   │   │   ├── build.py
│   │   │       │   │   │   ├── build_clib.py
│   │   │       │   │   │   ├── build_ext.py
│   │   │       │   │   │   ├── build_py.py
│   │   │       │   │   │   ├── build_scripts.py
│   │   │       │   │   │   ├── build_src.py
│   │   │       │   │   │   ├── config.py
│   │   │       │   │   │   ├── config_compiler.py
│   │   │       │   │   │   ├── develop.py
│   │   │       │   │   │   ├── egg_info.py
│   │   │       │   │   │   ├── install.py
│   │   │       │   │   │   ├── install_clib.py
│   │   │       │   │   │   ├── install_data.py
│   │   │       │   │   │   ├── install_headers.py
│   │   │       │   │   │   └── sdist.py
│   │   │       │   │   ├── conv_template.py
│   │   │       │   │   ├── core.py
│   │   │       │   │   ├── cpuinfo.py
│   │   │       │   │   ├── exec_command.py
│   │   │       │   │   ├── extension.py
│   │   │       │   │   ├── fcompiler
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── absoft.py
│   │   │       │   │   │   ├── arm.py
│   │   │       │   │   │   ├── compaq.py
│   │   │       │   │   │   ├── environment.py
│   │   │       │   │   │   ├── fujitsu.py
│   │   │       │   │   │   ├── g95.py
│   │   │       │   │   │   ├── gnu.py
│   │   │       │   │   │   ├── hpux.py
│   │   │       │   │   │   ├── ibm.py
│   │   │       │   │   │   ├── intel.py
│   │   │       │   │   │   ├── lahey.py
│   │   │       │   │   │   ├── mips.py
│   │   │       │   │   │   ├── nag.py
│   │   │       │   │   │   ├── none.py
│   │   │       │   │   │   ├── nv.py
│   │   │       │   │   │   ├── pathf95.py
│   │   │       │   │   │   ├── pg.py
│   │   │       │   │   │   ├── sun.py
│   │   │       │   │   │   └── vast.py
│   │   │       │   │   ├── from_template.py
│   │   │       │   │   ├── intelccompiler.py
│   │   │       │   │   ├── lib2def.py
│   │   │       │   │   ├── line_endings.py
│   │   │       │   │   ├── log.py
│   │   │       │   │   ├── mingw
│   │   │       │   │   │   └── gfortran_vs2003_hack.c
│   │   │       │   │   ├── mingw32ccompiler.py
│   │   │       │   │   ├── misc_util.py
│   │   │       │   │   ├── msvc9compiler.py
│   │   │       │   │   ├── msvccompiler.py
│   │   │       │   │   ├── npy_pkg_config.py
│   │   │       │   │   ├── numpy_distribution.py
│   │   │       │   │   ├── pathccompiler.py
│   │   │       │   │   ├── setup.py
│   │   │       │   │   ├── system_info.py
│   │   │       │   │   ├── tests
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── test_build_ext.py
│   │   │       │   │   │   ├── test_ccompiler_opt.py
│   │   │       │   │   │   ├── test_ccompiler_opt_conf.py
│   │   │       │   │   │   ├── test_exec_command.py
│   │   │       │   │   │   ├── test_fcompiler.py
│   │   │       │   │   │   ├── test_fcompiler_gnu.py
│   │   │       │   │   │   ├── test_fcompiler_intel.py
│   │   │       │   │   │   ├── test_fcompiler_nagfor.py
│   │   │       │   │   │   ├── test_from_template.py
│   │   │       │   │   │   ├── test_log.py
│   │   │       │   │   │   ├── test_mingw32ccompiler.py
│   │   │       │   │   │   ├── test_misc_util.py
│   │   │       │   │   │   ├── test_npy_pkg_config.py
│   │   │       │   │   │   ├── test_shell_utils.py
│   │   │       │   │   │   └── test_system_info.py
│   │   │       │   │   └── unixccompiler.py
│   │   │       │   ├── doc
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── constants.py
│   │   │       │   │   └── ufuncs.py
│   │   │       │   ├── dual.py
│   │   │       │   ├── f2py
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── __init__.pyi
│   │   │       │   │   ├── __main__.py
│   │   │       │   │   ├── __version__.py
│   │   │       │   │   ├── auxfuncs.py
│   │   │       │   │   ├── capi_maps.py
│   │   │       │   │   ├── cb_rules.py
│   │   │       │   │   ├── cfuncs.py
│   │   │       │   │   ├── common_rules.py
│   │   │       │   │   ├── crackfortran.py
│   │   │       │   │   ├── diagnose.py
│   │   │       │   │   ├── f2py2e.py
│   │   │       │   │   ├── f90mod_rules.py
│   │   │       │   │   ├── func2subr.py
│   │   │       │   │   ├── rules.py
│   │   │       │   │   ├── setup.py
│   │   │       │   │   ├── src
│   │   │       │   │   │   ├── fortranobject.c
│   │   │       │   │   │   └── fortranobject.h
│   │   │       │   │   ├── symbolic.py
│   │   │       │   │   ├── tests
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── src
│   │   │       │   │   │   │   ├── abstract_interface
│   │   │       │   │   │   │   │   ├── foo.f90
│   │   │       │   │   │   │   │   └── gh18403_mod.f90
│   │   │       │   │   │   │   ├── array_from_pyobj
│   │   │       │   │   │   │   │   └── wrapmodule.c
│   │   │       │   │   │   │   ├── assumed_shape
│   │   │       │   │   │   │   │   ├── .f2py_f2cmap
│   │   │       │   │   │   │   │   ├── foo_free.f90
│   │   │       │   │   │   │   │   ├── foo_mod.f90
│   │   │       │   │   │   │   │   ├── foo_use.f90
│   │   │       │   │   │   │   │   └── precision.f90
│   │   │       │   │   │   │   ├── block_docstring
│   │   │       │   │   │   │   │   └── foo.f
│   │   │       │   │   │   │   ├── callback
│   │   │       │   │   │   │   │   ├── foo.f
│   │   │       │   │   │   │   │   ├── gh17797.f90
│   │   │       │   │   │   │   │   └── gh18335.f90
│   │   │       │   │   │   │   ├── cli
│   │   │       │   │   │   │   │   ├── hi77.f
│   │   │       │   │   │   │   │   └── hiworld.f90
│   │   │       │   │   │   │   ├── common
│   │   │       │   │   │   │   │   └── block.f
│   │   │       │   │   │   │   ├── crackfortran
│   │   │       │   │   │   │   │   ├── accesstype.f90
│   │   │       │   │   │   │   │   ├── foo_deps.f90
│   │   │       │   │   │   │   │   ├── gh15035.f
│   │   │       │   │   │   │   │   ├── gh17859.f
│   │   │       │   │   │   │   │   ├── gh2848.f90
│   │   │       │   │   │   │   │   ├── operators.f90
│   │   │       │   │   │   │   │   ├── privatemod.f90
│   │   │       │   │   │   │   │   ├── publicmod.f90
│   │   │       │   │   │   │   │   ├── pubprivmod.f90
│   │   │       │   │   │   │   │   └── unicode_comment.f90
│   │   │       │   │   │   │   ├── f2cmap
│   │   │       │   │   │   │   │   ├── .f2py_f2cmap
│   │   │       │   │   │   │   │   └── isoFortranEnvMap.f90
│   │   │       │   │   │   │   ├── kind
│   │   │       │   │   │   │   │   └── foo.f90
│   │   │       │   │   │   │   ├── mixed
│   │   │       │   │   │   │   │   ├── foo.f
│   │   │       │   │   │   │   │   ├── foo_fixed.f90
│   │   │       │   │   │   │   │   └── foo_free.f90
│   │   │       │   │   │   │   ├── module_data
│   │   │       │   │   │   │   │   ├── mod.mod
│   │   │       │   │   │   │   │   └── module_data_docstring.f90
│   │   │       │   │   │   │   ├── negative_bounds
│   │   │       │   │   │   │   │   └── issue_20853.f90
│   │   │       │   │   │   │   ├── parameter
│   │   │       │   │   │   │   │   ├── constant_both.f90
│   │   │       │   │   │   │   │   ├── constant_compound.f90
│   │   │       │   │   │   │   │   ├── constant_integer.f90
│   │   │       │   │   │   │   │   ├── constant_non_compound.f90
│   │   │       │   │   │   │   │   └── constant_real.f90
│   │   │       │   │   │   │   ├── quoted_character
│   │   │       │   │   │   │   │   └── foo.f
│   │   │       │   │   │   │   ├── regression
│   │   │       │   │   │   │   │   └── inout.f90
│   │   │       │   │   │   │   ├── return_character
│   │   │       │   │   │   │   │   ├── foo77.f
│   │   │       │   │   │   │   │   └── foo90.f90
│   │   │       │   │   │   │   ├── return_complex
│   │   │       │   │   │   │   │   ├── foo77.f
│   │   │       │   │   │   │   │   └── foo90.f90
│   │   │       │   │   │   │   ├── return_integer
│   │   │       │   │   │   │   │   ├── foo77.f
│   │   │       │   │   │   │   │   └── foo90.f90
│   │   │       │   │   │   │   ├── return_logical
│   │   │       │   │   │   │   │   ├── foo77.f
│   │   │       │   │   │   │   │   └── foo90.f90
│   │   │       │   │   │   │   ├── return_real
│   │   │       │   │   │   │   │   ├── foo77.f
│   │   │       │   │   │   │   │   └── foo90.f90
│   │   │       │   │   │   │   ├── size
│   │   │       │   │   │   │   │   └── foo.f90
│   │   │       │   │   │   │   ├── string
│   │   │       │   │   │   │   │   ├── char.f90
│   │   │       │   │   │   │   │   ├── fixed_string.f90
│   │   │       │   │   │   │   │   ├── scalar_string.f90
│   │   │       │   │   │   │   │   └── string.f
│   │   │       │   │   │   │   └── value_attrspec
│   │   │       │   │   │   │       └── gh21665.f90
│   │   │       │   │   │   ├── test_abstract_interface.py
│   │   │       │   │   │   ├── test_array_from_pyobj.py
│   │   │       │   │   │   ├── test_assumed_shape.py
│   │   │       │   │   │   ├── test_block_docstring.py
│   │   │       │   │   │   ├── test_callback.py
│   │   │       │   │   │   ├── test_character.py
│   │   │       │   │   │   ├── test_common.py
│   │   │       │   │   │   ├── test_compile_function.py
│   │   │       │   │   │   ├── test_crackfortran.py
│   │   │       │   │   │   ├── test_docs.py
│   │   │       │   │   │   ├── test_f2cmap.py
│   │   │       │   │   │   ├── test_f2py2e.py
│   │   │       │   │   │   ├── test_kind.py
│   │   │       │   │   │   ├── test_mixed.py
│   │   │       │   │   │   ├── test_module_doc.py
│   │   │       │   │   │   ├── test_parameter.py
│   │   │       │   │   │   ├── test_quoted_character.py
│   │   │       │   │   │   ├── test_regression.py
│   │   │       │   │   │   ├── test_return_character.py
│   │   │       │   │   │   ├── test_return_complex.py
│   │   │       │   │   │   ├── test_return_integer.py
│   │   │       │   │   │   ├── test_return_logical.py
│   │   │       │   │   │   ├── test_return_real.py
│   │   │       │   │   │   ├── test_semicolon_split.py
│   │   │       │   │   │   ├── test_size.py
│   │   │       │   │   │   ├── test_string.py
│   │   │       │   │   │   ├── test_symbolic.py
│   │   │       │   │   │   ├── test_value_attrspec.py
│   │   │       │   │   │   └── util.py
│   │   │       │   │   └── use_rules.py
│   │   │       │   ├── fft
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── __init__.pyi
│   │   │       │   │   ├── _pocketfft.py
│   │   │       │   │   ├── _pocketfft.pyi
│   │   │       │   │   ├── _pocketfft_internal.cp311-win_amd64.pyd
│   │   │       │   │   ├── helper.py
│   │   │       │   │   ├── helper.pyi
│   │   │       │   │   ├── setup.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── test_helper.py
│   │   │       │   │       └── test_pocketfft.py
│   │   │       │   ├── lib
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── __init__.pyi
│   │   │       │   │   ├── _datasource.py
│   │   │       │   │   ├── _iotools.py
│   │   │       │   │   ├── _version.py
│   │   │       │   │   ├── _version.pyi
│   │   │       │   │   ├── arraypad.py
│   │   │       │   │   ├── arraypad.pyi
│   │   │       │   │   ├── arraysetops.py
│   │   │       │   │   ├── arraysetops.pyi
│   │   │       │   │   ├── arrayterator.py
│   │   │       │   │   ├── arrayterator.pyi
│   │   │       │   │   ├── format.py
│   │   │       │   │   ├── format.pyi
│   │   │       │   │   ├── function_base.py
│   │   │       │   │   ├── function_base.pyi
│   │   │       │   │   ├── histograms.py
│   │   │       │   │   ├── histograms.pyi
│   │   │       │   │   ├── index_tricks.py
│   │   │       │   │   ├── index_tricks.pyi
│   │   │       │   │   ├── mixins.py
│   │   │       │   │   ├── mixins.pyi
│   │   │       │   │   ├── nanfunctions.py
│   │   │       │   │   ├── nanfunctions.pyi
│   │   │       │   │   ├── npyio.py
│   │   │       │   │   ├── npyio.pyi
│   │   │       │   │   ├── polynomial.py
│   │   │       │   │   ├── polynomial.pyi
│   │   │       │   │   ├── recfunctions.py
│   │   │       │   │   ├── scimath.py
│   │   │       │   │   ├── scimath.pyi
│   │   │       │   │   ├── setup.py
│   │   │       │   │   ├── shape_base.py
│   │   │       │   │   ├── shape_base.pyi
│   │   │       │   │   ├── stride_tricks.py
│   │   │       │   │   ├── stride_tricks.pyi
│   │   │       │   │   ├── tests
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── data
│   │   │       │   │   │   │   ├── py2-objarr.npy
│   │   │       │   │   │   │   ├── py2-objarr.npz
│   │   │       │   │   │   │   ├── py3-objarr.npy
│   │   │       │   │   │   │   ├── py3-objarr.npz
│   │   │       │   │   │   │   ├── python3.npy
│   │   │       │   │   │   │   └── win64python2.npy
│   │   │       │   │   │   ├── test__datasource.py
│   │   │       │   │   │   ├── test__iotools.py
│   │   │       │   │   │   ├── test__version.py
│   │   │       │   │   │   ├── test_arraypad.py
│   │   │       │   │   │   ├── test_arraysetops.py
│   │   │       │   │   │   ├── test_arrayterator.py
│   │   │       │   │   │   ├── test_financial_expired.py
│   │   │       │   │   │   ├── test_format.py
│   │   │       │   │   │   ├── test_function_base.py
│   │   │       │   │   │   ├── test_histograms.py
│   │   │       │   │   │   ├── test_index_tricks.py
│   │   │       │   │   │   ├── test_io.py
│   │   │       │   │   │   ├── test_loadtxt.py
│   │   │       │   │   │   ├── test_mixins.py
│   │   │       │   │   │   ├── test_nanfunctions.py
│   │   │       │   │   │   ├── test_packbits.py
│   │   │       │   │   │   ├── test_polynomial.py
│   │   │       │   │   │   ├── test_recfunctions.py
│   │   │       │   │   │   ├── test_regression.py
│   │   │       │   │   │   ├── test_shape_base.py
│   │   │       │   │   │   ├── test_stride_tricks.py
│   │   │       │   │   │   ├── test_twodim_base.py
│   │   │       │   │   │   ├── test_type_check.py
│   │   │       │   │   │   ├── test_ufunclike.py
│   │   │       │   │   │   └── test_utils.py
│   │   │       │   │   ├── twodim_base.py
│   │   │       │   │   ├── twodim_base.pyi
│   │   │       │   │   ├── type_check.py
│   │   │       │   │   ├── type_check.pyi
│   │   │       │   │   ├── ufunclike.py
│   │   │       │   │   ├── ufunclike.pyi
│   │   │       │   │   ├── user_array.py
│   │   │       │   │   ├── utils.py
│   │   │       │   │   └── utils.pyi
│   │   │       │   ├── linalg
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── __init__.pyi
│   │   │       │   │   ├── _umath_linalg.cp311-win_amd64.pyd
│   │   │       │   │   ├── lapack_lite.cp311-win_amd64.pyd
│   │   │       │   │   ├── linalg.py
│   │   │       │   │   ├── linalg.pyi
│   │   │       │   │   ├── setup.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── test_deprecations.py
│   │   │       │   │       ├── test_linalg.py
│   │   │       │   │       └── test_regression.py
│   │   │       │   ├── ma
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── __init__.pyi
│   │   │       │   │   ├── bench.py
│   │   │       │   │   ├── core.py
│   │   │       │   │   ├── core.pyi
│   │   │       │   │   ├── extras.py
│   │   │       │   │   ├── extras.pyi
│   │   │       │   │   ├── mrecords.py
│   │   │       │   │   ├── mrecords.pyi
│   │   │       │   │   ├── setup.py
│   │   │       │   │   ├── tests
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── test_core.py
│   │   │       │   │   │   ├── test_deprecations.py
│   │   │       │   │   │   ├── test_extras.py
│   │   │       │   │   │   ├── test_mrecords.py
│   │   │       │   │   │   ├── test_old_ma.py
│   │   │       │   │   │   ├── test_regression.py
│   │   │       │   │   │   └── test_subclassing.py
│   │   │       │   │   ├── testutils.py
│   │   │       │   │   └── timer_comparison.py
│   │   │       │   ├── matlib.py
│   │   │       │   ├── matrixlib
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── __init__.pyi
│   │   │       │   │   ├── defmatrix.py
│   │   │       │   │   ├── defmatrix.pyi
│   │   │       │   │   ├── setup.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── test_defmatrix.py
│   │   │       │   │       ├── test_interaction.py
│   │   │       │   │       ├── test_masked_matrix.py
│   │   │       │   │       ├── test_matrix_linalg.py
│   │   │       │   │       ├── test_multiarray.py
│   │   │       │   │       ├── test_numeric.py
│   │   │       │   │       └── test_regression.py
│   │   │       │   ├── polynomial
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── __init__.pyi
│   │   │       │   │   ├── _polybase.py
│   │   │       │   │   ├── _polybase.pyi
│   │   │       │   │   ├── chebyshev.py
│   │   │       │   │   ├── chebyshev.pyi
│   │   │       │   │   ├── hermite.py
│   │   │       │   │   ├── hermite.pyi
│   │   │       │   │   ├── hermite_e.py
│   │   │       │   │   ├── hermite_e.pyi
│   │   │       │   │   ├── laguerre.py
│   │   │       │   │   ├── laguerre.pyi
│   │   │       │   │   ├── legendre.py
│   │   │       │   │   ├── legendre.pyi
│   │   │       │   │   ├── polynomial.py
│   │   │       │   │   ├── polynomial.pyi
│   │   │       │   │   ├── polyutils.py
│   │   │       │   │   ├── polyutils.pyi
│   │   │       │   │   ├── setup.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── test_chebyshev.py
│   │   │       │   │       ├── test_classes.py
│   │   │       │   │       ├── test_hermite.py
│   │   │       │   │       ├── test_hermite_e.py
│   │   │       │   │       ├── test_laguerre.py
│   │   │       │   │       ├── test_legendre.py
│   │   │       │   │       ├── test_polynomial.py
│   │   │       │   │       ├── test_polyutils.py
│   │   │       │   │       ├── test_printing.py
│   │   │       │   │       └── test_symbol.py
│   │   │       │   ├── py.typed
│   │   │       │   ├── random
│   │   │       │   │   ├── __init__.pxd
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── __init__.pyi
│   │   │       │   │   ├── _bounded_integers.cp311-win_amd64.pyd
│   │   │       │   │   ├── _bounded_integers.pxd
│   │   │       │   │   ├── _common.cp311-win_amd64.pyd
│   │   │       │   │   ├── _common.pxd
│   │   │       │   │   ├── _examples
│   │   │       │   │   │   ├── cffi
│   │   │       │   │   │   │   ├── extending.py
│   │   │       │   │   │   │   └── parse.py
│   │   │       │   │   │   ├── cython
│   │   │       │   │   │   │   ├── extending.pyx
│   │   │       │   │   │   │   ├── extending_distributions.pyx
│   │   │       │   │   │   │   └── setup.py
│   │   │       │   │   │   └── numba
│   │   │       │   │   │       ├── extending.py
│   │   │       │   │   │       └── extending_distributions.py
│   │   │       │   │   ├── _generator.cp311-win_amd64.pyd
│   │   │       │   │   ├── _generator.pyi
│   │   │       │   │   ├── _mt19937.cp311-win_amd64.pyd
│   │   │       │   │   ├── _mt19937.pyi
│   │   │       │   │   ├── _pcg64.cp311-win_amd64.pyd
│   │   │       │   │   ├── _pcg64.pyi
│   │   │       │   │   ├── _philox.cp311-win_amd64.pyd
│   │   │       │   │   ├── _philox.pyi
│   │   │       │   │   ├── _pickle.py
│   │   │       │   │   ├── _sfc64.cp311-win_amd64.pyd
│   │   │       │   │   ├── _sfc64.pyi
│   │   │       │   │   ├── bit_generator.cp311-win_amd64.pyd
│   │   │       │   │   ├── bit_generator.pxd
│   │   │       │   │   ├── bit_generator.pyi
│   │   │       │   │   ├── c_distributions.pxd
│   │   │       │   │   ├── lib
│   │   │       │   │   │   └── npyrandom.lib
│   │   │       │   │   ├── mtrand.cp311-win_amd64.pyd
│   │   │       │   │   ├── mtrand.pyi
│   │   │       │   │   ├── setup.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── data
│   │   │       │   │       │   ├── __init__.py
│   │   │       │   │       │   ├── mt19937-testset-1.csv
│   │   │       │   │       │   ├── mt19937-testset-2.csv
│   │   │       │   │       │   ├── pcg64-testset-1.csv
│   │   │       │   │       │   ├── pcg64-testset-2.csv
│   │   │       │   │       │   ├── pcg64dxsm-testset-1.csv
│   │   │       │   │       │   ├── pcg64dxsm-testset-2.csv
│   │   │       │   │       │   ├── philox-testset-1.csv
│   │   │       │   │       │   ├── philox-testset-2.csv
│   │   │       │   │       │   ├── sfc64-testset-1.csv
│   │   │       │   │       │   └── sfc64-testset-2.csv
│   │   │       │   │       ├── test_direct.py
│   │   │       │   │       ├── test_extending.py
│   │   │       │   │       ├── test_generator_mt19937.py
│   │   │       │   │       ├── test_generator_mt19937_regressions.py
│   │   │       │   │       ├── test_random.py
│   │   │       │   │       ├── test_randomstate.py
│   │   │       │   │       ├── test_randomstate_regression.py
│   │   │       │   │       ├── test_regression.py
│   │   │       │   │       ├── test_seed_sequence.py
│   │   │       │   │       └── test_smoke.py
│   │   │       │   ├── setup.py
│   │   │       │   ├── testing
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── __init__.pyi
│   │   │       │   │   ├── _private
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── decorators.py
│   │   │       │   │   │   ├── extbuild.py
│   │   │       │   │   │   ├── noseclasses.py
│   │   │       │   │   │   ├── nosetester.py
│   │   │       │   │   │   ├── parameterized.py
│   │   │       │   │   │   ├── utils.py
│   │   │       │   │   │   └── utils.pyi
│   │   │       │   │   ├── print_coercion_tables.py
│   │   │       │   │   ├── setup.py
│   │   │       │   │   ├── tests
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── test_doctesting.py
│   │   │       │   │   │   └── test_utils.py
│   │   │       │   │   └── utils.py
│   │   │       │   ├── tests
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── test__all__.py
│   │   │       │   │   ├── test_ctypeslib.py
│   │   │       │   │   ├── test_lazyloading.py
│   │   │       │   │   ├── test_matlib.py
│   │   │       │   │   ├── test_numpy_version.py
│   │   │       │   │   ├── test_public_api.py
│   │   │       │   │   ├── test_reloading.py
│   │   │       │   │   ├── test_scripts.py
│   │   │       │   │   └── test_warnings.py
│   │   │       │   ├── typing
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── mypy_plugin.py
│   │   │       │   │   ├── setup.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── data
│   │   │       │   │       │   ├── fail
│   │   │       │   │       │   │   ├── arithmetic.pyi
│   │   │       │   │       │   │   ├── array_constructors.pyi
│   │   │       │   │       │   │   ├── array_like.pyi
│   │   │       │   │       │   │   ├── array_pad.pyi
│   │   │       │   │       │   │   ├── arrayprint.pyi
│   │   │       │   │       │   │   ├── arrayterator.pyi
│   │   │       │   │       │   │   ├── bitwise_ops.pyi
│   │   │       │   │       │   │   ├── char.pyi
│   │   │       │   │       │   │   ├── chararray.pyi
│   │   │       │   │       │   │   ├── comparisons.pyi
│   │   │       │   │       │   │   ├── constants.pyi
│   │   │       │   │       │   │   ├── datasource.pyi
│   │   │       │   │       │   │   ├── dtype.pyi
│   │   │       │   │       │   │   ├── einsumfunc.pyi
│   │   │       │   │       │   │   ├── false_positives.pyi
│   │   │       │   │       │   │   ├── flatiter.pyi
│   │   │       │   │       │   │   ├── fromnumeric.pyi
│   │   │       │   │       │   │   ├── histograms.pyi
│   │   │       │   │       │   │   ├── index_tricks.pyi
│   │   │       │   │       │   │   ├── lib_function_base.pyi
│   │   │       │   │       │   │   ├── lib_polynomial.pyi
│   │   │       │   │       │   │   ├── lib_utils.pyi
│   │   │       │   │       │   │   ├── lib_version.pyi
│   │   │       │   │       │   │   ├── linalg.pyi
│   │   │       │   │       │   │   ├── memmap.pyi
│   │   │       │   │       │   │   ├── modules.pyi
│   │   │       │   │       │   │   ├── multiarray.pyi
│   │   │       │   │       │   │   ├── ndarray.pyi
│   │   │       │   │       │   │   ├── ndarray_misc.pyi
│   │   │       │   │       │   │   ├── nditer.pyi
│   │   │       │   │       │   │   ├── nested_sequence.pyi
│   │   │       │   │       │   │   ├── npyio.pyi
│   │   │       │   │       │   │   ├── numerictypes.pyi
│   │   │       │   │       │   │   ├── random.pyi
│   │   │       │   │       │   │   ├── rec.pyi
│   │   │       │   │       │   │   ├── scalars.pyi
│   │   │       │   │       │   │   ├── shape_base.pyi
│   │   │       │   │       │   │   ├── stride_tricks.pyi
│   │   │       │   │       │   │   ├── testing.pyi
│   │   │       │   │       │   │   ├── twodim_base.pyi
│   │   │       │   │       │   │   ├── type_check.pyi
│   │   │       │   │       │   │   ├── ufunc_config.pyi
│   │   │       │   │       │   │   ├── ufunclike.pyi
│   │   │       │   │       │   │   ├── ufuncs.pyi
│   │   │       │   │       │   │   └── warnings_and_errors.pyi
│   │   │       │   │       │   ├── misc
│   │   │       │   │       │   │   └── extended_precision.pyi
│   │   │       │   │       │   ├── mypy.ini
│   │   │       │   │       │   ├── pass
│   │   │       │   │       │   │   ├── arithmetic.py
│   │   │       │   │       │   │   ├── array_constructors.py
│   │   │       │   │       │   │   ├── array_like.py
│   │   │       │   │       │   │   ├── arrayprint.py
│   │   │       │   │       │   │   ├── arrayterator.py
│   │   │       │   │       │   │   ├── bitwise_ops.py
│   │   │       │   │       │   │   ├── comparisons.py
│   │   │       │   │       │   │   ├── dtype.py
│   │   │       │   │       │   │   ├── einsumfunc.py
│   │   │       │   │       │   │   ├── flatiter.py
│   │   │       │   │       │   │   ├── fromnumeric.py
│   │   │       │   │       │   │   ├── index_tricks.py
│   │   │       │   │       │   │   ├── lib_utils.py
│   │   │       │   │       │   │   ├── lib_version.py
│   │   │       │   │       │   │   ├── literal.py
│   │   │       │   │       │   │   ├── mod.py
│   │   │       │   │       │   │   ├── modules.py
│   │   │       │   │       │   │   ├── multiarray.py
│   │   │       │   │       │   │   ├── ndarray_conversion.py
│   │   │       │   │       │   │   ├── ndarray_misc.py
│   │   │       │   │       │   │   ├── ndarray_shape_manipulation.py
│   │   │       │   │       │   │   ├── numeric.py
│   │   │       │   │       │   │   ├── numerictypes.py
│   │   │       │   │       │   │   ├── random.py
│   │   │       │   │       │   │   ├── scalars.py
│   │   │       │   │       │   │   ├── simple.py
│   │   │       │   │       │   │   ├── simple_py3.py
│   │   │       │   │       │   │   ├── ufunc_config.py
│   │   │       │   │       │   │   ├── ufunclike.py
│   │   │       │   │       │   │   ├── ufuncs.py
│   │   │       │   │       │   │   └── warnings_and_errors.py
│   │   │       │   │       │   └── reveal
│   │   │       │   │       │       ├── arithmetic.pyi
│   │   │       │   │       │       ├── array_constructors.pyi
│   │   │       │   │       │       ├── arraypad.pyi
│   │   │       │   │       │       ├── arrayprint.pyi
│   │   │       │   │       │       ├── arraysetops.pyi
│   │   │       │   │       │       ├── arrayterator.pyi
│   │   │       │   │       │       ├── bitwise_ops.pyi
│   │   │       │   │       │       ├── char.pyi
│   │   │       │   │       │       ├── chararray.pyi
│   │   │       │   │       │       ├── comparisons.pyi
│   │   │       │   │       │       ├── constants.pyi
│   │   │       │   │       │       ├── ctypeslib.pyi
│   │   │       │   │       │       ├── datasource.pyi
│   │   │       │   │       │       ├── dtype.pyi
│   │   │       │   │       │       ├── einsumfunc.pyi
│   │   │       │   │       │       ├── emath.pyi
│   │   │       │   │       │       ├── false_positives.pyi
│   │   │       │   │       │       ├── fft.pyi
│   │   │       │   │       │       ├── flatiter.pyi
│   │   │       │   │       │       ├── fromnumeric.pyi
│   │   │       │   │       │       ├── getlimits.pyi
│   │   │       │   │       │       ├── histograms.pyi
│   │   │       │   │       │       ├── index_tricks.pyi
│   │   │       │   │       │       ├── lib_function_base.pyi
│   │   │       │   │       │       ├── lib_polynomial.pyi
│   │   │       │   │       │       ├── lib_utils.pyi
│   │   │       │   │       │       ├── lib_version.pyi
│   │   │       │   │       │       ├── linalg.pyi
│   │   │       │   │       │       ├── matrix.pyi
│   │   │       │   │       │       ├── memmap.pyi
│   │   │       │   │       │       ├── mod.pyi
│   │   │       │   │       │       ├── modules.pyi
│   │   │       │   │       │       ├── multiarray.pyi
│   │   │       │   │       │       ├── nbit_base_example.pyi
│   │   │       │   │       │       ├── ndarray_conversion.pyi
│   │   │       │   │       │       ├── ndarray_misc.pyi
│   │   │       │   │       │       ├── ndarray_shape_manipulation.pyi
│   │   │       │   │       │       ├── nditer.pyi
│   │   │       │   │       │       ├── nested_sequence.pyi
│   │   │       │   │       │       ├── npyio.pyi
│   │   │       │   │       │       ├── numeric.pyi
│   │   │       │   │       │       ├── numerictypes.pyi
│   │   │       │   │       │       ├── random.pyi
│   │   │       │   │       │       ├── rec.pyi
│   │   │       │   │       │       ├── scalars.pyi
│   │   │       │   │       │       ├── shape_base.pyi
│   │   │       │   │       │       ├── stride_tricks.pyi
│   │   │       │   │       │       ├── testing.pyi
│   │   │       │   │       │       ├── twodim_base.pyi
│   │   │       │   │       │       ├── type_check.pyi
│   │   │       │   │       │       ├── ufunc_config.pyi
│   │   │       │   │       │       ├── ufunclike.pyi
│   │   │       │   │       │       ├── ufuncs.pyi
│   │   │       │   │       │       ├── version.pyi
│   │   │       │   │       │       └── warnings_and_errors.pyi
│   │   │       │   │       ├── test_generic_alias.py
│   │   │       │   │       ├── test_isfile.py
│   │   │       │   │       ├── test_runtime.py
│   │   │       │   │       └── test_typing.py
│   │   │       │   └── version.py
│   │   │       ├── numpy-1.24.4.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── LICENSE.txt
│   │   │       │   ├── LICENSES_bundled.txt
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── REQUESTED
│   │   │       │   ├── WHEEL
│   │   │       │   ├── entry_points.txt
│   │   │       │   └── top_level.txt
│   │   │       ├── packaging
│   │   │       │   ├── __init__.py
│   │   │       │   ├── _elffile.py
│   │   │       │   ├── _manylinux.py
│   │   │       │   ├── _musllinux.py
│   │   │       │   ├── _parser.py
│   │   │       │   ├── _structures.py
│   │   │       │   ├── _tokenizer.py
│   │   │       │   ├── dependency_groups.py
│   │   │       │   ├── direct_url.py
│   │   │       │   ├── errors.py
│   │   │       │   ├── licenses
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   └── _spdx.py
│   │   │       │   ├── markers.py
│   │   │       │   ├── metadata.py
│   │   │       │   ├── py.typed
│   │   │       │   ├── pylock.py
│   │   │       │   ├── requirements.py
│   │   │       │   ├── specifiers.py
│   │   │       │   ├── tags.py
│   │   │       │   ├── utils.py
│   │   │       │   └── version.py
│   │   │       ├── packaging-26.2.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   └── licenses
│   │   │       │       ├── LICENSE
│   │   │       │       ├── LICENSE.APACHE
│   │   │       │       └── LICENSE.BSD
│   │   │       ├── passlib
│   │   │       │   ├── __init__.py
│   │   │       │   ├── _data
│   │   │       │   │   └── wordsets
│   │   │       │   │       ├── bip39.txt
│   │   │       │   │       ├── eff_long.txt
│   │   │       │   │       ├── eff_prefixed.txt
│   │   │       │   │       └── eff_short.txt
│   │   │       │   ├── apache.py
│   │   │       │   ├── apps.py
│   │   │       │   ├── context.py
│   │   │       │   ├── crypto
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _blowfish
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _gen_files.py
│   │   │       │   │   │   ├── base.py
│   │   │       │   │   │   └── unrolled.py
│   │   │       │   │   ├── _md4.py
│   │   │       │   │   ├── des.py
│   │   │       │   │   ├── digest.py
│   │   │       │   │   └── scrypt
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── _builtin.py
│   │   │       │   │       ├── _gen_files.py
│   │   │       │   │       └── _salsa.py
│   │   │       │   ├── exc.py
│   │   │       │   ├── ext
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   └── django
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── models.py
│   │   │       │   │       └── utils.py
│   │   │       │   ├── handlers
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── argon2.py
│   │   │       │   │   ├── bcrypt.py
│   │   │       │   │   ├── cisco.py
│   │   │       │   │   ├── des_crypt.py
│   │   │       │   │   ├── digests.py
│   │   │       │   │   ├── django.py
│   │   │       │   │   ├── fshp.py
│   │   │       │   │   ├── ldap_digests.py
│   │   │       │   │   ├── md5_crypt.py
│   │   │       │   │   ├── misc.py
│   │   │       │   │   ├── mssql.py
│   │   │       │   │   ├── mysql.py
│   │   │       │   │   ├── oracle.py
│   │   │       │   │   ├── pbkdf2.py
│   │   │       │   │   ├── phpass.py
│   │   │       │   │   ├── postgres.py
│   │   │       │   │   ├── roundup.py
│   │   │       │   │   ├── scram.py
│   │   │       │   │   ├── scrypt.py
│   │   │       │   │   ├── sha1_crypt.py
│   │   │       │   │   ├── sha2_crypt.py
│   │   │       │   │   ├── sun_md5_crypt.py
│   │   │       │   │   └── windows.py
│   │   │       │   ├── hash.py
│   │   │       │   ├── hosts.py
│   │   │       │   ├── ifc.py
│   │   │       │   ├── pwd.py
│   │   │       │   ├── registry.py
│   │   │       │   ├── tests
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── __main__.py
│   │   │       │   │   ├── _test_bad_register.py
│   │   │       │   │   ├── backports.py
│   │   │       │   │   ├── sample1.cfg
│   │   │       │   │   ├── sample1b.cfg
│   │   │       │   │   ├── sample1c.cfg
│   │   │       │   │   ├── sample_config_1s.cfg
│   │   │       │   │   ├── test_apache.py
│   │   │       │   │   ├── test_apps.py
│   │   │       │   │   ├── test_context.py
│   │   │       │   │   ├── test_context_deprecated.py
│   │   │       │   │   ├── test_crypto_builtin_md4.py
│   │   │       │   │   ├── test_crypto_des.py
│   │   │       │   │   ├── test_crypto_digest.py
│   │   │       │   │   ├── test_crypto_scrypt.py
│   │   │       │   │   ├── test_ext_django.py
│   │   │       │   │   ├── test_ext_django_source.py
│   │   │       │   │   ├── test_handlers.py
│   │   │       │   │   ├── test_handlers_argon2.py
│   │   │       │   │   ├── test_handlers_bcrypt.py
│   │   │       │   │   ├── test_handlers_cisco.py
│   │   │       │   │   ├── test_handlers_django.py
│   │   │       │   │   ├── test_handlers_pbkdf2.py
│   │   │       │   │   ├── test_handlers_scrypt.py
│   │   │       │   │   ├── test_hosts.py
│   │   │       │   │   ├── test_pwd.py
│   │   │       │   │   ├── test_registry.py
│   │   │       │   │   ├── test_totp.py
│   │   │       │   │   ├── test_utils.py
│   │   │       │   │   ├── test_utils_handlers.py
│   │   │       │   │   ├── test_utils_md4.py
│   │   │       │   │   ├── test_utils_pbkdf2.py
│   │   │       │   │   ├── test_win32.py
│   │   │       │   │   ├── tox_support.py
│   │   │       │   │   └── utils.py
│   │   │       │   ├── totp.py
│   │   │       │   ├── utils
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── binary.py
│   │   │       │   │   ├── compat
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   └── _ordered_dict.py
│   │   │       │   │   ├── decor.py
│   │   │       │   │   ├── des.py
│   │   │       │   │   ├── handlers.py
│   │   │       │   │   ├── md4.py
│   │   │       │   │   └── pbkdf2.py
│   │   │       │   └── win32.py
│   │   │       ├── passlib-1.7.4.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── LICENSE
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── REQUESTED
│   │   │       │   ├── WHEEL
│   │   │       │   ├── top_level.txt
│   │   │       │   └── zip-safe
│   │   │       ├── pip
│   │   │       │   ├── __init__.py
│   │   │       │   ├── __main__.py
│   │   │       │   ├── __pip-runner__.py
│   │   │       │   ├── _internal
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── build_env.py
│   │   │       │   │   ├── cache.py
│   │   │       │   │   ├── cli
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── autocompletion.py
│   │   │       │   │   │   ├── base_command.py
│   │   │       │   │   │   ├── cmdoptions.py
│   │   │       │   │   │   ├── command_context.py
│   │   │       │   │   │   ├── main.py
│   │   │       │   │   │   ├── main_parser.py
│   │   │       │   │   │   ├── parser.py
│   │   │       │   │   │   ├── progress_bars.py
│   │   │       │   │   │   ├── req_command.py
│   │   │       │   │   │   ├── spinners.py
│   │   │       │   │   │   └── status_codes.py
│   │   │       │   │   ├── commands
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── cache.py
│   │   │       │   │   │   ├── check.py
│   │   │       │   │   │   ├── completion.py
│   │   │       │   │   │   ├── configuration.py
│   │   │       │   │   │   ├── debug.py
│   │   │       │   │   │   ├── download.py
│   │   │       │   │   │   ├── freeze.py
│   │   │       │   │   │   ├── hash.py
│   │   │       │   │   │   ├── help.py
│   │   │       │   │   │   ├── index.py
│   │   │       │   │   │   ├── inspect.py
│   │   │       │   │   │   ├── install.py
│   │   │       │   │   │   ├── list.py
│   │   │       │   │   │   ├── search.py
│   │   │       │   │   │   ├── show.py
│   │   │       │   │   │   ├── uninstall.py
│   │   │       │   │   │   └── wheel.py
│   │   │       │   │   ├── configuration.py
│   │   │       │   │   ├── distributions
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── base.py
│   │   │       │   │   │   ├── installed.py
│   │   │       │   │   │   ├── sdist.py
│   │   │       │   │   │   └── wheel.py
│   │   │       │   │   ├── exceptions.py
│   │   │       │   │   ├── index
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── collector.py
│   │   │       │   │   │   ├── package_finder.py
│   │   │       │   │   │   └── sources.py
│   │   │       │   │   ├── locations
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _distutils.py
│   │   │       │   │   │   ├── _sysconfig.py
│   │   │       │   │   │   └── base.py
│   │   │       │   │   ├── main.py
│   │   │       │   │   ├── metadata
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _json.py
│   │   │       │   │   │   ├── base.py
│   │   │       │   │   │   ├── importlib
│   │   │       │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   ├── _compat.py
│   │   │       │   │   │   │   ├── _dists.py
│   │   │       │   │   │   │   └── _envs.py
│   │   │       │   │   │   └── pkg_resources.py
│   │   │       │   │   ├── models
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── candidate.py
│   │   │       │   │   │   ├── direct_url.py
│   │   │       │   │   │   ├── format_control.py
│   │   │       │   │   │   ├── index.py
│   │   │       │   │   │   ├── installation_report.py
│   │   │       │   │   │   ├── link.py
│   │   │       │   │   │   ├── scheme.py
│   │   │       │   │   │   ├── search_scope.py
│   │   │       │   │   │   ├── selection_prefs.py
│   │   │       │   │   │   ├── target_python.py
│   │   │       │   │   │   └── wheel.py
│   │   │       │   │   ├── network
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── auth.py
│   │   │       │   │   │   ├── cache.py
│   │   │       │   │   │   ├── download.py
│   │   │       │   │   │   ├── lazy_wheel.py
│   │   │       │   │   │   ├── session.py
│   │   │       │   │   │   ├── utils.py
│   │   │       │   │   │   └── xmlrpc.py
│   │   │       │   │   ├── operations
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── check.py
│   │   │       │   │   │   ├── freeze.py
│   │   │       │   │   │   ├── install
│   │   │       │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   ├── editable_legacy.py
│   │   │       │   │   │   │   └── wheel.py
│   │   │       │   │   │   └── prepare.py
│   │   │       │   │   ├── pyproject.py
│   │   │       │   │   ├── req
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── constructors.py
│   │   │       │   │   │   ├── req_file.py
│   │   │       │   │   │   ├── req_install.py
│   │   │       │   │   │   ├── req_set.py
│   │   │       │   │   │   └── req_uninstall.py
│   │   │       │   │   ├── resolution
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── base.py
│   │   │       │   │   │   ├── legacy
│   │   │       │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   └── resolver.py
│   │   │       │   │   │   └── resolvelib
│   │   │       │   │   │       ├── __init__.py
│   │   │       │   │   │       ├── base.py
│   │   │       │   │   │       ├── candidates.py
│   │   │       │   │   │       ├── factory.py
│   │   │       │   │   │       ├── found_candidates.py
│   │   │       │   │   │       ├── provider.py
│   │   │       │   │   │       ├── reporter.py
│   │   │       │   │   │       ├── requirements.py
│   │   │       │   │   │       └── resolver.py
│   │   │       │   │   ├── self_outdated_check.py
│   │   │       │   │   ├── utils
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _jaraco_text.py
│   │   │       │   │   │   ├── _log.py
│   │   │       │   │   │   ├── appdirs.py
│   │   │       │   │   │   ├── compat.py
│   │   │       │   │   │   ├── compatibility_tags.py
│   │   │       │   │   │   ├── datetime.py
│   │   │       │   │   │   ├── deprecation.py
│   │   │       │   │   │   ├── direct_url_helpers.py
│   │   │       │   │   │   ├── egg_link.py
│   │   │       │   │   │   ├── encoding.py
│   │   │       │   │   │   ├── entrypoints.py
│   │   │       │   │   │   ├── filesystem.py
│   │   │       │   │   │   ├── filetypes.py
│   │   │       │   │   │   ├── glibc.py
│   │   │       │   │   │   ├── hashes.py
│   │   │       │   │   │   ├── logging.py
│   │   │       │   │   │   ├── misc.py
│   │   │       │   │   │   ├── models.py
│   │   │       │   │   │   ├── packaging.py
│   │   │       │   │   │   ├── setuptools_build.py
│   │   │       │   │   │   ├── subprocess.py
│   │   │       │   │   │   ├── temp_dir.py
│   │   │       │   │   │   ├── unpacking.py
│   │   │       │   │   │   ├── urls.py
│   │   │       │   │   │   ├── virtualenv.py
│   │   │       │   │   │   └── wheel.py
│   │   │       │   │   ├── vcs
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── bazaar.py
│   │   │       │   │   │   ├── git.py
│   │   │       │   │   │   ├── mercurial.py
│   │   │       │   │   │   ├── subversion.py
│   │   │       │   │   │   └── versioncontrol.py
│   │   │       │   │   └── wheel_builder.py
│   │   │       │   ├── _vendor
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── cachecontrol
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _cmd.py
│   │   │       │   │   │   ├── adapter.py
│   │   │       │   │   │   ├── cache.py
│   │   │       │   │   │   ├── caches
│   │   │       │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   ├── file_cache.py
│   │   │       │   │   │   │   └── redis_cache.py
│   │   │       │   │   │   ├── controller.py
│   │   │       │   │   │   ├── filewrapper.py
│   │   │       │   │   │   ├── heuristics.py
│   │   │       │   │   │   ├── py.typed
│   │   │       │   │   │   ├── serialize.py
│   │   │       │   │   │   └── wrapper.py
│   │   │       │   │   ├── certifi
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── __main__.py
│   │   │       │   │   │   ├── cacert.pem
│   │   │       │   │   │   ├── core.py
│   │   │       │   │   │   └── py.typed
│   │   │       │   │   ├── chardet
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── big5freq.py
│   │   │       │   │   │   ├── big5prober.py
│   │   │       │   │   │   ├── chardistribution.py
│   │   │       │   │   │   ├── charsetgroupprober.py
│   │   │       │   │   │   ├── charsetprober.py
│   │   │       │   │   │   ├── cli
│   │   │       │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   └── chardetect.py
│   │   │       │   │   │   ├── codingstatemachine.py
│   │   │       │   │   │   ├── codingstatemachinedict.py
│   │   │       │   │   │   ├── cp949prober.py
│   │   │       │   │   │   ├── enums.py
│   │   │       │   │   │   ├── escprober.py
│   │   │       │   │   │   ├── escsm.py
│   │   │       │   │   │   ├── eucjpprober.py
│   │   │       │   │   │   ├── euckrfreq.py
│   │   │       │   │   │   ├── euckrprober.py
│   │   │       │   │   │   ├── euctwfreq.py
│   │   │       │   │   │   ├── euctwprober.py
│   │   │       │   │   │   ├── gb2312freq.py
│   │   │       │   │   │   ├── gb2312prober.py
│   │   │       │   │   │   ├── hebrewprober.py
│   │   │       │   │   │   ├── jisfreq.py
│   │   │       │   │   │   ├── johabfreq.py
│   │   │       │   │   │   ├── johabprober.py
│   │   │       │   │   │   ├── jpcntx.py
│   │   │       │   │   │   ├── langbulgarianmodel.py
│   │   │       │   │   │   ├── langgreekmodel.py
│   │   │       │   │   │   ├── langhebrewmodel.py
│   │   │       │   │   │   ├── langhungarianmodel.py
│   │   │       │   │   │   ├── langrussianmodel.py
│   │   │       │   │   │   ├── langthaimodel.py
│   │   │       │   │   │   ├── langturkishmodel.py
│   │   │       │   │   │   ├── latin1prober.py
│   │   │       │   │   │   ├── macromanprober.py
│   │   │       │   │   │   ├── mbcharsetprober.py
│   │   │       │   │   │   ├── mbcsgroupprober.py
│   │   │       │   │   │   ├── mbcssm.py
│   │   │       │   │   │   ├── metadata
│   │   │       │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   └── languages.py
│   │   │       │   │   │   ├── py.typed
│   │   │       │   │   │   ├── resultdict.py
│   │   │       │   │   │   ├── sbcharsetprober.py
│   │   │       │   │   │   ├── sbcsgroupprober.py
│   │   │       │   │   │   ├── sjisprober.py
│   │   │       │   │   │   ├── universaldetector.py
│   │   │       │   │   │   ├── utf1632prober.py
│   │   │       │   │   │   ├── utf8prober.py
│   │   │       │   │   │   └── version.py
│   │   │       │   │   ├── colorama
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── ansi.py
│   │   │       │   │   │   ├── ansitowin32.py
│   │   │       │   │   │   ├── initialise.py
│   │   │       │   │   │   ├── tests
│   │   │       │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   ├── ansi_test.py
│   │   │       │   │   │   │   ├── ansitowin32_test.py
│   │   │       │   │   │   │   ├── initialise_test.py
│   │   │       │   │   │   │   ├── isatty_test.py
│   │   │       │   │   │   │   ├── utils.py
│   │   │       │   │   │   │   └── winterm_test.py
│   │   │       │   │   │   ├── win32.py
│   │   │       │   │   │   └── winterm.py
│   │   │       │   │   ├── distlib
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── compat.py
│   │   │       │   │   │   ├── database.py
│   │   │       │   │   │   ├── index.py
│   │   │       │   │   │   ├── locators.py
│   │   │       │   │   │   ├── manifest.py
│   │   │       │   │   │   ├── markers.py
│   │   │       │   │   │   ├── metadata.py
│   │   │       │   │   │   ├── resources.py
│   │   │       │   │   │   ├── scripts.py
│   │   │       │   │   │   ├── t32.exe
│   │   │       │   │   │   ├── t64-arm.exe
│   │   │       │   │   │   ├── t64.exe
│   │   │       │   │   │   ├── util.py
│   │   │       │   │   │   ├── version.py
│   │   │       │   │   │   ├── w32.exe
│   │   │       │   │   │   ├── w64-arm.exe
│   │   │       │   │   │   ├── w64.exe
│   │   │       │   │   │   └── wheel.py
│   │   │       │   │   ├── distro
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── __main__.py
│   │   │       │   │   │   ├── distro.py
│   │   │       │   │   │   └── py.typed
│   │   │       │   │   ├── idna
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── codec.py
│   │   │       │   │   │   ├── compat.py
│   │   │       │   │   │   ├── core.py
│   │   │       │   │   │   ├── idnadata.py
│   │   │       │   │   │   ├── intranges.py
│   │   │       │   │   │   ├── package_data.py
│   │   │       │   │   │   ├── py.typed
│   │   │       │   │   │   └── uts46data.py
│   │   │       │   │   ├── msgpack
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── exceptions.py
│   │   │       │   │   │   ├── ext.py
│   │   │       │   │   │   └── fallback.py
│   │   │       │   │   ├── packaging
│   │   │       │   │   │   ├── __about__.py
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _manylinux.py
│   │   │       │   │   │   ├── _musllinux.py
│   │   │       │   │   │   ├── _structures.py
│   │   │       │   │   │   ├── markers.py
│   │   │       │   │   │   ├── py.typed
│   │   │       │   │   │   ├── requirements.py
│   │   │       │   │   │   ├── specifiers.py
│   │   │       │   │   │   ├── tags.py
│   │   │       │   │   │   ├── utils.py
│   │   │       │   │   │   └── version.py
│   │   │       │   │   ├── pkg_resources
│   │   │       │   │   │   └── __init__.py
│   │   │       │   │   ├── platformdirs
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── __main__.py
│   │   │       │   │   │   ├── android.py
│   │   │       │   │   │   ├── api.py
│   │   │       │   │   │   ├── macos.py
│   │   │       │   │   │   ├── py.typed
│   │   │       │   │   │   ├── unix.py
│   │   │       │   │   │   ├── version.py
│   │   │       │   │   │   └── windows.py
│   │   │       │   │   ├── pygments
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── __main__.py
│   │   │       │   │   │   ├── cmdline.py
│   │   │       │   │   │   ├── console.py
│   │   │       │   │   │   ├── filter.py
│   │   │       │   │   │   ├── filters
│   │   │       │   │   │   │   └── __init__.py
│   │   │       │   │   │   ├── formatter.py
│   │   │       │   │   │   ├── formatters
│   │   │       │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   ├── _mapping.py
│   │   │       │   │   │   │   ├── bbcode.py
│   │   │       │   │   │   │   ├── groff.py
│   │   │       │   │   │   │   ├── html.py
│   │   │       │   │   │   │   ├── img.py
│   │   │       │   │   │   │   ├── irc.py
│   │   │       │   │   │   │   ├── latex.py
│   │   │       │   │   │   │   ├── other.py
│   │   │       │   │   │   │   ├── pangomarkup.py
│   │   │       │   │   │   │   ├── rtf.py
│   │   │       │   │   │   │   ├── svg.py
│   │   │       │   │   │   │   ├── terminal.py
│   │   │       │   │   │   │   └── terminal256.py
│   │   │       │   │   │   ├── lexer.py
│   │   │       │   │   │   ├── lexers
│   │   │       │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   ├── _mapping.py
│   │   │       │   │   │   │   └── python.py
│   │   │       │   │   │   ├── modeline.py
│   │   │       │   │   │   ├── plugin.py
│   │   │       │   │   │   ├── regexopt.py
│   │   │       │   │   │   ├── scanner.py
│   │   │       │   │   │   ├── sphinxext.py
│   │   │       │   │   │   ├── style.py
│   │   │       │   │   │   ├── styles
│   │   │       │   │   │   │   └── __init__.py
│   │   │       │   │   │   ├── token.py
│   │   │       │   │   │   ├── unistring.py
│   │   │       │   │   │   └── util.py
│   │   │       │   │   ├── pyparsing
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── actions.py
│   │   │       │   │   │   ├── common.py
│   │   │       │   │   │   ├── core.py
│   │   │       │   │   │   ├── diagram
│   │   │       │   │   │   │   └── __init__.py
│   │   │       │   │   │   ├── exceptions.py
│   │   │       │   │   │   ├── helpers.py
│   │   │       │   │   │   ├── py.typed
│   │   │       │   │   │   ├── results.py
│   │   │       │   │   │   ├── testing.py
│   │   │       │   │   │   ├── unicode.py
│   │   │       │   │   │   └── util.py
│   │   │       │   │   ├── pyproject_hooks
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _compat.py
│   │   │       │   │   │   ├── _impl.py
│   │   │       │   │   │   └── _in_process
│   │   │       │   │   │       ├── __init__.py
│   │   │       │   │   │       └── _in_process.py
│   │   │       │   │   ├── requests
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── __version__.py
│   │   │       │   │   │   ├── _internal_utils.py
│   │   │       │   │   │   ├── adapters.py
│   │   │       │   │   │   ├── api.py
│   │   │       │   │   │   ├── auth.py
│   │   │       │   │   │   ├── certs.py
│   │   │       │   │   │   ├── compat.py
│   │   │       │   │   │   ├── cookies.py
│   │   │       │   │   │   ├── exceptions.py
│   │   │       │   │   │   ├── help.py
│   │   │       │   │   │   ├── hooks.py
│   │   │       │   │   │   ├── models.py
│   │   │       │   │   │   ├── packages.py
│   │   │       │   │   │   ├── sessions.py
│   │   │       │   │   │   ├── status_codes.py
│   │   │       │   │   │   ├── structures.py
│   │   │       │   │   │   └── utils.py
│   │   │       │   │   ├── resolvelib
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── compat
│   │   │       │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   └── collections_abc.py
│   │   │       │   │   │   ├── providers.py
│   │   │       │   │   │   ├── py.typed
│   │   │       │   │   │   ├── reporters.py
│   │   │       │   │   │   ├── resolvers.py
│   │   │       │   │   │   └── structs.py
│   │   │       │   │   ├── rich
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── __main__.py
│   │   │       │   │   │   ├── _cell_widths.py
│   │   │       │   │   │   ├── _emoji_codes.py
│   │   │       │   │   │   ├── _emoji_replace.py
│   │   │       │   │   │   ├── _export_format.py
│   │   │       │   │   │   ├── _extension.py
│   │   │       │   │   │   ├── _fileno.py
│   │   │       │   │   │   ├── _inspect.py
│   │   │       │   │   │   ├── _log_render.py
│   │   │       │   │   │   ├── _loop.py
│   │   │       │   │   │   ├── _null_file.py
│   │   │       │   │   │   ├── _palettes.py
│   │   │       │   │   │   ├── _pick.py
│   │   │       │   │   │   ├── _ratio.py
│   │   │       │   │   │   ├── _spinners.py
│   │   │       │   │   │   ├── _stack.py
│   │   │       │   │   │   ├── _timer.py
│   │   │       │   │   │   ├── _win32_console.py
│   │   │       │   │   │   ├── _windows.py
│   │   │       │   │   │   ├── _windows_renderer.py
│   │   │       │   │   │   ├── _wrap.py
│   │   │       │   │   │   ├── abc.py
│   │   │       │   │   │   ├── align.py
│   │   │       │   │   │   ├── ansi.py
│   │   │       │   │   │   ├── bar.py
│   │   │       │   │   │   ├── box.py
│   │   │       │   │   │   ├── cells.py
│   │   │       │   │   │   ├── color.py
│   │   │       │   │   │   ├── color_triplet.py
│   │   │       │   │   │   ├── columns.py
│   │   │       │   │   │   ├── console.py
│   │   │       │   │   │   ├── constrain.py
│   │   │       │   │   │   ├── containers.py
│   │   │       │   │   │   ├── control.py
│   │   │       │   │   │   ├── default_styles.py
│   │   │       │   │   │   ├── diagnose.py
│   │   │       │   │   │   ├── emoji.py
│   │   │       │   │   │   ├── errors.py
│   │   │       │   │   │   ├── file_proxy.py
│   │   │       │   │   │   ├── filesize.py
│   │   │       │   │   │   ├── highlighter.py
│   │   │       │   │   │   ├── json.py
│   │   │       │   │   │   ├── jupyter.py
│   │   │       │   │   │   ├── layout.py
│   │   │       │   │   │   ├── live.py
│   │   │       │   │   │   ├── live_render.py
│   │   │       │   │   │   ├── logging.py
│   │   │       │   │   │   ├── markup.py
│   │   │       │   │   │   ├── measure.py
│   │   │       │   │   │   ├── padding.py
│   │   │       │   │   │   ├── pager.py
│   │   │       │   │   │   ├── palette.py
│   │   │       │   │   │   ├── panel.py
│   │   │       │   │   │   ├── pretty.py
│   │   │       │   │   │   ├── progress.py
│   │   │       │   │   │   ├── progress_bar.py
│   │   │       │   │   │   ├── prompt.py
│   │   │       │   │   │   ├── protocol.py
│   │   │       │   │   │   ├── py.typed
│   │   │       │   │   │   ├── region.py
│   │   │       │   │   │   ├── repr.py
│   │   │       │   │   │   ├── rule.py
│   │   │       │   │   │   ├── scope.py
│   │   │       │   │   │   ├── screen.py
│   │   │       │   │   │   ├── segment.py
│   │   │       │   │   │   ├── spinner.py
│   │   │       │   │   │   ├── status.py
│   │   │       │   │   │   ├── style.py
│   │   │       │   │   │   ├── styled.py
│   │   │       │   │   │   ├── syntax.py
│   │   │       │   │   │   ├── table.py
│   │   │       │   │   │   ├── terminal_theme.py
│   │   │       │   │   │   ├── text.py
│   │   │       │   │   │   ├── theme.py
│   │   │       │   │   │   ├── themes.py
│   │   │       │   │   │   ├── traceback.py
│   │   │       │   │   │   └── tree.py
│   │   │       │   │   ├── six.py
│   │   │       │   │   ├── tenacity
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _asyncio.py
│   │   │       │   │   │   ├── _utils.py
│   │   │       │   │   │   ├── after.py
│   │   │       │   │   │   ├── before.py
│   │   │       │   │   │   ├── before_sleep.py
│   │   │       │   │   │   ├── nap.py
│   │   │       │   │   │   ├── py.typed
│   │   │       │   │   │   ├── retry.py
│   │   │       │   │   │   ├── stop.py
│   │   │       │   │   │   ├── tornadoweb.py
│   │   │       │   │   │   └── wait.py
│   │   │       │   │   ├── tomli
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _parser.py
│   │   │       │   │   │   ├── _re.py
│   │   │       │   │   │   ├── _types.py
│   │   │       │   │   │   └── py.typed
│   │   │       │   │   ├── truststore
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _api.py
│   │   │       │   │   │   ├── _macos.py
│   │   │       │   │   │   ├── _openssl.py
│   │   │       │   │   │   ├── _ssl_constants.py
│   │   │       │   │   │   ├── _windows.py
│   │   │       │   │   │   └── py.typed
│   │   │       │   │   ├── typing_extensions.py
│   │   │       │   │   ├── urllib3
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _collections.py
│   │   │       │   │   │   ├── _version.py
│   │   │       │   │   │   ├── connection.py
│   │   │       │   │   │   ├── connectionpool.py
│   │   │       │   │   │   ├── contrib
│   │   │       │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   ├── _appengine_environ.py
│   │   │       │   │   │   │   ├── _securetransport
│   │   │       │   │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   │   ├── bindings.py
│   │   │       │   │   │   │   │   └── low_level.py
│   │   │       │   │   │   │   ├── appengine.py
│   │   │       │   │   │   │   ├── ntlmpool.py
│   │   │       │   │   │   │   ├── pyopenssl.py
│   │   │       │   │   │   │   ├── securetransport.py
│   │   │       │   │   │   │   └── socks.py
│   │   │       │   │   │   ├── exceptions.py
│   │   │       │   │   │   ├── fields.py
│   │   │       │   │   │   ├── filepost.py
│   │   │       │   │   │   ├── packages
│   │   │       │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   ├── backports
│   │   │       │   │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   │   ├── makefile.py
│   │   │       │   │   │   │   │   └── weakref_finalize.py
│   │   │       │   │   │   │   └── six.py
│   │   │       │   │   │   ├── poolmanager.py
│   │   │       │   │   │   ├── request.py
│   │   │       │   │   │   ├── response.py
│   │   │       │   │   │   └── util
│   │   │       │   │   │       ├── __init__.py
│   │   │       │   │   │       ├── connection.py
│   │   │       │   │   │       ├── proxy.py
│   │   │       │   │   │       ├── queue.py
│   │   │       │   │   │       ├── request.py
│   │   │       │   │   │       ├── response.py
│   │   │       │   │   │       ├── retry.py
│   │   │       │   │   │       ├── ssl_.py
│   │   │       │   │   │       ├── ssl_match_hostname.py
│   │   │       │   │   │       ├── ssltransport.py
│   │   │       │   │   │       ├── timeout.py
│   │   │       │   │   │       ├── url.py
│   │   │       │   │   │       └── wait.py
│   │   │       │   │   ├── vendor.txt
│   │   │       │   │   └── webencodings
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── labels.py
│   │   │       │   │       ├── mklabels.py
│   │   │       │   │       ├── tests.py
│   │   │       │   │       └── x_user_defined.py
│   │   │       │   └── py.typed
│   │   │       ├── pip-24.0.dist-info
│   │   │       │   ├── AUTHORS.txt
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── LICENSE.txt
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── REQUESTED
│   │   │       │   ├── WHEEL
│   │   │       │   ├── entry_points.txt
│   │   │       │   └── top_level.txt
│   │   │       ├── pkg_resources
│   │   │       │   ├── __init__.py
│   │   │       │   ├── _vendor
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── appdirs.py
│   │   │       │   │   ├── importlib_resources
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _adapters.py
│   │   │       │   │   │   ├── _common.py
│   │   │       │   │   │   ├── _compat.py
│   │   │       │   │   │   ├── _itertools.py
│   │   │       │   │   │   ├── _legacy.py
│   │   │       │   │   │   ├── abc.py
│   │   │       │   │   │   ├── readers.py
│   │   │       │   │   │   └── simple.py
│   │   │       │   │   ├── jaraco
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── context.py
│   │   │       │   │   │   ├── functools.py
│   │   │       │   │   │   └── text
│   │   │       │   │   │       └── __init__.py
│   │   │       │   │   ├── more_itertools
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── more.py
│   │   │       │   │   │   └── recipes.py
│   │   │       │   │   ├── packaging
│   │   │       │   │   │   ├── __about__.py
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _manylinux.py
│   │   │       │   │   │   ├── _musllinux.py
│   │   │       │   │   │   ├── _structures.py
│   │   │       │   │   │   ├── markers.py
│   │   │       │   │   │   ├── requirements.py
│   │   │       │   │   │   ├── specifiers.py
│   │   │       │   │   │   ├── tags.py
│   │   │       │   │   │   ├── utils.py
│   │   │       │   │   │   └── version.py
│   │   │       │   │   ├── pyparsing
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── actions.py
│   │   │       │   │   │   ├── common.py
│   │   │       │   │   │   ├── core.py
│   │   │       │   │   │   ├── diagram
│   │   │       │   │   │   │   └── __init__.py
│   │   │       │   │   │   ├── exceptions.py
│   │   │       │   │   │   ├── helpers.py
│   │   │       │   │   │   ├── results.py
│   │   │       │   │   │   ├── testing.py
│   │   │       │   │   │   ├── unicode.py
│   │   │       │   │   │   └── util.py
│   │   │       │   │   └── zipp.py
│   │   │       │   └── extern
│   │   │       │       └── __init__.py
│   │   │       ├── pluggy
│   │   │       │   ├── __init__.py
│   │   │       │   ├── _callers.py
│   │   │       │   ├── _hooks.py
│   │   │       │   ├── _manager.py
│   │   │       │   ├── _result.py
│   │   │       │   ├── _tracing.py
│   │   │       │   ├── _version.py
│   │   │       │   ├── _warnings.py
│   │   │       │   └── py.typed
│   │   │       ├── pluggy-1.6.0.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   ├── licenses
│   │   │       │   │   └── LICENSE
│   │   │       │   └── top_level.txt
│   │   │       ├── propcache
│   │   │       │   ├── __init__.py
│   │   │       │   ├── _helpers.py
│   │   │       │   ├── _helpers_c.cp311-win_amd64.pyd
│   │   │       │   ├── _helpers_c.pyx
│   │   │       │   ├── _helpers_py.py
│   │   │       │   ├── api.py
│   │   │       │   └── py.typed
│   │   │       ├── propcache-0.5.2.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   ├── licenses
│   │   │       │   │   ├── LICENSE
│   │   │       │   │   └── NOTICE
│   │   │       │   └── top_level.txt
│   │   │       ├── proto
│   │   │       │   ├── __init__.py
│   │   │       │   ├── _file_info.py
│   │   │       │   ├── _package_info.py
│   │   │       │   ├── datetime_helpers.py
│   │   │       │   ├── enums.py
│   │   │       │   ├── fields.py
│   │   │       │   ├── marshal
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── collections
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── maps.py
│   │   │       │   │   │   └── repeated.py
│   │   │       │   │   ├── compat.py
│   │   │       │   │   ├── marshal.py
│   │   │       │   │   └── rules
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── bytes.py
│   │   │       │   │       ├── dates.py
│   │   │       │   │       ├── enums.py
│   │   │       │   │       ├── field_mask.py
│   │   │       │   │       ├── message.py
│   │   │       │   │       ├── stringy_numbers.py
│   │   │       │   │       ├── struct.py
│   │   │       │   │       └── wrappers.py
│   │   │       │   ├── message.py
│   │   │       │   ├── modules.py
│   │   │       │   ├── primitives.py
│   │   │       │   ├── utils.py
│   │   │       │   └── version.py
│   │   │       ├── proto_plus-1.28.0.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   ├── licenses
│   │   │       │   │   └── LICENSE
│   │   │       │   └── top_level.txt
│   │   │       ├── protobuf-5.29.6.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── LICENSE
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   └── WHEEL
│   │   │       ├── py.py
│   │   │       ├── pyasn1
│   │   │       │   ├── __init__.py
│   │   │       │   ├── codec
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── ber
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── decoder.py
│   │   │       │   │   │   ├── encoder.py
│   │   │       │   │   │   └── eoo.py
│   │   │       │   │   ├── cer
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── decoder.py
│   │   │       │   │   │   └── encoder.py
│   │   │       │   │   ├── der
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── decoder.py
│   │   │       │   │   │   └── encoder.py
│   │   │       │   │   ├── native
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── decoder.py
│   │   │       │   │   │   └── encoder.py
│   │   │       │   │   └── streaming.py
│   │   │       │   ├── compat
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   └── integer.py
│   │   │       │   ├── debug.py
│   │   │       │   ├── error.py
│   │   │       │   └── type
│   │   │       │       ├── __init__.py
│   │   │       │       ├── base.py
│   │   │       │       ├── char.py
│   │   │       │       ├── constraint.py
│   │   │       │       ├── error.py
│   │   │       │       ├── namedtype.py
│   │   │       │       ├── namedval.py
│   │   │       │       ├── opentype.py
│   │   │       │       ├── tag.py
│   │   │       │       ├── tagmap.py
│   │   │       │       ├── univ.py
│   │   │       │       └── useful.py
│   │   │       ├── pyasn1-0.6.3.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   ├── licenses
│   │   │       │   │   └── LICENSE.rst
│   │   │       │   ├── top_level.txt
│   │   │       │   └── zip-safe
│   │   │       ├── pyasn1_modules
│   │   │       │   ├── __init__.py
│   │   │       │   ├── pem.py
│   │   │       │   ├── rfc1155.py
│   │   │       │   ├── rfc1157.py
│   │   │       │   ├── rfc1901.py
│   │   │       │   ├── rfc1902.py
│   │   │       │   ├── rfc1905.py
│   │   │       │   ├── rfc2251.py
│   │   │       │   ├── rfc2314.py
│   │   │       │   ├── rfc2315.py
│   │   │       │   ├── rfc2437.py
│   │   │       │   ├── rfc2459.py
│   │   │       │   ├── rfc2511.py
│   │   │       │   ├── rfc2560.py
│   │   │       │   ├── rfc2631.py
│   │   │       │   ├── rfc2634.py
│   │   │       │   ├── rfc2876.py
│   │   │       │   ├── rfc2985.py
│   │   │       │   ├── rfc2986.py
│   │   │       │   ├── rfc3058.py
│   │   │       │   ├── rfc3114.py
│   │   │       │   ├── rfc3125.py
│   │   │       │   ├── rfc3161.py
│   │   │       │   ├── rfc3274.py
│   │   │       │   ├── rfc3279.py
│   │   │       │   ├── rfc3280.py
│   │   │       │   ├── rfc3281.py
│   │   │       │   ├── rfc3370.py
│   │   │       │   ├── rfc3412.py
│   │   │       │   ├── rfc3414.py
│   │   │       │   ├── rfc3447.py
│   │   │       │   ├── rfc3537.py
│   │   │       │   ├── rfc3560.py
│   │   │       │   ├── rfc3565.py
│   │   │       │   ├── rfc3657.py
│   │   │       │   ├── rfc3709.py
│   │   │       │   ├── rfc3739.py
│   │   │       │   ├── rfc3770.py
│   │   │       │   ├── rfc3779.py
│   │   │       │   ├── rfc3820.py
│   │   │       │   ├── rfc3852.py
│   │   │       │   ├── rfc4010.py
│   │   │       │   ├── rfc4043.py
│   │   │       │   ├── rfc4055.py
│   │   │       │   ├── rfc4073.py
│   │   │       │   ├── rfc4108.py
│   │   │       │   ├── rfc4210.py
│   │   │       │   ├── rfc4211.py
│   │   │       │   ├── rfc4334.py
│   │   │       │   ├── rfc4357.py
│   │   │       │   ├── rfc4387.py
│   │   │       │   ├── rfc4476.py
│   │   │       │   ├── rfc4490.py
│   │   │       │   ├── rfc4491.py
│   │   │       │   ├── rfc4683.py
│   │   │       │   ├── rfc4985.py
│   │   │       │   ├── rfc5035.py
│   │   │       │   ├── rfc5083.py
│   │   │       │   ├── rfc5084.py
│   │   │       │   ├── rfc5126.py
│   │   │       │   ├── rfc5208.py
│   │   │       │   ├── rfc5275.py
│   │   │       │   ├── rfc5280.py
│   │   │       │   ├── rfc5480.py
│   │   │       │   ├── rfc5636.py
│   │   │       │   ├── rfc5639.py
│   │   │       │   ├── rfc5649.py
│   │   │       │   ├── rfc5652.py
│   │   │       │   ├── rfc5697.py
│   │   │       │   ├── rfc5751.py
│   │   │       │   ├── rfc5752.py
│   │   │       │   ├── rfc5753.py
│   │   │       │   ├── rfc5755.py
│   │   │       │   ├── rfc5913.py
│   │   │       │   ├── rfc5914.py
│   │   │       │   ├── rfc5915.py
│   │   │       │   ├── rfc5916.py
│   │   │       │   ├── rfc5917.py
│   │   │       │   ├── rfc5924.py
│   │   │       │   ├── rfc5934.py
│   │   │       │   ├── rfc5940.py
│   │   │       │   ├── rfc5958.py
│   │   │       │   ├── rfc5990.py
│   │   │       │   ├── rfc6010.py
│   │   │       │   ├── rfc6019.py
│   │   │       │   ├── rfc6031.py
│   │   │       │   ├── rfc6032.py
│   │   │       │   ├── rfc6120.py
│   │   │       │   ├── rfc6170.py
│   │   │       │   ├── rfc6187.py
│   │   │       │   ├── rfc6210.py
│   │   │       │   ├── rfc6211.py
│   │   │       │   ├── rfc6402.py
│   │   │       │   ├── rfc6482.py
│   │   │       │   ├── rfc6486.py
│   │   │       │   ├── rfc6487.py
│   │   │       │   ├── rfc6664.py
│   │   │       │   ├── rfc6955.py
│   │   │       │   ├── rfc6960.py
│   │   │       │   ├── rfc7030.py
│   │   │       │   ├── rfc7191.py
│   │   │       │   ├── rfc7229.py
│   │   │       │   ├── rfc7292.py
│   │   │       │   ├── rfc7296.py
│   │   │       │   ├── rfc7508.py
│   │   │       │   ├── rfc7585.py
│   │   │       │   ├── rfc7633.py
│   │   │       │   ├── rfc7773.py
│   │   │       │   ├── rfc7894.py
│   │   │       │   ├── rfc7906.py
│   │   │       │   ├── rfc7914.py
│   │   │       │   ├── rfc8017.py
│   │   │       │   ├── rfc8018.py
│   │   │       │   ├── rfc8103.py
│   │   │       │   ├── rfc8209.py
│   │   │       │   ├── rfc8226.py
│   │   │       │   ├── rfc8358.py
│   │   │       │   ├── rfc8360.py
│   │   │       │   ├── rfc8398.py
│   │   │       │   ├── rfc8410.py
│   │   │       │   ├── rfc8418.py
│   │   │       │   ├── rfc8419.py
│   │   │       │   ├── rfc8479.py
│   │   │       │   ├── rfc8494.py
│   │   │       │   ├── rfc8520.py
│   │   │       │   ├── rfc8619.py
│   │   │       │   ├── rfc8649.py
│   │   │       │   ├── rfc8692.py
│   │   │       │   ├── rfc8696.py
│   │   │       │   ├── rfc8702.py
│   │   │       │   ├── rfc8708.py
│   │   │       │   └── rfc8769.py
│   │   │       ├── pyasn1_modules-0.4.2.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   ├── licenses
│   │   │       │   │   └── LICENSE.txt
│   │   │       │   ├── top_level.txt
│   │   │       │   └── zip-safe
│   │   │       ├── pycparser
│   │   │       │   ├── __init__.py
│   │   │       │   ├── _ast_gen.py
│   │   │       │   ├── _c_ast.cfg
│   │   │       │   ├── ast_transforms.py
│   │   │       │   ├── c_ast.py
│   │   │       │   ├── c_generator.py
│   │   │       │   ├── c_lexer.py
│   │   │       │   └── c_parser.py
│   │   │       ├── pycparser-3.0.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   ├── licenses
│   │   │       │   │   └── LICENSE
│   │   │       │   └── top_level.txt
│   │   │       ├── pydantic
│   │   │       │   ├── __init__.py
│   │   │       │   ├── _internal
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _config.py
│   │   │       │   │   ├── _core_metadata.py
│   │   │       │   │   ├── _core_utils.py
│   │   │       │   │   ├── _dataclasses.py
│   │   │       │   │   ├── _decorators.py
│   │   │       │   │   ├── _decorators_v1.py
│   │   │       │   │   ├── _discriminated_union.py
│   │   │       │   │   ├── _docs_extraction.py
│   │   │       │   │   ├── _fields.py
│   │   │       │   │   ├── _forward_ref.py
│   │   │       │   │   ├── _generate_schema.py
│   │   │       │   │   ├── _generics.py
│   │   │       │   │   ├── _git.py
│   │   │       │   │   ├── _import_utils.py
│   │   │       │   │   ├── _internal_dataclass.py
│   │   │       │   │   ├── _known_annotated_metadata.py
│   │   │       │   │   ├── _mock_val_ser.py
│   │   │       │   │   ├── _model_construction.py
│   │   │       │   │   ├── _namespace_utils.py
│   │   │       │   │   ├── _repr.py
│   │   │       │   │   ├── _schema_gather.py
│   │   │       │   │   ├── _schema_generation_shared.py
│   │   │       │   │   ├── _serializers.py
│   │   │       │   │   ├── _signature.py
│   │   │       │   │   ├── _typing_extra.py
│   │   │       │   │   ├── _utils.py
│   │   │       │   │   ├── _validate_call.py
│   │   │       │   │   └── _validators.py
│   │   │       │   ├── _migration.py
│   │   │       │   ├── alias_generators.py
│   │   │       │   ├── aliases.py
│   │   │       │   ├── annotated_handlers.py
│   │   │       │   ├── class_validators.py
│   │   │       │   ├── color.py
│   │   │       │   ├── config.py
│   │   │       │   ├── dataclasses.py
│   │   │       │   ├── datetime_parse.py
│   │   │       │   ├── decorator.py
│   │   │       │   ├── deprecated
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── class_validators.py
│   │   │       │   │   ├── config.py
│   │   │       │   │   ├── copy_internals.py
│   │   │       │   │   ├── decorator.py
│   │   │       │   │   ├── json.py
│   │   │       │   │   ├── parse.py
│   │   │       │   │   └── tools.py
│   │   │       │   ├── env_settings.py
│   │   │       │   ├── error_wrappers.py
│   │   │       │   ├── errors.py
│   │   │       │   ├── experimental
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── arguments_schema.py
│   │   │       │   │   └── pipeline.py
│   │   │       │   ├── fields.py
│   │   │       │   ├── functional_serializers.py
│   │   │       │   ├── functional_validators.py
│   │   │       │   ├── generics.py
│   │   │       │   ├── json.py
│   │   │       │   ├── json_schema.py
│   │   │       │   ├── main.py
│   │   │       │   ├── mypy.py
│   │   │       │   ├── networks.py
│   │   │       │   ├── parse.py
│   │   │       │   ├── plugin
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _loader.py
│   │   │       │   │   └── _schema_validator.py
│   │   │       │   ├── py.typed
│   │   │       │   ├── root_model.py
│   │   │       │   ├── schema.py
│   │   │       │   ├── tools.py
│   │   │       │   ├── type_adapter.py
│   │   │       │   ├── types.py
│   │   │       │   ├── typing.py
│   │   │       │   ├── utils.py
│   │   │       │   ├── v1
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _hypothesis_plugin.py
│   │   │       │   │   ├── annotated_types.py
│   │   │       │   │   ├── class_validators.py
│   │   │       │   │   ├── color.py
│   │   │       │   │   ├── config.py
│   │   │       │   │   ├── dataclasses.py
│   │   │       │   │   ├── datetime_parse.py
│   │   │       │   │   ├── decorator.py
│   │   │       │   │   ├── env_settings.py
│   │   │       │   │   ├── error_wrappers.py
│   │   │       │   │   ├── errors.py
│   │   │       │   │   ├── fields.py
│   │   │       │   │   ├── generics.py
│   │   │       │   │   ├── json.py
│   │   │       │   │   ├── main.py
│   │   │       │   │   ├── mypy.py
│   │   │       │   │   ├── networks.py
│   │   │       │   │   ├── parse.py
│   │   │       │   │   ├── py.typed
│   │   │       │   │   ├── schema.py
│   │   │       │   │   ├── tools.py
│   │   │       │   │   ├── types.py
│   │   │       │   │   ├── typing.py
│   │   │       │   │   ├── utils.py
│   │   │       │   │   ├── validators.py
│   │   │       │   │   └── version.py
│   │   │       │   ├── validate_call_decorator.py
│   │   │       │   ├── validators.py
│   │   │       │   ├── version.py
│   │   │       │   └── warnings.py
│   │   │       ├── pydantic-2.11.10.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   └── licenses
│   │   │       │       └── LICENSE
│   │   │       ├── pydantic_core
│   │   │       │   ├── __init__.py
│   │   │       │   ├── _pydantic_core.cp311-win_amd64.pyd
│   │   │       │   ├── _pydantic_core.pyi
│   │   │       │   ├── core_schema.py
│   │   │       │   └── py.typed
│   │   │       ├── pydantic_core-2.33.2.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   └── licenses
│   │   │       │       └── LICENSE
│   │   │       ├── pygments
│   │   │       │   ├── __init__.py
│   │   │       │   ├── __main__.py
│   │   │       │   ├── cmdline.py
│   │   │       │   ├── console.py
│   │   │       │   ├── filter.py
│   │   │       │   ├── filters
│   │   │       │   │   └── __init__.py
│   │   │       │   ├── formatter.py
│   │   │       │   ├── formatters
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _mapping.py
│   │   │       │   │   ├── bbcode.py
│   │   │       │   │   ├── groff.py
│   │   │       │   │   ├── html.py
│   │   │       │   │   ├── img.py
│   │   │       │   │   ├── irc.py
│   │   │       │   │   ├── latex.py
│   │   │       │   │   ├── other.py
│   │   │       │   │   ├── pangomarkup.py
│   │   │       │   │   ├── rtf.py
│   │   │       │   │   ├── svg.py
│   │   │       │   │   ├── terminal.py
│   │   │       │   │   └── terminal256.py
│   │   │       │   ├── lexer.py
│   │   │       │   ├── lexers
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _ada_builtins.py
│   │   │       │   │   ├── _asy_builtins.py
│   │   │       │   │   ├── _cl_builtins.py
│   │   │       │   │   ├── _cocoa_builtins.py
│   │   │       │   │   ├── _csound_builtins.py
│   │   │       │   │   ├── _css_builtins.py
│   │   │       │   │   ├── _googlesql_builtins.py
│   │   │       │   │   ├── _julia_builtins.py
│   │   │       │   │   ├── _lasso_builtins.py
│   │   │       │   │   ├── _lilypond_builtins.py
│   │   │       │   │   ├── _lua_builtins.py
│   │   │       │   │   ├── _luau_builtins.py
│   │   │       │   │   ├── _mapping.py
│   │   │       │   │   ├── _mql_builtins.py
│   │   │       │   │   ├── _mysql_builtins.py
│   │   │       │   │   ├── _openedge_builtins.py
│   │   │       │   │   ├── _php_builtins.py
│   │   │       │   │   ├── _postgres_builtins.py
│   │   │       │   │   ├── _qlik_builtins.py
│   │   │       │   │   ├── _scheme_builtins.py
│   │   │       │   │   ├── _scilab_builtins.py
│   │   │       │   │   ├── _sourcemod_builtins.py
│   │   │       │   │   ├── _sql_builtins.py
│   │   │       │   │   ├── _stan_builtins.py
│   │   │       │   │   ├── _stata_builtins.py
│   │   │       │   │   ├── _tsql_builtins.py
│   │   │       │   │   ├── _usd_builtins.py
│   │   │       │   │   ├── _vbscript_builtins.py
│   │   │       │   │   ├── _vim_builtins.py
│   │   │       │   │   ├── actionscript.py
│   │   │       │   │   ├── ada.py
│   │   │       │   │   ├── agile.py
│   │   │       │   │   ├── algebra.py
│   │   │       │   │   ├── ambient.py
│   │   │       │   │   ├── amdgpu.py
│   │   │       │   │   ├── ampl.py
│   │   │       │   │   ├── apdlexer.py
│   │   │       │   │   ├── apl.py
│   │   │       │   │   ├── archetype.py
│   │   │       │   │   ├── arrow.py
│   │   │       │   │   ├── arturo.py
│   │   │       │   │   ├── asc.py
│   │   │       │   │   ├── asm.py
│   │   │       │   │   ├── asn1.py
│   │   │       │   │   ├── automation.py
│   │   │       │   │   ├── bare.py
│   │   │       │   │   ├── basic.py
│   │   │       │   │   ├── bdd.py
│   │   │       │   │   ├── berry.py
│   │   │       │   │   ├── bibtex.py
│   │   │       │   │   ├── blueprint.py
│   │   │       │   │   ├── boa.py
│   │   │       │   │   ├── bqn.py
│   │   │       │   │   ├── business.py
│   │   │       │   │   ├── c_cpp.py
│   │   │       │   │   ├── c_like.py
│   │   │       │   │   ├── capnproto.py
│   │   │       │   │   ├── carbon.py
│   │   │       │   │   ├── cddl.py
│   │   │       │   │   ├── chapel.py
│   │   │       │   │   ├── clean.py
│   │   │       │   │   ├── codeql.py
│   │   │       │   │   ├── comal.py
│   │   │       │   │   ├── compiled.py
│   │   │       │   │   ├── configs.py
│   │   │       │   │   ├── console.py
│   │   │       │   │   ├── cplint.py
│   │   │       │   │   ├── crystal.py
│   │   │       │   │   ├── csound.py
│   │   │       │   │   ├── css.py
│   │   │       │   │   ├── d.py
│   │   │       │   │   ├── dalvik.py
│   │   │       │   │   ├── data.py
│   │   │       │   │   ├── dax.py
│   │   │       │   │   ├── devicetree.py
│   │   │       │   │   ├── diff.py
│   │   │       │   │   ├── dns.py
│   │   │       │   │   ├── dotnet.py
│   │   │       │   │   ├── dsls.py
│   │   │       │   │   ├── dylan.py
│   │   │       │   │   ├── ecl.py
│   │   │       │   │   ├── eiffel.py
│   │   │       │   │   ├── elm.py
│   │   │       │   │   ├── elpi.py
│   │   │       │   │   ├── email.py
│   │   │       │   │   ├── erlang.py
│   │   │       │   │   ├── esoteric.py
│   │   │       │   │   ├── ezhil.py
│   │   │       │   │   ├── factor.py
│   │   │       │   │   ├── fantom.py
│   │   │       │   │   ├── felix.py
│   │   │       │   │   ├── fift.py
│   │   │       │   │   ├── floscript.py
│   │   │       │   │   ├── forth.py
│   │   │       │   │   ├── fortran.py
│   │   │       │   │   ├── foxpro.py
│   │   │       │   │   ├── freefem.py
│   │   │       │   │   ├── func.py
│   │   │       │   │   ├── functional.py
│   │   │       │   │   ├── futhark.py
│   │   │       │   │   ├── gcodelexer.py
│   │   │       │   │   ├── gdscript.py
│   │   │       │   │   ├── gleam.py
│   │   │       │   │   ├── go.py
│   │   │       │   │   ├── grammar_notation.py
│   │   │       │   │   ├── graph.py
│   │   │       │   │   ├── graphics.py
│   │   │       │   │   ├── graphql.py
│   │   │       │   │   ├── graphviz.py
│   │   │       │   │   ├── gsql.py
│   │   │       │   │   ├── hare.py
│   │   │       │   │   ├── haskell.py
│   │   │       │   │   ├── haxe.py
│   │   │       │   │   ├── hdl.py
│   │   │       │   │   ├── hexdump.py
│   │   │       │   │   ├── html.py
│   │   │       │   │   ├── idl.py
│   │   │       │   │   ├── igor.py
│   │   │       │   │   ├── inferno.py
│   │   │       │   │   ├── installers.py
│   │   │       │   │   ├── int_fiction.py
│   │   │       │   │   ├── iolang.py
│   │   │       │   │   ├── j.py
│   │   │       │   │   ├── javascript.py
│   │   │       │   │   ├── jmespath.py
│   │   │       │   │   ├── jslt.py
│   │   │       │   │   ├── json5.py
│   │   │       │   │   ├── jsonnet.py
│   │   │       │   │   ├── jsx.py
│   │   │       │   │   ├── julia.py
│   │   │       │   │   ├── jvm.py
│   │   │       │   │   ├── kuin.py
│   │   │       │   │   ├── kusto.py
│   │   │       │   │   ├── ldap.py
│   │   │       │   │   ├── lean.py
│   │   │       │   │   ├── lilypond.py
│   │   │       │   │   ├── lisp.py
│   │   │       │   │   ├── macaulay2.py
│   │   │       │   │   ├── make.py
│   │   │       │   │   ├── maple.py
│   │   │       │   │   ├── markup.py
│   │   │       │   │   ├── math.py
│   │   │       │   │   ├── matlab.py
│   │   │       │   │   ├── maxima.py
│   │   │       │   │   ├── meson.py
│   │   │       │   │   ├── mime.py
│   │   │       │   │   ├── minecraft.py
│   │   │       │   │   ├── mips.py
│   │   │       │   │   ├── ml.py
│   │   │       │   │   ├── modeling.py
│   │   │       │   │   ├── modula2.py
│   │   │       │   │   ├── mojo.py
│   │   │       │   │   ├── monte.py
│   │   │       │   │   ├── mosel.py
│   │   │       │   │   ├── ncl.py
│   │   │       │   │   ├── nimrod.py
│   │   │       │   │   ├── nit.py
│   │   │       │   │   ├── nix.py
│   │   │       │   │   ├── numbair.py
│   │   │       │   │   ├── oberon.py
│   │   │       │   │   ├── objective.py
│   │   │       │   │   ├── ooc.py
│   │   │       │   │   ├── openscad.py
│   │   │       │   │   ├── other.py
│   │   │       │   │   ├── parasail.py
│   │   │       │   │   ├── parsers.py
│   │   │       │   │   ├── pascal.py
│   │   │       │   │   ├── pawn.py
│   │   │       │   │   ├── pddl.py
│   │   │       │   │   ├── perl.py
│   │   │       │   │   ├── phix.py
│   │   │       │   │   ├── php.py
│   │   │       │   │   ├── pointless.py
│   │   │       │   │   ├── pony.py
│   │   │       │   │   ├── praat.py
│   │   │       │   │   ├── procfile.py
│   │   │       │   │   ├── prolog.py
│   │   │       │   │   ├── promql.py
│   │   │       │   │   ├── prql.py
│   │   │       │   │   ├── ptx.py
│   │   │       │   │   ├── python.py
│   │   │       │   │   ├── q.py
│   │   │       │   │   ├── qlik.py
│   │   │       │   │   ├── qvt.py
│   │   │       │   │   ├── r.py
│   │   │       │   │   ├── rdf.py
│   │   │       │   │   ├── rebol.py
│   │   │       │   │   ├── rego.py
│   │   │       │   │   ├── rell.py
│   │   │       │   │   ├── resource.py
│   │   │       │   │   ├── ride.py
│   │   │       │   │   ├── rita.py
│   │   │       │   │   ├── rnc.py
│   │   │       │   │   ├── roboconf.py
│   │   │       │   │   ├── robotframework.py
│   │   │       │   │   ├── ruby.py
│   │   │       │   │   ├── rust.py
│   │   │       │   │   ├── sas.py
│   │   │       │   │   ├── savi.py
│   │   │       │   │   ├── scdoc.py
│   │   │       │   │   ├── scripting.py
│   │   │       │   │   ├── sgf.py
│   │   │       │   │   ├── shell.py
│   │   │       │   │   ├── sieve.py
│   │   │       │   │   ├── slash.py
│   │   │       │   │   ├── smalltalk.py
│   │   │       │   │   ├── smithy.py
│   │   │       │   │   ├── smv.py
│   │   │       │   │   ├── snobol.py
│   │   │       │   │   ├── solidity.py
│   │   │       │   │   ├── soong.py
│   │   │       │   │   ├── sophia.py
│   │   │       │   │   ├── special.py
│   │   │       │   │   ├── spice.py
│   │   │       │   │   ├── sql.py
│   │   │       │   │   ├── srcinfo.py
│   │   │       │   │   ├── stata.py
│   │   │       │   │   ├── supercollider.py
│   │   │       │   │   ├── tablegen.py
│   │   │       │   │   ├── tact.py
│   │   │       │   │   ├── tal.py
│   │   │       │   │   ├── tcl.py
│   │   │       │   │   ├── teal.py
│   │   │       │   │   ├── templates.py
│   │   │       │   │   ├── teraterm.py
│   │   │       │   │   ├── testing.py
│   │   │       │   │   ├── text.py
│   │   │       │   │   ├── textedit.py
│   │   │       │   │   ├── textfmts.py
│   │   │       │   │   ├── theorem.py
│   │   │       │   │   ├── thingsdb.py
│   │   │       │   │   ├── tlb.py
│   │   │       │   │   ├── tls.py
│   │   │       │   │   ├── tnt.py
│   │   │       │   │   ├── trafficscript.py
│   │   │       │   │   ├── typoscript.py
│   │   │       │   │   ├── typst.py
│   │   │       │   │   ├── ul4.py
│   │   │       │   │   ├── unicon.py
│   │   │       │   │   ├── urbi.py
│   │   │       │   │   ├── usd.py
│   │   │       │   │   ├── varnish.py
│   │   │       │   │   ├── verification.py
│   │   │       │   │   ├── verifpal.py
│   │   │       │   │   ├── vip.py
│   │   │       │   │   ├── vyper.py
│   │   │       │   │   ├── web.py
│   │   │       │   │   ├── webassembly.py
│   │   │       │   │   ├── webidl.py
│   │   │       │   │   ├── webmisc.py
│   │   │       │   │   ├── wgsl.py
│   │   │       │   │   ├── whiley.py
│   │   │       │   │   ├── wowtoc.py
│   │   │       │   │   ├── wren.py
│   │   │       │   │   ├── x10.py
│   │   │       │   │   ├── xorg.py
│   │   │       │   │   ├── yang.py
│   │   │       │   │   ├── yara.py
│   │   │       │   │   └── zig.py
│   │   │       │   ├── modeline.py
│   │   │       │   ├── plugin.py
│   │   │       │   ├── regexopt.py
│   │   │       │   ├── scanner.py
│   │   │       │   ├── sphinxext.py
│   │   │       │   ├── style.py
│   │   │       │   ├── styles
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _mapping.py
│   │   │       │   │   ├── abap.py
│   │   │       │   │   ├── algol.py
│   │   │       │   │   ├── algol_nu.py
│   │   │       │   │   ├── arduino.py
│   │   │       │   │   ├── autumn.py
│   │   │       │   │   ├── borland.py
│   │   │       │   │   ├── bw.py
│   │   │       │   │   ├── coffee.py
│   │   │       │   │   ├── colorful.py
│   │   │       │   │   ├── default.py
│   │   │       │   │   ├── dracula.py
│   │   │       │   │   ├── emacs.py
│   │   │       │   │   ├── friendly.py
│   │   │       │   │   ├── friendly_grayscale.py
│   │   │       │   │   ├── fruity.py
│   │   │       │   │   ├── gh_dark.py
│   │   │       │   │   ├── gruvbox.py
│   │   │       │   │   ├── igor.py
│   │   │       │   │   ├── inkpot.py
│   │   │       │   │   ├── lightbulb.py
│   │   │       │   │   ├── lilypond.py
│   │   │       │   │   ├── lovelace.py
│   │   │       │   │   ├── manni.py
│   │   │       │   │   ├── material.py
│   │   │       │   │   ├── monokai.py
│   │   │       │   │   ├── murphy.py
│   │   │       │   │   ├── native.py
│   │   │       │   │   ├── nord.py
│   │   │       │   │   ├── onedark.py
│   │   │       │   │   ├── paraiso_dark.py
│   │   │       │   │   ├── paraiso_light.py
│   │   │       │   │   ├── pastie.py
│   │   │       │   │   ├── perldoc.py
│   │   │       │   │   ├── rainbow_dash.py
│   │   │       │   │   ├── rrt.py
│   │   │       │   │   ├── sas.py
│   │   │       │   │   ├── solarized.py
│   │   │       │   │   ├── staroffice.py
│   │   │       │   │   ├── stata_dark.py
│   │   │       │   │   ├── stata_light.py
│   │   │       │   │   ├── tango.py
│   │   │       │   │   ├── trac.py
│   │   │       │   │   ├── vim.py
│   │   │       │   │   ├── vs.py
│   │   │       │   │   ├── xcode.py
│   │   │       │   │   └── zenburn.py
│   │   │       │   ├── token.py
│   │   │       │   ├── unistring.py
│   │   │       │   └── util.py
│   │   │       ├── pygments-2.20.0.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   ├── entry_points.txt
│   │   │       │   └── licenses
│   │   │       │       ├── AUTHORS
│   │   │       │       └── LICENSE
│   │   │       ├── pymupdf
│   │   │       │   ├── __init__.py
│   │   │       │   ├── __main__.py
│   │   │       │   ├── _apply_pages.py
│   │   │       │   ├── _build.py
│   │   │       │   ├── _extra.cp311-win_amd64.pyd
│   │   │       │   ├── _mupdf.pyd
│   │   │       │   ├── extra.py
│   │   │       │   ├── mupdf-devel
│   │   │       │   │   ├── include
│   │   │       │   │   │   └── mupdf
│   │   │       │   │   │       ├── fitz
│   │   │       │   │   │       │   ├── archive.h
│   │   │       │   │   │       │   ├── band-writer.h
│   │   │       │   │   │       │   ├── bidi.h
│   │   │       │   │   │       │   ├── bitmap.h
│   │   │       │   │   │       │   ├── buffer.h
│   │   │       │   │   │       │   ├── color.h
│   │   │       │   │   │       │   ├── compress.h
│   │   │       │   │   │       │   ├── compressed-buffer.h
│   │   │       │   │   │       │   ├── config.h
│   │   │       │   │   │       │   ├── context.h
│   │   │       │   │   │       │   ├── crypt.h
│   │   │       │   │   │       │   ├── device.h
│   │   │       │   │   │       │   ├── display-list.h
│   │   │       │   │   │       │   ├── document.h
│   │   │       │   │   │       │   ├── export.h
│   │   │       │   │   │       │   ├── filter.h
│   │   │       │   │   │       │   ├── font.h
│   │   │       │   │   │       │   ├── geometry.h
│   │   │       │   │   │       │   ├── getopt.h
│   │   │       │   │   │       │   ├── glyph-cache.h
│   │   │       │   │   │       │   ├── glyph.h
│   │   │       │   │   │       │   ├── hash.h
│   │   │       │   │   │       │   ├── heap-imp.h
│   │   │       │   │   │       │   ├── heap.h
│   │   │       │   │   │       │   ├── image.h
│   │   │       │   │   │       │   ├── link.h
│   │   │       │   │   │       │   ├── log.h
│   │   │       │   │   │       │   ├── outline.h
│   │   │       │   │   │       │   ├── output-svg.h
│   │   │       │   │   │       │   ├── output.h
│   │   │       │   │   │       │   ├── path.h
│   │   │       │   │   │       │   ├── pixmap.h
│   │   │       │   │   │       │   ├── pool.h
│   │   │       │   │   │       │   ├── separation.h
│   │   │       │   │   │       │   ├── shade.h
│   │   │       │   │   │       │   ├── store.h
│   │   │       │   │   │       │   ├── story-writer.h
│   │   │       │   │   │       │   ├── story.h
│   │   │       │   │   │       │   ├── stream.h
│   │   │       │   │   │       │   ├── string-util.h
│   │   │       │   │   │       │   ├── structured-text.h
│   │   │       │   │   │       │   ├── system.h
│   │   │       │   │   │       │   ├── text.h
│   │   │       │   │   │       │   ├── track-usage.h
│   │   │       │   │   │       │   ├── transition.h
│   │   │       │   │   │       │   ├── tree.h
│   │   │       │   │   │       │   ├── types.h
│   │   │       │   │   │       │   ├── util.h
│   │   │       │   │   │       │   ├── version.h
│   │   │       │   │   │       │   ├── write-pixmap.h
│   │   │       │   │   │       │   ├── writer.h
│   │   │       │   │   │       │   └── xml.h
│   │   │       │   │   │       ├── fitz.h
│   │   │       │   │   │       ├── helpers
│   │   │       │   │   │       │   ├── mu-office-lib.h
│   │   │       │   │   │       │   ├── mu-threads.h
│   │   │       │   │   │       │   └── pkcs7-openssl.h
│   │   │       │   │   │       ├── html.h
│   │   │       │   │   │       ├── memento.h
│   │   │       │   │   │       ├── pdf
│   │   │       │   │   │       │   ├── annot.h
│   │   │       │   │   │       │   ├── clean.h
│   │   │       │   │   │       │   ├── cmap.h
│   │   │       │   │   │       │   ├── crypt.h
│   │   │       │   │   │       │   ├── document.h
│   │   │       │   │   │       │   ├── event.h
│   │   │       │   │   │       │   ├── font.h
│   │   │       │   │   │       │   ├── form.h
│   │   │       │   │   │       │   ├── image-rewriter.h
│   │   │       │   │   │       │   ├── interpret.h
│   │   │       │   │   │       │   ├── javascript.h
│   │   │       │   │   │       │   ├── name-table.h
│   │   │       │   │   │       │   ├── object.h
│   │   │       │   │   │       │   ├── page.h
│   │   │       │   │   │       │   ├── parse.h
│   │   │       │   │   │       │   ├── resource.h
│   │   │       │   │   │       │   └── xref.h
│   │   │       │   │   │       ├── pdf.h
│   │   │       │   │   │       └── ucdn.h
│   │   │       │   │   └── lib
│   │   │       │   │       └── mupdfcpp64.lib
│   │   │       │   ├── mupdf.py
│   │   │       │   ├── mupdfcpp64.dll
│   │   │       │   ├── pymupdf.py
│   │   │       │   ├── table.py
│   │   │       │   └── utils.py
│   │   │       ├── pyparsing
│   │   │       │   ├── __init__.py
│   │   │       │   ├── actions.py
│   │   │       │   ├── ai
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── best_practices.md
│   │   │       │   │   └── show_best_practices
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       └── __main__.py
│   │   │       │   ├── common.py
│   │   │       │   ├── core.py
│   │   │       │   ├── diagram
│   │   │       │   │   └── __init__.py
│   │   │       │   ├── exceptions.py
│   │   │       │   ├── helpers.py
│   │   │       │   ├── py.typed
│   │   │       │   ├── results.py
│   │   │       │   ├── testing.py
│   │   │       │   ├── tools
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   └── cvt_pyparsing_pep8_names.py
│   │   │       │   ├── unicode.py
│   │   │       │   ├── util.py
│   │   │       │   └── warnings.py
│   │   │       ├── pyparsing-3.3.2.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   └── licenses
│   │   │       │       └── LICENSE
│   │   │       ├── pypdf2-3.0.1.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── LICENSE
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── REQUESTED
│   │   │       │   └── WHEEL
│   │   │       ├── pyproject_hooks
│   │   │       │   ├── __init__.py
│   │   │       │   ├── _impl.py
│   │   │       │   ├── _in_process
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   └── _in_process.py
│   │   │       │   └── py.typed
│   │   │       ├── pyproject_hooks-1.2.0.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── LICENSE
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   └── WHEEL
│   │   │       ├── pytest
│   │   │       │   ├── __init__.py
│   │   │       │   ├── __main__.py
│   │   │       │   └── py.typed
│   │   │       ├── pytest-9.0.3.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── REQUESTED
│   │   │       │   ├── WHEEL
│   │   │       │   ├── entry_points.txt
│   │   │       │   ├── licenses
│   │   │       │   │   └── LICENSE
│   │   │       │   └── top_level.txt
│   │   │       ├── python_dotenv-1.0.1.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── LICENSE
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── REQUESTED
│   │   │       │   ├── WHEEL
│   │   │       │   ├── entry_points.txt
│   │   │       │   └── top_level.txt
│   │   │       ├── python_jose-3.3.0.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── LICENSE
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── REQUESTED
│   │   │       │   ├── WHEEL
│   │   │       │   └── top_level.txt
│   │   │       ├── python_multipart-0.0.9.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── REQUESTED
│   │   │       │   ├── WHEEL
│   │   │       │   └── licenses
│   │   │       │       └── LICENSE.txt
│   │   │       ├── requests
│   │   │       │   ├── __init__.py
│   │   │       │   ├── __version__.py
│   │   │       │   ├── _internal_utils.py
│   │   │       │   ├── adapters.py
│   │   │       │   ├── api.py
│   │   │       │   ├── auth.py
│   │   │       │   ├── certs.py
│   │   │       │   ├── compat.py
│   │   │       │   ├── cookies.py
│   │   │       │   ├── exceptions.py
│   │   │       │   ├── help.py
│   │   │       │   ├── hooks.py
│   │   │       │   ├── models.py
│   │   │       │   ├── packages.py
│   │   │       │   ├── sessions.py
│   │   │       │   ├── status_codes.py
│   │   │       │   ├── structures.py
│   │   │       │   └── utils.py
│   │   │       ├── requests-2.31.0.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── LICENSE
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── REQUESTED
│   │   │       │   ├── WHEEL
│   │   │       │   └── top_level.txt
│   │   │       ├── rsa
│   │   │       │   ├── __init__.py
│   │   │       │   ├── asn1.py
│   │   │       │   ├── cli.py
│   │   │       │   ├── common.py
│   │   │       │   ├── core.py
│   │   │       │   ├── key.py
│   │   │       │   ├── parallel.py
│   │   │       │   ├── pem.py
│   │   │       │   ├── pkcs1.py
│   │   │       │   ├── pkcs1_v2.py
│   │   │       │   ├── prime.py
│   │   │       │   ├── py.typed
│   │   │       │   ├── randnum.py
│   │   │       │   ├── transform.py
│   │   │       │   └── util.py
│   │   │       ├── rsa-4.9.1.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── LICENSE
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   └── entry_points.txt
│   │   │       ├── scikit_learn-1.3.2.dist-info
│   │   │       │   ├── COPYING
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── REQUESTED
│   │   │       │   ├── WHEEL
│   │   │       │   └── top_level.txt
│   │   │       ├── scipy
│   │   │       │   ├── __config__.py
│   │   │       │   ├── __init__.py
│   │   │       │   ├── _distributor_init.py
│   │   │       │   ├── _lib
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _bunch.py
│   │   │       │   │   ├── _ccallback.py
│   │   │       │   │   ├── _ccallback_c.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _ccallback_c.cp311-win_amd64.pyd
│   │   │       │   │   ├── _disjoint_set.py
│   │   │       │   │   ├── _docscrape.py
│   │   │       │   │   ├── _finite_differences.py
│   │   │       │   │   ├── _fpumode.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _fpumode.cp311-win_amd64.pyd
│   │   │       │   │   ├── _gcutils.py
│   │   │       │   │   ├── _pep440.py
│   │   │       │   │   ├── _test_ccallback.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _test_ccallback.cp311-win_amd64.pyd
│   │   │       │   │   ├── _test_deprecation_call.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _test_deprecation_call.cp311-win_amd64.pyd
│   │   │       │   │   ├── _test_deprecation_def.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _test_deprecation_def.cp311-win_amd64.pyd
│   │   │       │   │   ├── _testutils.py
│   │   │       │   │   ├── _threadsafety.py
│   │   │       │   │   ├── _tmpdirs.py
│   │   │       │   │   ├── _uarray
│   │   │       │   │   │   ├── LICENSE
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _backend.py
│   │   │       │   │   │   ├── _uarray.cp311-win_amd64.dll.a
│   │   │       │   │   │   └── _uarray.cp311-win_amd64.pyd
│   │   │       │   │   ├── _util.py
│   │   │       │   │   ├── decorator.py
│   │   │       │   │   ├── deprecation.py
│   │   │       │   │   ├── doccer.py
│   │   │       │   │   ├── messagestream.cp311-win_amd64.dll.a
│   │   │       │   │   ├── messagestream.cp311-win_amd64.pyd
│   │   │       │   │   ├── tests
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── test__gcutils.py
│   │   │       │   │   │   ├── test__pep440.py
│   │   │       │   │   │   ├── test__testutils.py
│   │   │       │   │   │   ├── test__threadsafety.py
│   │   │       │   │   │   ├── test__util.py
│   │   │       │   │   │   ├── test_bunch.py
│   │   │       │   │   │   ├── test_ccallback.py
│   │   │       │   │   │   ├── test_deprecation.py
│   │   │       │   │   │   ├── test_import_cycles.py
│   │   │       │   │   │   ├── test_public_api.py
│   │   │       │   │   │   ├── test_scipy_version.py
│   │   │       │   │   │   ├── test_tmpdirs.py
│   │   │       │   │   │   └── test_warnings.py
│   │   │       │   │   └── uarray.py
│   │   │       │   ├── cluster
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _hierarchy.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _hierarchy.cp311-win_amd64.pyd
│   │   │       │   │   ├── _optimal_leaf_ordering.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _optimal_leaf_ordering.cp311-win_amd64.pyd
│   │   │       │   │   ├── _vq.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _vq.cp311-win_amd64.pyd
│   │   │       │   │   ├── hierarchy.py
│   │   │       │   │   ├── tests
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── hierarchy_test_data.py
│   │   │       │   │   │   ├── test_disjoint_set.py
│   │   │       │   │   │   ├── test_hierarchy.py
│   │   │       │   │   │   └── test_vq.py
│   │   │       │   │   └── vq.py
│   │   │       │   ├── conftest.py
│   │   │       │   ├── constants
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _codata.py
│   │   │       │   │   ├── _constants.py
│   │   │       │   │   ├── codata.py
│   │   │       │   │   ├── constants.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── test_codata.py
│   │   │       │   │       └── test_constants.py
│   │   │       │   ├── datasets
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _download_all.py
│   │   │       │   │   ├── _fetchers.py
│   │   │       │   │   ├── _registry.py
│   │   │       │   │   ├── _utils.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       └── test_data.py
│   │   │       │   ├── fft
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _backend.py
│   │   │       │   │   ├── _basic.py
│   │   │       │   │   ├── _debug_backends.py
│   │   │       │   │   ├── _fftlog.py
│   │   │       │   │   ├── _fftlog_multimethods.py
│   │   │       │   │   ├── _helper.py
│   │   │       │   │   ├── _pocketfft
│   │   │       │   │   │   ├── LICENSE.md
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── basic.py
│   │   │       │   │   │   ├── helper.py
│   │   │       │   │   │   ├── pypocketfft.cp311-win_amd64.dll.a
│   │   │       │   │   │   ├── pypocketfft.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── realtransforms.py
│   │   │       │   │   │   └── tests
│   │   │       │   │   │       ├── __init__.py
│   │   │       │   │   │       ├── test_basic.py
│   │   │       │   │   │       └── test_real_transforms.py
│   │   │       │   │   ├── _realtransforms.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── mock_backend.py
│   │   │       │   │       ├── test_backend.py
│   │   │       │   │       ├── test_fft_function.py
│   │   │       │   │       ├── test_fftlog.py
│   │   │       │   │       ├── test_helper.py
│   │   │       │   │       ├── test_multithreading.py
│   │   │       │   │       ├── test_numpy.py
│   │   │       │   │       └── test_real_transforms.py
│   │   │       │   ├── fftpack
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _basic.py
│   │   │       │   │   ├── _helper.py
│   │   │       │   │   ├── _pseudo_diffs.py
│   │   │       │   │   ├── _realtransforms.py
│   │   │       │   │   ├── basic.py
│   │   │       │   │   ├── convolve.cp311-win_amd64.dll.a
│   │   │       │   │   ├── convolve.cp311-win_amd64.pyd
│   │   │       │   │   ├── helper.py
│   │   │       │   │   ├── pseudo_diffs.py
│   │   │       │   │   ├── realtransforms.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── fftw_double_ref.npz
│   │   │       │   │       ├── fftw_longdouble_ref.npz
│   │   │       │   │       ├── fftw_single_ref.npz
│   │   │       │   │       ├── test.npz
│   │   │       │   │       ├── test_basic.py
│   │   │       │   │       ├── test_helper.py
│   │   │       │   │       ├── test_import.py
│   │   │       │   │       ├── test_pseudo_diffs.py
│   │   │       │   │       └── test_real_transforms.py
│   │   │       │   ├── integrate
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _bvp.py
│   │   │       │   │   ├── _dop.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _dop.cp311-win_amd64.pyd
│   │   │       │   │   ├── _ivp
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── base.py
│   │   │       │   │   │   ├── bdf.py
│   │   │       │   │   │   ├── common.py
│   │   │       │   │   │   ├── dop853_coefficients.py
│   │   │       │   │   │   ├── ivp.py
│   │   │       │   │   │   ├── lsoda.py
│   │   │       │   │   │   ├── radau.py
│   │   │       │   │   │   ├── rk.py
│   │   │       │   │   │   └── tests
│   │   │       │   │   │       ├── __init__.py
│   │   │       │   │   │       ├── test_ivp.py
│   │   │       │   │   │       └── test_rk.py
│   │   │       │   │   ├── _lsoda.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _lsoda.cp311-win_amd64.pyd
│   │   │       │   │   ├── _ode.py
│   │   │       │   │   ├── _odepack.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _odepack.cp311-win_amd64.pyd
│   │   │       │   │   ├── _odepack_py.py
│   │   │       │   │   ├── _quad_vec.py
│   │   │       │   │   ├── _quadpack.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _quadpack.cp311-win_amd64.pyd
│   │   │       │   │   ├── _quadpack_py.py
│   │   │       │   │   ├── _quadrature.py
│   │   │       │   │   ├── _test_multivariate.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _test_multivariate.cp311-win_amd64.pyd
│   │   │       │   │   ├── _test_odeint_banded.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _test_odeint_banded.cp311-win_amd64.pyd
│   │   │       │   │   ├── _vode.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _vode.cp311-win_amd64.pyd
│   │   │       │   │   ├── dop.py
│   │   │       │   │   ├── lsoda.py
│   │   │       │   │   ├── odepack.py
│   │   │       │   │   ├── quadpack.py
│   │   │       │   │   ├── tests
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── test__quad_vec.py
│   │   │       │   │   │   ├── test_banded_ode_solvers.py
│   │   │       │   │   │   ├── test_bvp.py
│   │   │       │   │   │   ├── test_integrate.py
│   │   │       │   │   │   ├── test_odeint_jac.py
│   │   │       │   │   │   ├── test_quadpack.py
│   │   │       │   │   │   └── test_quadrature.py
│   │   │       │   │   └── vode.py
│   │   │       │   ├── interpolate
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _bspl.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _bspl.cp311-win_amd64.pyd
│   │   │       │   │   ├── _bsplines.py
│   │   │       │   │   ├── _cubic.py
│   │   │       │   │   ├── _fitpack.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _fitpack.cp311-win_amd64.pyd
│   │   │       │   │   ├── _fitpack2.py
│   │   │       │   │   ├── _fitpack_impl.py
│   │   │       │   │   ├── _fitpack_py.py
│   │   │       │   │   ├── _interpnd_info.py
│   │   │       │   │   ├── _interpolate.py
│   │   │       │   │   ├── _ndgriddata.py
│   │   │       │   │   ├── _pade.py
│   │   │       │   │   ├── _polyint.py
│   │   │       │   │   ├── _ppoly.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _ppoly.cp311-win_amd64.pyd
│   │   │       │   │   ├── _rbf.py
│   │   │       │   │   ├── _rbfinterp.py
│   │   │       │   │   ├── _rbfinterp_pythran.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _rbfinterp_pythran.cp311-win_amd64.pyd
│   │   │       │   │   ├── _rgi.py
│   │   │       │   │   ├── _rgi_cython.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _rgi_cython.cp311-win_amd64.pyd
│   │   │       │   │   ├── dfitpack.cp311-win_amd64.dll.a
│   │   │       │   │   ├── dfitpack.cp311-win_amd64.pyd
│   │   │       │   │   ├── fitpack.py
│   │   │       │   │   ├── fitpack2.py
│   │   │       │   │   ├── interpnd.cp311-win_amd64.dll.a
│   │   │       │   │   ├── interpnd.cp311-win_amd64.pyd
│   │   │       │   │   ├── interpolate.py
│   │   │       │   │   ├── ndgriddata.py
│   │   │       │   │   ├── polyint.py
│   │   │       │   │   ├── rbf.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── data
│   │   │       │   │       │   ├── bug-1310.npz
│   │   │       │   │       │   ├── estimate_gradients_hang.npy
│   │   │       │   │       │   └── gcvspl.npz
│   │   │       │   │       ├── test_bsplines.py
│   │   │       │   │       ├── test_fitpack.py
│   │   │       │   │       ├── test_fitpack2.py
│   │   │       │   │       ├── test_gil.py
│   │   │       │   │       ├── test_interpnd.py
│   │   │       │   │       ├── test_interpolate.py
│   │   │       │   │       ├── test_ndgriddata.py
│   │   │       │   │       ├── test_pade.py
│   │   │       │   │       ├── test_polyint.py
│   │   │       │   │       ├── test_rbf.py
│   │   │       │   │       ├── test_rbfinterp.py
│   │   │       │   │       └── test_rgi.py
│   │   │       │   ├── io
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _fortran.py
│   │   │       │   │   ├── _harwell_boeing
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _fortran_format_parser.py
│   │   │       │   │   │   ├── hb.py
│   │   │       │   │   │   └── tests
│   │   │       │   │   │       ├── __init__.py
│   │   │       │   │   │       ├── test_fortran_format.py
│   │   │       │   │   │       └── test_hb.py
│   │   │       │   │   ├── _idl.py
│   │   │       │   │   ├── _mmio.py
│   │   │       │   │   ├── _netcdf.py
│   │   │       │   │   ├── _test_fortran.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _test_fortran.cp311-win_amd64.pyd
│   │   │       │   │   ├── arff
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _arffread.py
│   │   │       │   │   │   ├── arffread.py
│   │   │       │   │   │   └── tests
│   │   │       │   │   │       ├── __init__.py
│   │   │       │   │   │       ├── data
│   │   │       │   │   │       │   ├── iris.arff
│   │   │       │   │   │       │   ├── missing.arff
│   │   │       │   │   │       │   ├── nodata.arff
│   │   │       │   │   │       │   ├── quoted_nominal.arff
│   │   │       │   │   │       │   ├── quoted_nominal_spaces.arff
│   │   │       │   │   │       │   ├── test1.arff
│   │   │       │   │   │       │   ├── test10.arff
│   │   │       │   │   │       │   ├── test11.arff
│   │   │       │   │   │       │   ├── test2.arff
│   │   │       │   │   │       │   ├── test3.arff
│   │   │       │   │   │       │   ├── test4.arff
│   │   │       │   │   │       │   ├── test5.arff
│   │   │       │   │   │       │   ├── test6.arff
│   │   │       │   │   │       │   ├── test7.arff
│   │   │       │   │   │       │   ├── test8.arff
│   │   │       │   │   │       │   └── test9.arff
│   │   │       │   │   │       └── test_arffread.py
│   │   │       │   │   ├── harwell_boeing.py
│   │   │       │   │   ├── idl.py
│   │   │       │   │   ├── matlab
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _byteordercodes.py
│   │   │       │   │   │   ├── _mio.py
│   │   │       │   │   │   ├── _mio4.py
│   │   │       │   │   │   ├── _mio5.py
│   │   │       │   │   │   ├── _mio5_params.py
│   │   │       │   │   │   ├── _mio5_utils.cp311-win_amd64.dll.a
│   │   │       │   │   │   ├── _mio5_utils.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── _mio_utils.cp311-win_amd64.dll.a
│   │   │       │   │   │   ├── _mio_utils.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── _miobase.py
│   │   │       │   │   │   ├── _streams.cp311-win_amd64.dll.a
│   │   │       │   │   │   ├── _streams.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── byteordercodes.py
│   │   │       │   │   │   ├── mio.py
│   │   │       │   │   │   ├── mio4.py
│   │   │       │   │   │   ├── mio5.py
│   │   │       │   │   │   ├── mio5_params.py
│   │   │       │   │   │   ├── mio5_utils.py
│   │   │       │   │   │   ├── mio_utils.py
│   │   │       │   │   │   ├── miobase.py
│   │   │       │   │   │   ├── streams.py
│   │   │       │   │   │   └── tests
│   │   │       │   │   │       ├── __init__.py
│   │   │       │   │   │       ├── data
│   │   │       │   │   │       │   ├── bad_miuint32.mat
│   │   │       │   │   │       │   ├── bad_miutf8_array_name.mat
│   │   │       │   │   │       │   ├── big_endian.mat
│   │   │       │   │   │       │   ├── broken_utf8.mat
│   │   │       │   │   │       │   ├── corrupted_zlib_checksum.mat
│   │   │       │   │   │       │   ├── corrupted_zlib_data.mat
│   │   │       │   │   │       │   ├── japanese_utf8.txt
│   │   │       │   │   │       │   ├── little_endian.mat
│   │   │       │   │   │       │   ├── logical_sparse.mat
│   │   │       │   │   │       │   ├── malformed1.mat
│   │   │       │   │   │       │   ├── miuint32_for_miint32.mat
│   │   │       │   │   │       │   ├── miutf8_array_name.mat
│   │   │       │   │   │       │   ├── nasty_duplicate_fieldnames.mat
│   │   │       │   │   │       │   ├── one_by_zero_char.mat
│   │   │       │   │   │       │   ├── parabola.mat
│   │   │       │   │   │       │   ├── single_empty_string.mat
│   │   │       │   │   │       │   ├── some_functions.mat
│   │   │       │   │   │       │   ├── sqr.mat
│   │   │       │   │   │       │   ├── test3dmatrix_6.1_SOL2.mat
│   │   │       │   │   │       │   ├── test3dmatrix_6.5.1_GLNX86.mat
│   │   │       │   │   │       │   ├── test3dmatrix_7.1_GLNX86.mat
│   │   │       │   │   │       │   ├── test3dmatrix_7.4_GLNX86.mat
│   │   │       │   │   │       │   ├── test_empty_struct.mat
│   │   │       │   │   │       │   ├── test_mat4_le_floats.mat
│   │   │       │   │   │       │   ├── test_skip_variable.mat
│   │   │       │   │   │       │   ├── testbool_8_WIN64.mat
│   │   │       │   │   │       │   ├── testcell_6.1_SOL2.mat
│   │   │       │   │   │       │   ├── testcell_6.5.1_GLNX86.mat
│   │   │       │   │   │       │   ├── testcell_7.1_GLNX86.mat
│   │   │       │   │   │       │   ├── testcell_7.4_GLNX86.mat
│   │   │       │   │   │       │   ├── testcellnest_6.1_SOL2.mat
│   │   │       │   │   │       │   ├── testcellnest_6.5.1_GLNX86.mat
│   │   │       │   │   │       │   ├── testcellnest_7.1_GLNX86.mat
│   │   │       │   │   │       │   ├── testcellnest_7.4_GLNX86.mat
│   │   │       │   │   │       │   ├── testcomplex_4.2c_SOL2.mat
│   │   │       │   │   │       │   ├── testcomplex_6.1_SOL2.mat
│   │   │       │   │   │       │   ├── testcomplex_6.5.1_GLNX86.mat
│   │   │       │   │   │       │   ├── testcomplex_7.1_GLNX86.mat
│   │   │       │   │   │       │   ├── testcomplex_7.4_GLNX86.mat
│   │   │       │   │   │       │   ├── testdouble_4.2c_SOL2.mat
│   │   │       │   │   │       │   ├── testdouble_6.1_SOL2.mat
│   │   │       │   │   │       │   ├── testdouble_6.5.1_GLNX86.mat
│   │   │       │   │   │       │   ├── testdouble_7.1_GLNX86.mat
│   │   │       │   │   │       │   ├── testdouble_7.4_GLNX86.mat
│   │   │       │   │   │       │   ├── testemptycell_5.3_SOL2.mat
│   │   │       │   │   │       │   ├── testemptycell_6.5.1_GLNX86.mat
│   │   │       │   │   │       │   ├── testemptycell_7.1_GLNX86.mat
│   │   │       │   │   │       │   ├── testemptycell_7.4_GLNX86.mat
│   │   │       │   │   │       │   ├── testfunc_7.4_GLNX86.mat
│   │   │       │   │   │       │   ├── testhdf5_7.4_GLNX86.mat
│   │   │       │   │   │       │   ├── testmatrix_4.2c_SOL2.mat
│   │   │       │   │   │       │   ├── testmatrix_6.1_SOL2.mat
│   │   │       │   │   │       │   ├── testmatrix_6.5.1_GLNX86.mat
│   │   │       │   │   │       │   ├── testmatrix_7.1_GLNX86.mat
│   │   │       │   │   │       │   ├── testmatrix_7.4_GLNX86.mat
│   │   │       │   │   │       │   ├── testminus_4.2c_SOL2.mat
│   │   │       │   │   │       │   ├── testminus_6.1_SOL2.mat
│   │   │       │   │   │       │   ├── testminus_6.5.1_GLNX86.mat
│   │   │       │   │   │       │   ├── testminus_7.1_GLNX86.mat
│   │   │       │   │   │       │   ├── testminus_7.4_GLNX86.mat
│   │   │       │   │   │       │   ├── testmulti_4.2c_SOL2.mat
│   │   │       │   │   │       │   ├── testmulti_7.1_GLNX86.mat
│   │   │       │   │   │       │   ├── testmulti_7.4_GLNX86.mat
│   │   │       │   │   │       │   ├── testobject_6.1_SOL2.mat
│   │   │       │   │   │       │   ├── testobject_6.5.1_GLNX86.mat
│   │   │       │   │   │       │   ├── testobject_7.1_GLNX86.mat
│   │   │       │   │   │       │   ├── testobject_7.4_GLNX86.mat
│   │   │       │   │   │       │   ├── testonechar_4.2c_SOL2.mat
│   │   │       │   │   │       │   ├── testonechar_6.1_SOL2.mat
│   │   │       │   │   │       │   ├── testonechar_6.5.1_GLNX86.mat
│   │   │       │   │   │       │   ├── testonechar_7.1_GLNX86.mat
│   │   │       │   │   │       │   ├── testonechar_7.4_GLNX86.mat
│   │   │       │   │   │       │   ├── testscalarcell_7.4_GLNX86.mat
│   │   │       │   │   │       │   ├── testsimplecell.mat
│   │   │       │   │   │       │   ├── testsparse_4.2c_SOL2.mat
│   │   │       │   │   │       │   ├── testsparse_6.1_SOL2.mat
│   │   │       │   │   │       │   ├── testsparse_6.5.1_GLNX86.mat
│   │   │       │   │   │       │   ├── testsparse_7.1_GLNX86.mat
│   │   │       │   │   │       │   ├── testsparse_7.4_GLNX86.mat
│   │   │       │   │   │       │   ├── testsparsecomplex_4.2c_SOL2.mat
│   │   │       │   │   │       │   ├── testsparsecomplex_6.1_SOL2.mat
│   │   │       │   │   │       │   ├── testsparsecomplex_6.5.1_GLNX86.mat
│   │   │       │   │   │       │   ├── testsparsecomplex_7.1_GLNX86.mat
│   │   │       │   │   │       │   ├── testsparsecomplex_7.4_GLNX86.mat
│   │   │       │   │   │       │   ├── testsparsefloat_7.4_GLNX86.mat
│   │   │       │   │   │       │   ├── teststring_4.2c_SOL2.mat
│   │   │       │   │   │       │   ├── teststring_6.1_SOL2.mat
│   │   │       │   │   │       │   ├── teststring_6.5.1_GLNX86.mat
│   │   │       │   │   │       │   ├── teststring_7.1_GLNX86.mat
│   │   │       │   │   │       │   ├── teststring_7.4_GLNX86.mat
│   │   │       │   │   │       │   ├── teststringarray_4.2c_SOL2.mat
│   │   │       │   │   │       │   ├── teststringarray_6.1_SOL2.mat
│   │   │       │   │   │       │   ├── teststringarray_6.5.1_GLNX86.mat
│   │   │       │   │   │       │   ├── teststringarray_7.1_GLNX86.mat
│   │   │       │   │   │       │   ├── teststringarray_7.4_GLNX86.mat
│   │   │       │   │   │       │   ├── teststruct_6.1_SOL2.mat
│   │   │       │   │   │       │   ├── teststruct_6.5.1_GLNX86.mat
│   │   │       │   │   │       │   ├── teststruct_7.1_GLNX86.mat
│   │   │       │   │   │       │   ├── teststruct_7.4_GLNX86.mat
│   │   │       │   │   │       │   ├── teststructarr_6.1_SOL2.mat
│   │   │       │   │   │       │   ├── teststructarr_6.5.1_GLNX86.mat
│   │   │       │   │   │       │   ├── teststructarr_7.1_GLNX86.mat
│   │   │       │   │   │       │   ├── teststructarr_7.4_GLNX86.mat
│   │   │       │   │   │       │   ├── teststructnest_6.1_SOL2.mat
│   │   │       │   │   │       │   ├── teststructnest_6.5.1_GLNX86.mat
│   │   │       │   │   │       │   ├── teststructnest_7.1_GLNX86.mat
│   │   │       │   │   │       │   ├── teststructnest_7.4_GLNX86.mat
│   │   │       │   │   │       │   ├── testunicode_7.1_GLNX86.mat
│   │   │       │   │   │       │   ├── testunicode_7.4_GLNX86.mat
│   │   │       │   │   │       │   └── testvec_4_GLNX86.mat
│   │   │       │   │   │       ├── test_byteordercodes.py
│   │   │       │   │   │       ├── test_mio.py
│   │   │       │   │   │       ├── test_mio5_utils.py
│   │   │       │   │   │       ├── test_mio_funcs.py
│   │   │       │   │   │       ├── test_mio_utils.py
│   │   │       │   │   │       ├── test_miobase.py
│   │   │       │   │   │       ├── test_pathological.py
│   │   │       │   │   │       └── test_streams.py
│   │   │       │   │   ├── mmio.py
│   │   │       │   │   ├── netcdf.py
│   │   │       │   │   ├── tests
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── data
│   │   │       │   │   │   │   ├── Transparent Busy.ani
│   │   │       │   │   │   │   ├── array_float32_1d.sav
│   │   │       │   │   │   │   ├── array_float32_2d.sav
│   │   │       │   │   │   │   ├── array_float32_3d.sav
│   │   │       │   │   │   │   ├── array_float32_4d.sav
│   │   │       │   │   │   │   ├── array_float32_5d.sav
│   │   │       │   │   │   │   ├── array_float32_6d.sav
│   │   │       │   │   │   │   ├── array_float32_7d.sav
│   │   │       │   │   │   │   ├── array_float32_8d.sav
│   │   │       │   │   │   │   ├── array_float32_pointer_1d.sav
│   │   │       │   │   │   │   ├── array_float32_pointer_2d.sav
│   │   │       │   │   │   │   ├── array_float32_pointer_3d.sav
│   │   │       │   │   │   │   ├── array_float32_pointer_4d.sav
│   │   │       │   │   │   │   ├── array_float32_pointer_5d.sav
│   │   │       │   │   │   │   ├── array_float32_pointer_6d.sav
│   │   │       │   │   │   │   ├── array_float32_pointer_7d.sav
│   │   │       │   │   │   │   ├── array_float32_pointer_8d.sav
│   │   │       │   │   │   │   ├── example_1.nc
│   │   │       │   │   │   │   ├── example_2.nc
│   │   │       │   │   │   │   ├── example_3_maskedvals.nc
│   │   │       │   │   │   │   ├── fortran-3x3d-2i.dat
│   │   │       │   │   │   │   ├── fortran-mixed.dat
│   │   │       │   │   │   │   ├── fortran-sf8-11x1x10.dat
│   │   │       │   │   │   │   ├── fortran-sf8-15x10x22.dat
│   │   │       │   │   │   │   ├── fortran-sf8-1x1x1.dat
│   │   │       │   │   │   │   ├── fortran-sf8-1x1x5.dat
│   │   │       │   │   │   │   ├── fortran-sf8-1x1x7.dat
│   │   │       │   │   │   │   ├── fortran-sf8-1x3x5.dat
│   │   │       │   │   │   │   ├── fortran-si4-11x1x10.dat
│   │   │       │   │   │   │   ├── fortran-si4-15x10x22.dat
│   │   │       │   │   │   │   ├── fortran-si4-1x1x1.dat
│   │   │       │   │   │   │   ├── fortran-si4-1x1x5.dat
│   │   │       │   │   │   │   ├── fortran-si4-1x1x7.dat
│   │   │       │   │   │   │   ├── fortran-si4-1x3x5.dat
│   │   │       │   │   │   │   ├── invalid_pointer.sav
│   │   │       │   │   │   │   ├── null_pointer.sav
│   │   │       │   │   │   │   ├── scalar_byte.sav
│   │   │       │   │   │   │   ├── scalar_byte_descr.sav
│   │   │       │   │   │   │   ├── scalar_complex32.sav
│   │   │       │   │   │   │   ├── scalar_complex64.sav
│   │   │       │   │   │   │   ├── scalar_float32.sav
│   │   │       │   │   │   │   ├── scalar_float64.sav
│   │   │       │   │   │   │   ├── scalar_heap_pointer.sav
│   │   │       │   │   │   │   ├── scalar_int16.sav
│   │   │       │   │   │   │   ├── scalar_int32.sav
│   │   │       │   │   │   │   ├── scalar_int64.sav
│   │   │       │   │   │   │   ├── scalar_string.sav
│   │   │       │   │   │   │   ├── scalar_uint16.sav
│   │   │       │   │   │   │   ├── scalar_uint32.sav
│   │   │       │   │   │   │   ├── scalar_uint64.sav
│   │   │       │   │   │   │   ├── struct_arrays.sav
│   │   │       │   │   │   │   ├── struct_arrays_byte_idl80.sav
│   │   │       │   │   │   │   ├── struct_arrays_replicated.sav
│   │   │       │   │   │   │   ├── struct_arrays_replicated_3d.sav
│   │   │       │   │   │   │   ├── struct_inherit.sav
│   │   │       │   │   │   │   ├── struct_pointer_arrays.sav
│   │   │       │   │   │   │   ├── struct_pointer_arrays_replicated.sav
│   │   │       │   │   │   │   ├── struct_pointer_arrays_replicated_3d.sav
│   │   │       │   │   │   │   ├── struct_pointers.sav
│   │   │       │   │   │   │   ├── struct_pointers_replicated.sav
│   │   │       │   │   │   │   ├── struct_pointers_replicated_3d.sav
│   │   │       │   │   │   │   ├── struct_scalars.sav
│   │   │       │   │   │   │   ├── struct_scalars_replicated.sav
│   │   │       │   │   │   │   ├── struct_scalars_replicated_3d.sav
│   │   │       │   │   │   │   ├── test-44100Hz-2ch-32bit-float-be.wav
│   │   │       │   │   │   │   ├── test-44100Hz-2ch-32bit-float-le.wav
│   │   │       │   │   │   │   ├── test-44100Hz-be-1ch-4bytes.wav
│   │   │       │   │   │   │   ├── test-44100Hz-le-1ch-4bytes-early-eof-no-data.wav
│   │   │       │   │   │   │   ├── test-44100Hz-le-1ch-4bytes-early-eof.wav
│   │   │       │   │   │   │   ├── test-44100Hz-le-1ch-4bytes-incomplete-chunk.wav
│   │   │       │   │   │   │   ├── test-44100Hz-le-1ch-4bytes.wav
│   │   │       │   │   │   │   ├── test-48000Hz-2ch-64bit-float-le-wavex.wav
│   │   │       │   │   │   │   ├── test-8000Hz-be-3ch-5S-24bit.wav
│   │   │       │   │   │   │   ├── test-8000Hz-le-1ch-10S-20bit-extra.wav
│   │   │       │   │   │   │   ├── test-8000Hz-le-1ch-1byte-ulaw.wav
│   │   │       │   │   │   │   ├── test-8000Hz-le-2ch-1byteu.wav
│   │   │       │   │   │   │   ├── test-8000Hz-le-3ch-5S-24bit-inconsistent.wav
│   │   │       │   │   │   │   ├── test-8000Hz-le-3ch-5S-24bit.wav
│   │   │       │   │   │   │   ├── test-8000Hz-le-3ch-5S-36bit.wav
│   │   │       │   │   │   │   ├── test-8000Hz-le-3ch-5S-45bit.wav
│   │   │       │   │   │   │   ├── test-8000Hz-le-3ch-5S-53bit.wav
│   │   │       │   │   │   │   ├── test-8000Hz-le-3ch-5S-64bit.wav
│   │   │       │   │   │   │   ├── test-8000Hz-le-4ch-9S-12bit.wav
│   │   │       │   │   │   │   ├── test-8000Hz-le-5ch-9S-5bit.wav
│   │   │       │   │   │   │   └── various_compressed.sav
│   │   │       │   │   │   ├── test_fortran.py
│   │   │       │   │   │   ├── test_idl.py
│   │   │       │   │   │   ├── test_mmio.py
│   │   │       │   │   │   ├── test_netcdf.py
│   │   │       │   │   │   ├── test_paths.py
│   │   │       │   │   │   └── test_wavfile.py
│   │   │       │   │   └── wavfile.py
│   │   │       │   ├── linalg
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _basic.py
│   │   │       │   │   ├── _blas_subroutine_wrappers.f
│   │   │       │   │   ├── _blas_subroutines.h
│   │   │       │   │   ├── _cythonized_array_utils.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _cythonized_array_utils.cp311-win_amd64.pyd
│   │   │       │   │   ├── _cythonized_array_utils.pxd
│   │   │       │   │   ├── _cythonized_array_utils.pyi
│   │   │       │   │   ├── _decomp.py
│   │   │       │   │   ├── _decomp_cholesky.py
│   │   │       │   │   ├── _decomp_cossin.py
│   │   │       │   │   ├── _decomp_ldl.py
│   │   │       │   │   ├── _decomp_lu.py
│   │   │       │   │   ├── _decomp_polar.py
│   │   │       │   │   ├── _decomp_qr.py
│   │   │       │   │   ├── _decomp_qz.py
│   │   │       │   │   ├── _decomp_schur.py
│   │   │       │   │   ├── _decomp_svd.py
│   │   │       │   │   ├── _decomp_update.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _decomp_update.cp311-win_amd64.pyd
│   │   │       │   │   ├── _expm_frechet.py
│   │   │       │   │   ├── _fblas.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _fblas.cp311-win_amd64.pyd
│   │   │       │   │   ├── _flapack.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _flapack.cp311-win_amd64.pyd
│   │   │       │   │   ├── _flinalg.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _flinalg.cp311-win_amd64.pyd
│   │   │       │   │   ├── _flinalg_py.py
│   │   │       │   │   ├── _interpolative.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _interpolative.cp311-win_amd64.pyd
│   │   │       │   │   ├── _interpolative_backend.py
│   │   │       │   │   ├── _lapack_subroutine_wrappers.f
│   │   │       │   │   ├── _lapack_subroutines.h
│   │   │       │   │   ├── _matfuncs.py
│   │   │       │   │   ├── _matfuncs_expm.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _matfuncs_expm.cp311-win_amd64.pyd
│   │   │       │   │   ├── _matfuncs_expm.pyi
│   │   │       │   │   ├── _matfuncs_inv_ssq.py
│   │   │       │   │   ├── _matfuncs_sqrtm.py
│   │   │       │   │   ├── _matfuncs_sqrtm_triu.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _matfuncs_sqrtm_triu.cp311-win_amd64.pyd
│   │   │       │   │   ├── _misc.py
│   │   │       │   │   ├── _procrustes.py
│   │   │       │   │   ├── _sketches.py
│   │   │       │   │   ├── _solve_toeplitz.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _solve_toeplitz.cp311-win_amd64.pyd
│   │   │       │   │   ├── _solvers.py
│   │   │       │   │   ├── _special_matrices.py
│   │   │       │   │   ├── _testutils.py
│   │   │       │   │   ├── basic.py
│   │   │       │   │   ├── blas.py
│   │   │       │   │   ├── cython_blas.cp311-win_amd64.dll.a
│   │   │       │   │   ├── cython_blas.cp311-win_amd64.pyd
│   │   │       │   │   ├── cython_blas.pxd
│   │   │       │   │   ├── cython_blas.pyx
│   │   │       │   │   ├── cython_lapack.cp311-win_amd64.dll.a
│   │   │       │   │   ├── cython_lapack.cp311-win_amd64.pyd
│   │   │       │   │   ├── cython_lapack.pxd
│   │   │       │   │   ├── cython_lapack.pyx
│   │   │       │   │   ├── decomp.py
│   │   │       │   │   ├── decomp_cholesky.py
│   │   │       │   │   ├── decomp_lu.py
│   │   │       │   │   ├── decomp_qr.py
│   │   │       │   │   ├── decomp_schur.py
│   │   │       │   │   ├── decomp_svd.py
│   │   │       │   │   ├── flinalg.py
│   │   │       │   │   ├── interpolative.py
│   │   │       │   │   ├── lapack.py
│   │   │       │   │   ├── matfuncs.py
│   │   │       │   │   ├── misc.py
│   │   │       │   │   ├── special_matrices.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── data
│   │   │       │   │       │   ├── carex_15_data.npz
│   │   │       │   │       │   ├── carex_18_data.npz
│   │   │       │   │       │   ├── carex_19_data.npz
│   │   │       │   │       │   ├── carex_20_data.npz
│   │   │       │   │       │   ├── carex_6_data.npz
│   │   │       │   │       │   └── gendare_20170120_data.npz
│   │   │       │   │       ├── test_basic.py
│   │   │       │   │       ├── test_blas.py
│   │   │       │   │       ├── test_cython_blas.py
│   │   │       │   │       ├── test_cython_lapack.py
│   │   │       │   │       ├── test_cythonized_array_utils.py
│   │   │       │   │       ├── test_decomp.py
│   │   │       │   │       ├── test_decomp_cholesky.py
│   │   │       │   │       ├── test_decomp_cossin.py
│   │   │       │   │       ├── test_decomp_ldl.py
│   │   │       │   │       ├── test_decomp_polar.py
│   │   │       │   │       ├── test_decomp_update.py
│   │   │       │   │       ├── test_fblas.py
│   │   │       │   │       ├── test_interpolative.py
│   │   │       │   │       ├── test_lapack.py
│   │   │       │   │       ├── test_matfuncs.py
│   │   │       │   │       ├── test_matmul_toeplitz.py
│   │   │       │   │       ├── test_misc.py
│   │   │       │   │       ├── test_procrustes.py
│   │   │       │   │       ├── test_sketches.py
│   │   │       │   │       ├── test_solve_toeplitz.py
│   │   │       │   │       ├── test_solvers.py
│   │   │       │   │       └── test_special_matrices.py
│   │   │       │   ├── linalg.pxd
│   │   │       │   ├── misc
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _common.py
│   │   │       │   │   ├── ascent.dat
│   │   │       │   │   ├── common.py
│   │   │       │   │   ├── doccer.py
│   │   │       │   │   ├── ecg.dat
│   │   │       │   │   ├── face.dat
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── test_common.py
│   │   │       │   │       ├── test_config.py
│   │   │       │   │       └── test_doccer.py
│   │   │       │   ├── ndimage
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _ctest.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _ctest.cp311-win_amd64.pyd
│   │   │       │   │   ├── _cytest.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _cytest.cp311-win_amd64.pyd
│   │   │       │   │   ├── _filters.py
│   │   │       │   │   ├── _fourier.py
│   │   │       │   │   ├── _interpolation.py
│   │   │       │   │   ├── _measurements.py
│   │   │       │   │   ├── _morphology.py
│   │   │       │   │   ├── _nd_image.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _nd_image.cp311-win_amd64.pyd
│   │   │       │   │   ├── _ni_docstrings.py
│   │   │       │   │   ├── _ni_label.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _ni_label.cp311-win_amd64.pyd
│   │   │       │   │   ├── _ni_support.py
│   │   │       │   │   ├── filters.py
│   │   │       │   │   ├── fourier.py
│   │   │       │   │   ├── interpolation.py
│   │   │       │   │   ├── measurements.py
│   │   │       │   │   ├── morphology.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── data
│   │   │       │   │       │   ├── label_inputs.txt
│   │   │       │   │       │   ├── label_results.txt
│   │   │       │   │       │   └── label_strels.txt
│   │   │       │   │       ├── dots.png
│   │   │       │   │       ├── test_c_api.py
│   │   │       │   │       ├── test_datatypes.py
│   │   │       │   │       ├── test_filters.py
│   │   │       │   │       ├── test_fourier.py
│   │   │       │   │       ├── test_interpolation.py
│   │   │       │   │       ├── test_measurements.py
│   │   │       │   │       ├── test_morphology.py
│   │   │       │   │       └── test_splines.py
│   │   │       │   ├── odr
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── __odrpack.cp311-win_amd64.dll.a
│   │   │       │   │   ├── __odrpack.cp311-win_amd64.pyd
│   │   │       │   │   ├── _add_newdocs.py
│   │   │       │   │   ├── _models.py
│   │   │       │   │   ├── _odrpack.py
│   │   │       │   │   ├── models.py
│   │   │       │   │   ├── odrpack.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       └── test_odr.py
│   │   │       │   ├── optimize
│   │   │       │   │   ├── README
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── __nnls.cp311-win_amd64.dll.a
│   │   │       │   │   ├── __nnls.cp311-win_amd64.pyd
│   │   │       │   │   ├── __nnls.pyi
│   │   │       │   │   ├── _basinhopping.py
│   │   │       │   │   ├── _bglu_dense.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _bglu_dense.cp311-win_amd64.pyd
│   │   │       │   │   ├── _cobyla.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _cobyla.cp311-win_amd64.pyd
│   │   │       │   │   ├── _cobyla_py.py
│   │   │       │   │   ├── _constraints.py
│   │   │       │   │   ├── _differentiable_functions.py
│   │   │       │   │   ├── _differentialevolution.py
│   │   │       │   │   ├── _direct.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _direct.cp311-win_amd64.pyd
│   │   │       │   │   ├── _direct_py.py
│   │   │       │   │   ├── _dual_annealing.py
│   │   │       │   │   ├── _group_columns.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _group_columns.cp311-win_amd64.pyd
│   │   │       │   │   ├── _hessian_update_strategy.py
│   │   │       │   │   ├── _highs
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _highs_constants.cp311-win_amd64.dll.a
│   │   │       │   │   │   ├── _highs_constants.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── _highs_wrapper.cp311-win_amd64.dll.a
│   │   │       │   │   │   ├── _highs_wrapper.cp311-win_amd64.pyd
│   │   │       │   │   │   └── src
│   │   │       │   │   │       └── cython
│   │   │       │   │   │           ├── HConst.pxd
│   │   │       │   │   │           ├── Highs.pxd
│   │   │       │   │   │           ├── HighsIO.pxd
│   │   │       │   │   │           ├── HighsInfo.pxd
│   │   │       │   │   │           ├── HighsLp.pxd
│   │   │       │   │   │           ├── HighsLpUtils.pxd
│   │   │       │   │   │           ├── HighsModelUtils.pxd
│   │   │       │   │   │           ├── HighsOptions.pxd
│   │   │       │   │   │           ├── HighsRuntimeOptions.pxd
│   │   │       │   │   │           ├── HighsStatus.pxd
│   │   │       │   │   │           ├── SimplexConst.pxd
│   │   │       │   │   │           └── highs_c_api.pxd
│   │   │       │   │   ├── _lbfgsb.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _lbfgsb.cp311-win_amd64.pyd
│   │   │       │   │   ├── _lbfgsb_py.py
│   │   │       │   │   ├── _linesearch.py
│   │   │       │   │   ├── _linprog.py
│   │   │       │   │   ├── _linprog_doc.py
│   │   │       │   │   ├── _linprog_highs.py
│   │   │       │   │   ├── _linprog_ip.py
│   │   │       │   │   ├── _linprog_rs.py
│   │   │       │   │   ├── _linprog_simplex.py
│   │   │       │   │   ├── _linprog_util.py
│   │   │       │   │   ├── _lsap.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _lsap.cp311-win_amd64.pyd
│   │   │       │   │   ├── _lsq
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── bvls.py
│   │   │       │   │   │   ├── common.py
│   │   │       │   │   │   ├── dogbox.py
│   │   │       │   │   │   ├── givens_elimination.cp311-win_amd64.dll.a
│   │   │       │   │   │   ├── givens_elimination.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── least_squares.py
│   │   │       │   │   │   ├── lsq_linear.py
│   │   │       │   │   │   ├── trf.py
│   │   │       │   │   │   └── trf_linear.py
│   │   │       │   │   ├── _milp.py
│   │   │       │   │   ├── _minimize.py
│   │   │       │   │   ├── _minpack.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _minpack.cp311-win_amd64.pyd
│   │   │       │   │   ├── _minpack2.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _minpack2.cp311-win_amd64.pyd
│   │   │       │   │   ├── _minpack_py.py
│   │   │       │   │   ├── _moduleTNC.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _moduleTNC.cp311-win_amd64.pyd
│   │   │       │   │   ├── _nnls.py
│   │   │       │   │   ├── _nonlin.py
│   │   │       │   │   ├── _numdiff.py
│   │   │       │   │   ├── _optimize.py
│   │   │       │   │   ├── _qap.py
│   │   │       │   │   ├── _remove_redundancy.py
│   │   │       │   │   ├── _root.py
│   │   │       │   │   ├── _root_scalar.py
│   │   │       │   │   ├── _shgo.py
│   │   │       │   │   ├── _shgo_lib
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   └── triangulation.py
│   │   │       │   │   ├── _slsqp.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _slsqp.cp311-win_amd64.pyd
│   │   │       │   │   ├── _slsqp_py.py
│   │   │       │   │   ├── _spectral.py
│   │   │       │   │   ├── _tnc.py
│   │   │       │   │   ├── _trlib
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _trlib.cp311-win_amd64.dll.a
│   │   │       │   │   │   └── _trlib.cp311-win_amd64.pyd
│   │   │       │   │   ├── _trustregion.py
│   │   │       │   │   ├── _trustregion_constr
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── canonical_constraint.py
│   │   │       │   │   │   ├── equality_constrained_sqp.py
│   │   │       │   │   │   ├── minimize_trustregion_constr.py
│   │   │       │   │   │   ├── projections.py
│   │   │       │   │   │   ├── qp_subproblem.py
│   │   │       │   │   │   ├── report.py
│   │   │       │   │   │   ├── tests
│   │   │       │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   ├── test_canonical_constraint.py
│   │   │       │   │   │   │   ├── test_projections.py
│   │   │       │   │   │   │   ├── test_qp_subproblem.py
│   │   │       │   │   │   │   └── test_report.py
│   │   │       │   │   │   └── tr_interior_point.py
│   │   │       │   │   ├── _trustregion_dogleg.py
│   │   │       │   │   ├── _trustregion_exact.py
│   │   │       │   │   ├── _trustregion_krylov.py
│   │   │       │   │   ├── _trustregion_ncg.py
│   │   │       │   │   ├── _tstutils.py
│   │   │       │   │   ├── _zeros.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _zeros.cp311-win_amd64.pyd
│   │   │       │   │   ├── _zeros_py.py
│   │   │       │   │   ├── cobyla.py
│   │   │       │   │   ├── cython_optimize
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _zeros.cp311-win_amd64.dll.a
│   │   │       │   │   │   ├── _zeros.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── _zeros.pxd
│   │   │       │   │   │   └── c_zeros.pxd
│   │   │       │   │   ├── cython_optimize.pxd
│   │   │       │   │   ├── lbfgsb.py
│   │   │       │   │   ├── linesearch.py
│   │   │       │   │   ├── minpack.py
│   │   │       │   │   ├── minpack2.py
│   │   │       │   │   ├── moduleTNC.py
│   │   │       │   │   ├── nonlin.py
│   │   │       │   │   ├── optimize.py
│   │   │       │   │   ├── slsqp.py
│   │   │       │   │   ├── tests
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── test__basinhopping.py
│   │   │       │   │   │   ├── test__differential_evolution.py
│   │   │       │   │   │   ├── test__dual_annealing.py
│   │   │       │   │   │   ├── test__linprog_clean_inputs.py
│   │   │       │   │   │   ├── test__numdiff.py
│   │   │       │   │   │   ├── test__remove_redundancy.py
│   │   │       │   │   │   ├── test__root.py
│   │   │       │   │   │   ├── test__shgo.py
│   │   │       │   │   │   ├── test__spectral.py
│   │   │       │   │   │   ├── test_cobyla.py
│   │   │       │   │   │   ├── test_constraint_conversion.py
│   │   │       │   │   │   ├── test_constraints.py
│   │   │       │   │   │   ├── test_cython_optimize.py
│   │   │       │   │   │   ├── test_differentiable_functions.py
│   │   │       │   │   │   ├── test_direct.py
│   │   │       │   │   │   ├── test_hessian_update_strategy.py
│   │   │       │   │   │   ├── test_lbfgsb_hessinv.py
│   │   │       │   │   │   ├── test_lbfgsb_setulb.py
│   │   │       │   │   │   ├── test_least_squares.py
│   │   │       │   │   │   ├── test_linear_assignment.py
│   │   │       │   │   │   ├── test_linesearch.py
│   │   │       │   │   │   ├── test_linprog.py
│   │   │       │   │   │   ├── test_lsq_common.py
│   │   │       │   │   │   ├── test_lsq_linear.py
│   │   │       │   │   │   ├── test_milp.py
│   │   │       │   │   │   ├── test_minimize_constrained.py
│   │   │       │   │   │   ├── test_minpack.py
│   │   │       │   │   │   ├── test_nnls.py
│   │   │       │   │   │   ├── test_nonlin.py
│   │   │       │   │   │   ├── test_optimize.py
│   │   │       │   │   │   ├── test_quadratic_assignment.py
│   │   │       │   │   │   ├── test_regression.py
│   │   │       │   │   │   ├── test_slsqp.py
│   │   │       │   │   │   ├── test_tnc.py
│   │   │       │   │   │   ├── test_trustregion.py
│   │   │       │   │   │   ├── test_trustregion_exact.py
│   │   │       │   │   │   ├── test_trustregion_krylov.py
│   │   │       │   │   │   └── test_zeros.py
│   │   │       │   │   ├── tnc.py
│   │   │       │   │   └── zeros.py
│   │   │       │   ├── optimize.pxd
│   │   │       │   ├── signal
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _arraytools.py
│   │   │       │   │   ├── _bsplines.py
│   │   │       │   │   ├── _czt.py
│   │   │       │   │   ├── _filter_design.py
│   │   │       │   │   ├── _fir_filter_design.py
│   │   │       │   │   ├── _lti_conversion.py
│   │   │       │   │   ├── _ltisys.py
│   │   │       │   │   ├── _max_len_seq.py
│   │   │       │   │   ├── _max_len_seq_inner.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _max_len_seq_inner.cp311-win_amd64.pyd
│   │   │       │   │   ├── _peak_finding.py
│   │   │       │   │   ├── _peak_finding_utils.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _peak_finding_utils.cp311-win_amd64.pyd
│   │   │       │   │   ├── _savitzky_golay.py
│   │   │       │   │   ├── _signaltools.py
│   │   │       │   │   ├── _sigtools.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _sigtools.cp311-win_amd64.pyd
│   │   │       │   │   ├── _sosfilt.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _sosfilt.cp311-win_amd64.pyd
│   │   │       │   │   ├── _spectral.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _spectral.cp311-win_amd64.pyd
│   │   │       │   │   ├── _spectral.py
│   │   │       │   │   ├── _spectral_py.py
│   │   │       │   │   ├── _spline.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _spline.cp311-win_amd64.pyd
│   │   │       │   │   ├── _upfirdn.py
│   │   │       │   │   ├── _upfirdn_apply.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _upfirdn_apply.cp311-win_amd64.pyd
│   │   │       │   │   ├── _waveforms.py
│   │   │       │   │   ├── _wavelets.py
│   │   │       │   │   ├── bsplines.py
│   │   │       │   │   ├── filter_design.py
│   │   │       │   │   ├── fir_filter_design.py
│   │   │       │   │   ├── lti_conversion.py
│   │   │       │   │   ├── ltisys.py
│   │   │       │   │   ├── signaltools.py
│   │   │       │   │   ├── spectral.py
│   │   │       │   │   ├── spline.py
│   │   │       │   │   ├── tests
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── mpsig.py
│   │   │       │   │   │   ├── test_array_tools.py
│   │   │       │   │   │   ├── test_bsplines.py
│   │   │       │   │   │   ├── test_cont2discrete.py
│   │   │       │   │   │   ├── test_czt.py
│   │   │       │   │   │   ├── test_dltisys.py
│   │   │       │   │   │   ├── test_filter_design.py
│   │   │       │   │   │   ├── test_fir_filter_design.py
│   │   │       │   │   │   ├── test_ltisys.py
│   │   │       │   │   │   ├── test_max_len_seq.py
│   │   │       │   │   │   ├── test_peak_finding.py
│   │   │       │   │   │   ├── test_result_type.py
│   │   │       │   │   │   ├── test_savitzky_golay.py
│   │   │       │   │   │   ├── test_signaltools.py
│   │   │       │   │   │   ├── test_spectral.py
│   │   │       │   │   │   ├── test_upfirdn.py
│   │   │       │   │   │   ├── test_waveforms.py
│   │   │       │   │   │   ├── test_wavelets.py
│   │   │       │   │   │   └── test_windows.py
│   │   │       │   │   ├── waveforms.py
│   │   │       │   │   ├── wavelets.py
│   │   │       │   │   └── windows
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── _windows.py
│   │   │       │   │       └── windows.py
│   │   │       │   ├── sparse
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _arrays.py
│   │   │       │   │   ├── _base.py
│   │   │       │   │   ├── _bsr.py
│   │   │       │   │   ├── _compressed.py
│   │   │       │   │   ├── _construct.py
│   │   │       │   │   ├── _coo.py
│   │   │       │   │   ├── _csc.py
│   │   │       │   │   ├── _csparsetools.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _csparsetools.cp311-win_amd64.pyd
│   │   │       │   │   ├── _csr.py
│   │   │       │   │   ├── _data.py
│   │   │       │   │   ├── _dia.py
│   │   │       │   │   ├── _dok.py
│   │   │       │   │   ├── _extract.py
│   │   │       │   │   ├── _index.py
│   │   │       │   │   ├── _lil.py
│   │   │       │   │   ├── _matrix_io.py
│   │   │       │   │   ├── _sparsetools.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _sparsetools.cp311-win_amd64.pyd
│   │   │       │   │   ├── _spfuncs.py
│   │   │       │   │   ├── _sputils.py
│   │   │       │   │   ├── base.py
│   │   │       │   │   ├── bsr.py
│   │   │       │   │   ├── compressed.py
│   │   │       │   │   ├── construct.py
│   │   │       │   │   ├── coo.py
│   │   │       │   │   ├── csc.py
│   │   │       │   │   ├── csgraph
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _flow.cp311-win_amd64.dll.a
│   │   │       │   │   │   ├── _flow.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── _laplacian.py
│   │   │       │   │   │   ├── _matching.cp311-win_amd64.dll.a
│   │   │       │   │   │   ├── _matching.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── _min_spanning_tree.cp311-win_amd64.dll.a
│   │   │       │   │   │   ├── _min_spanning_tree.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── _reordering.cp311-win_amd64.dll.a
│   │   │       │   │   │   ├── _reordering.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── _shortest_path.cp311-win_amd64.dll.a
│   │   │       │   │   │   ├── _shortest_path.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── _tools.cp311-win_amd64.dll.a
│   │   │       │   │   │   ├── _tools.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── _traversal.cp311-win_amd64.dll.a
│   │   │       │   │   │   ├── _traversal.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── _validation.py
│   │   │       │   │   │   ├── setup.py
│   │   │       │   │   │   └── tests
│   │   │       │   │   │       ├── __init__.py
│   │   │       │   │   │       ├── test_connected_components.py
│   │   │       │   │   │       ├── test_conversions.py
│   │   │       │   │   │       ├── test_flow.py
│   │   │       │   │   │       ├── test_graph_laplacian.py
│   │   │       │   │   │       ├── test_matching.py
│   │   │       │   │   │       ├── test_reordering.py
│   │   │       │   │   │       ├── test_shortest_path.py
│   │   │       │   │   │       ├── test_spanning_tree.py
│   │   │       │   │   │       └── test_traversal.py
│   │   │       │   │   ├── csr.py
│   │   │       │   │   ├── data.py
│   │   │       │   │   ├── dia.py
│   │   │       │   │   ├── dok.py
│   │   │       │   │   ├── extract.py
│   │   │       │   │   ├── lil.py
│   │   │       │   │   ├── linalg
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _dsolve
│   │   │       │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   ├── _add_newdocs.py
│   │   │       │   │   │   │   ├── _superlu.cp311-win_amd64.dll.a
│   │   │       │   │   │   │   ├── _superlu.cp311-win_amd64.pyd
│   │   │       │   │   │   │   ├── linsolve.py
│   │   │       │   │   │   │   └── tests
│   │   │       │   │   │   │       ├── __init__.py
│   │   │       │   │   │   │       └── test_linsolve.py
│   │   │       │   │   │   ├── _eigen
│   │   │       │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   ├── _svds.py
│   │   │       │   │   │   │   ├── _svds_doc.py
│   │   │       │   │   │   │   ├── arpack
│   │   │       │   │   │   │   │   ├── COPYING
│   │   │       │   │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   │   ├── _arpack.cp311-win_amd64.dll.a
│   │   │       │   │   │   │   │   ├── _arpack.cp311-win_amd64.pyd
│   │   │       │   │   │   │   │   ├── arpack.py
│   │   │       │   │   │   │   │   └── tests
│   │   │       │   │   │   │   │       ├── __init__.py
│   │   │       │   │   │   │   │       └── test_arpack.py
│   │   │       │   │   │   │   ├── lobpcg
│   │   │       │   │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   │   ├── lobpcg.py
│   │   │       │   │   │   │   │   └── tests
│   │   │       │   │   │   │   │       ├── __init__.py
│   │   │       │   │   │   │   │       └── test_lobpcg.py
│   │   │       │   │   │   │   └── tests
│   │   │       │   │   │   │       ├── __init__.py
│   │   │       │   │   │   │       └── test_svds.py
│   │   │       │   │   │   ├── _expm_multiply.py
│   │   │       │   │   │   ├── _interface.py
│   │   │       │   │   │   ├── _isolve
│   │   │       │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   ├── _gcrotmk.py
│   │   │       │   │   │   │   ├── _iterative.cp311-win_amd64.dll.a
│   │   │       │   │   │   │   ├── _iterative.cp311-win_amd64.pyd
│   │   │       │   │   │   │   ├── iterative.py
│   │   │       │   │   │   │   ├── lgmres.py
│   │   │       │   │   │   │   ├── lsmr.py
│   │   │       │   │   │   │   ├── lsqr.py
│   │   │       │   │   │   │   ├── minres.py
│   │   │       │   │   │   │   ├── tests
│   │   │       │   │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   │   ├── test_gcrotmk.py
│   │   │       │   │   │   │   │   ├── test_iterative.py
│   │   │       │   │   │   │   │   ├── test_lgmres.py
│   │   │       │   │   │   │   │   ├── test_lsmr.py
│   │   │       │   │   │   │   │   ├── test_lsqr.py
│   │   │       │   │   │   │   │   ├── test_minres.py
│   │   │       │   │   │   │   │   └── test_utils.py
│   │   │       │   │   │   │   ├── tfqmr.py
│   │   │       │   │   │   │   └── utils.py
│   │   │       │   │   │   ├── _matfuncs.py
│   │   │       │   │   │   ├── _norm.py
│   │   │       │   │   │   ├── _onenormest.py
│   │   │       │   │   │   ├── _propack
│   │   │       │   │   │   │   ├── _cpropack.cp311-win_amd64.dll.a
│   │   │       │   │   │   │   ├── _cpropack.cp311-win_amd64.pyd
│   │   │       │   │   │   │   ├── _dpropack.cp311-win_amd64.dll.a
│   │   │       │   │   │   │   ├── _dpropack.cp311-win_amd64.pyd
│   │   │       │   │   │   │   ├── _spropack.cp311-win_amd64.dll.a
│   │   │       │   │   │   │   ├── _spropack.cp311-win_amd64.pyd
│   │   │       │   │   │   │   ├── _zpropack.cp311-win_amd64.dll.a
│   │   │       │   │   │   │   └── _zpropack.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── _svdp.py
│   │   │       │   │   │   ├── dsolve.py
│   │   │       │   │   │   ├── eigen.py
│   │   │       │   │   │   ├── interface.py
│   │   │       │   │   │   ├── isolve.py
│   │   │       │   │   │   ├── matfuncs.py
│   │   │       │   │   │   └── tests
│   │   │       │   │   │       ├── __init__.py
│   │   │       │   │   │       ├── propack_test_data.npz
│   │   │       │   │   │       ├── test_expm_multiply.py
│   │   │       │   │   │       ├── test_interface.py
│   │   │       │   │   │       ├── test_matfuncs.py
│   │   │       │   │   │       ├── test_norm.py
│   │   │       │   │   │       ├── test_onenormest.py
│   │   │       │   │   │       ├── test_propack.py
│   │   │       │   │   │       └── test_pydata_sparse.py
│   │   │       │   │   ├── sparsetools.py
│   │   │       │   │   ├── spfuncs.py
│   │   │       │   │   ├── sputils.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── data
│   │   │       │   │       │   ├── csc_py2.npz
│   │   │       │   │       │   └── csc_py3.npz
│   │   │       │   │       ├── test_array_api.py
│   │   │       │   │       ├── test_base.py
│   │   │       │   │       ├── test_construct.py
│   │   │       │   │       ├── test_csc.py
│   │   │       │   │       ├── test_csr.py
│   │   │       │   │       ├── test_extract.py
│   │   │       │   │       ├── test_matrix_io.py
│   │   │       │   │       ├── test_sparsetools.py
│   │   │       │   │       ├── test_spfuncs.py
│   │   │       │   │       └── test_sputils.py
│   │   │       │   ├── spatial
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _ckdtree.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _ckdtree.cp311-win_amd64.pyd
│   │   │       │   │   ├── _ckdtree.pyi
│   │   │       │   │   ├── _distance_pybind.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _distance_pybind.cp311-win_amd64.pyd
│   │   │       │   │   ├── _distance_wrap.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _distance_wrap.cp311-win_amd64.pyd
│   │   │       │   │   ├── _geometric_slerp.py
│   │   │       │   │   ├── _hausdorff.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _hausdorff.cp311-win_amd64.pyd
│   │   │       │   │   ├── _kdtree.py
│   │   │       │   │   ├── _plotutils.py
│   │   │       │   │   ├── _procrustes.py
│   │   │       │   │   ├── _qhull.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _qhull.cp311-win_amd64.pyd
│   │   │       │   │   ├── _qhull.pyi
│   │   │       │   │   ├── _spherical_voronoi.py
│   │   │       │   │   ├── _voronoi.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _voronoi.cp311-win_amd64.pyd
│   │   │       │   │   ├── _voronoi.pyi
│   │   │       │   │   ├── ckdtree.py
│   │   │       │   │   ├── distance.py
│   │   │       │   │   ├── distance.pyi
│   │   │       │   │   ├── kdtree.py
│   │   │       │   │   ├── qhull.py
│   │   │       │   │   ├── qhull_src
│   │   │       │   │   │   └── COPYING.txt
│   │   │       │   │   ├── tests
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── data
│   │   │       │   │   │   │   ├── cdist-X1.txt
│   │   │       │   │   │   │   ├── cdist-X2.txt
│   │   │       │   │   │   │   ├── degenerate_pointset.npz
│   │   │       │   │   │   │   ├── iris.txt
│   │   │       │   │   │   │   ├── pdist-boolean-inp.txt
│   │   │       │   │   │   │   ├── pdist-chebyshev-ml-iris.txt
│   │   │       │   │   │   │   ├── pdist-chebyshev-ml.txt
│   │   │       │   │   │   │   ├── pdist-cityblock-ml-iris.txt
│   │   │       │   │   │   │   ├── pdist-cityblock-ml.txt
│   │   │       │   │   │   │   ├── pdist-correlation-ml-iris.txt
│   │   │       │   │   │   │   ├── pdist-correlation-ml.txt
│   │   │       │   │   │   │   ├── pdist-cosine-ml-iris.txt
│   │   │       │   │   │   │   ├── pdist-cosine-ml.txt
│   │   │       │   │   │   │   ├── pdist-double-inp.txt
│   │   │       │   │   │   │   ├── pdist-euclidean-ml-iris.txt
│   │   │       │   │   │   │   ├── pdist-euclidean-ml.txt
│   │   │       │   │   │   │   ├── pdist-hamming-ml.txt
│   │   │       │   │   │   │   ├── pdist-jaccard-ml.txt
│   │   │       │   │   │   │   ├── pdist-jensenshannon-ml-iris.txt
│   │   │       │   │   │   │   ├── pdist-jensenshannon-ml.txt
│   │   │       │   │   │   │   ├── pdist-minkowski-3.2-ml-iris.txt
│   │   │       │   │   │   │   ├── pdist-minkowski-3.2-ml.txt
│   │   │       │   │   │   │   ├── pdist-minkowski-5.8-ml-iris.txt
│   │   │       │   │   │   │   ├── pdist-seuclidean-ml-iris.txt
│   │   │       │   │   │   │   ├── pdist-seuclidean-ml.txt
│   │   │       │   │   │   │   ├── pdist-spearman-ml.txt
│   │   │       │   │   │   │   ├── random-bool-data.txt
│   │   │       │   │   │   │   ├── random-double-data.txt
│   │   │       │   │   │   │   ├── random-int-data.txt
│   │   │       │   │   │   │   ├── random-uint-data.txt
│   │   │       │   │   │   │   └── selfdual-4d-polytope.txt
│   │   │       │   │   │   ├── test__plotutils.py
│   │   │       │   │   │   ├── test__procrustes.py
│   │   │       │   │   │   ├── test_distance.py
│   │   │       │   │   │   ├── test_hausdorff.py
│   │   │       │   │   │   ├── test_kdtree.py
│   │   │       │   │   │   ├── test_qhull.py
│   │   │       │   │   │   ├── test_slerp.py
│   │   │       │   │   │   └── test_spherical_voronoi.py
│   │   │       │   │   └── transform
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── _rotation.cp311-win_amd64.dll.a
│   │   │       │   │       ├── _rotation.cp311-win_amd64.pyd
│   │   │       │   │       ├── _rotation.pyi
│   │   │       │   │       ├── _rotation_groups.py
│   │   │       │   │       ├── _rotation_spline.py
│   │   │       │   │       ├── rotation.py
│   │   │       │   │       └── tests
│   │   │       │   │           ├── __init__.py
│   │   │       │   │           ├── test_rotation.py
│   │   │       │   │           ├── test_rotation_groups.py
│   │   │       │   │           └── test_rotation_spline.py
│   │   │       │   ├── special
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _add_newdocs.py
│   │   │       │   │   ├── _basic.py
│   │   │       │   │   ├── _comb.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _comb.cp311-win_amd64.pyd
│   │   │       │   │   ├── _ellip_harm.py
│   │   │       │   │   ├── _ellip_harm_2.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _ellip_harm_2.cp311-win_amd64.pyd
│   │   │       │   │   ├── _lambertw.py
│   │   │       │   │   ├── _logsumexp.py
│   │   │       │   │   ├── _mptestutils.py
│   │   │       │   │   ├── _orthogonal.py
│   │   │       │   │   ├── _orthogonal.pyi
│   │   │       │   │   ├── _precompute
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── cosine_cdf.py
│   │   │       │   │   │   ├── expn_asy.py
│   │   │       │   │   │   ├── gammainc_asy.py
│   │   │       │   │   │   ├── gammainc_data.py
│   │   │       │   │   │   ├── lambertw.py
│   │   │       │   │   │   ├── loggamma.py
│   │   │       │   │   │   ├── struve_convergence.py
│   │   │       │   │   │   ├── utils.py
│   │   │       │   │   │   ├── wright_bessel.py
│   │   │       │   │   │   ├── wright_bessel_data.py
│   │   │       │   │   │   ├── wrightomega.py
│   │   │       │   │   │   └── zetac.py
│   │   │       │   │   ├── _sf_error.py
│   │   │       │   │   ├── _specfun.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _specfun.cp311-win_amd64.pyd
│   │   │       │   │   ├── _spfun_stats.py
│   │   │       │   │   ├── _spherical_bessel.py
│   │   │       │   │   ├── _test_internal.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _test_internal.cp311-win_amd64.pyd
│   │   │       │   │   ├── _test_internal.pyi
│   │   │       │   │   ├── _testutils.py
│   │   │       │   │   ├── _ufuncs.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _ufuncs.cp311-win_amd64.pyd
│   │   │       │   │   ├── _ufuncs.pyi
│   │   │       │   │   ├── _ufuncs.pyx
│   │   │       │   │   ├── _ufuncs_cxx.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _ufuncs_cxx.cp311-win_amd64.pyd
│   │   │       │   │   ├── _ufuncs_cxx.pxd
│   │   │       │   │   ├── _ufuncs_cxx.pyx
│   │   │       │   │   ├── _ufuncs_cxx_defs.h
│   │   │       │   │   ├── _ufuncs_defs.h
│   │   │       │   │   ├── add_newdocs.py
│   │   │       │   │   ├── basic.py
│   │   │       │   │   ├── cython_special.cp311-win_amd64.dll.a
│   │   │       │   │   ├── cython_special.cp311-win_amd64.pyd
│   │   │       │   │   ├── cython_special.pxd
│   │   │       │   │   ├── cython_special.pyi
│   │   │       │   │   ├── cython_special.pyx
│   │   │       │   │   ├── orthogonal.py
│   │   │       │   │   ├── sf_error.py
│   │   │       │   │   ├── specfun.py
│   │   │       │   │   ├── spfun_stats.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── data
│   │   │       │   │       │   ├── boost.npz
│   │   │       │   │       │   ├── gsl.npz
│   │   │       │   │       │   └── local.npz
│   │   │       │   │       ├── test_basic.py
│   │   │       │   │       ├── test_bdtr.py
│   │   │       │   │       ├── test_boxcox.py
│   │   │       │   │       ├── test_cdflib.py
│   │   │       │   │       ├── test_cdft_asymptotic.py
│   │   │       │   │       ├── test_cosine_distr.py
│   │   │       │   │       ├── test_cython_special.py
│   │   │       │   │       ├── test_data.py
│   │   │       │   │       ├── test_dd.py
│   │   │       │   │       ├── test_digamma.py
│   │   │       │   │       ├── test_ellip_harm.py
│   │   │       │   │       ├── test_erfinv.py
│   │   │       │   │       ├── test_exponential_integrals.py
│   │   │       │   │       ├── test_faddeeva.py
│   │   │       │   │       ├── test_gamma.py
│   │   │       │   │       ├── test_gammainc.py
│   │   │       │   │       ├── test_hyp2f1.py
│   │   │       │   │       ├── test_hypergeometric.py
│   │   │       │   │       ├── test_kolmogorov.py
│   │   │       │   │       ├── test_lambertw.py
│   │   │       │   │       ├── test_log_softmax.py
│   │   │       │   │       ├── test_loggamma.py
│   │   │       │   │       ├── test_logit.py
│   │   │       │   │       ├── test_logsumexp.py
│   │   │       │   │       ├── test_mpmath.py
│   │   │       │   │       ├── test_nan_inputs.py
│   │   │       │   │       ├── test_ndtr.py
│   │   │       │   │       ├── test_ndtri_exp.py
│   │   │       │   │       ├── test_orthogonal.py
│   │   │       │   │       ├── test_orthogonal_eval.py
│   │   │       │   │       ├── test_owens_t.py
│   │   │       │   │       ├── test_pcf.py
│   │   │       │   │       ├── test_pdtr.py
│   │   │       │   │       ├── test_powm1.py
│   │   │       │   │       ├── test_precompute_expn_asy.py
│   │   │       │   │       ├── test_precompute_gammainc.py
│   │   │       │   │       ├── test_precompute_utils.py
│   │   │       │   │       ├── test_round.py
│   │   │       │   │       ├── test_sf_error.py
│   │   │       │   │       ├── test_sici.py
│   │   │       │   │       ├── test_spence.py
│   │   │       │   │       ├── test_spfun_stats.py
│   │   │       │   │       ├── test_sph_harm.py
│   │   │       │   │       ├── test_spherical_bessel.py
│   │   │       │   │       ├── test_trig.py
│   │   │       │   │       ├── test_wright_bessel.py
│   │   │       │   │       ├── test_wrightomega.py
│   │   │       │   │       └── test_zeta.py
│   │   │       │   ├── special.pxd
│   │   │       │   ├── stats
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _axis_nan_policy.py
│   │   │       │   │   ├── _biasedurn.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _biasedurn.cp311-win_amd64.pyd
│   │   │       │   │   ├── _biasedurn.pxd
│   │   │       │   │   ├── _binned_statistic.py
│   │   │       │   │   ├── _binomtest.py
│   │   │       │   │   ├── _boost
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── beta_ufunc.cp311-win_amd64.dll.a
│   │   │       │   │   │   ├── beta_ufunc.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── binom_ufunc.cp311-win_amd64.dll.a
│   │   │       │   │   │   ├── binom_ufunc.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── hypergeom_ufunc.cp311-win_amd64.dll.a
│   │   │       │   │   │   ├── hypergeom_ufunc.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── invgauss_ufunc.cp311-win_amd64.dll.a
│   │   │       │   │   │   ├── invgauss_ufunc.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── nbinom_ufunc.cp311-win_amd64.dll.a
│   │   │       │   │   │   ├── nbinom_ufunc.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── ncf_ufunc.cp311-win_amd64.dll.a
│   │   │       │   │   │   ├── ncf_ufunc.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── nct_ufunc.cp311-win_amd64.dll.a
│   │   │       │   │   │   ├── nct_ufunc.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── ncx2_ufunc.cp311-win_amd64.dll.a
│   │   │       │   │   │   ├── ncx2_ufunc.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── skewnorm_ufunc.cp311-win_amd64.dll.a
│   │   │       │   │   │   └── skewnorm_ufunc.cp311-win_amd64.pyd
│   │   │       │   │   ├── _common.py
│   │   │       │   │   ├── _constants.py
│   │   │       │   │   ├── _continuous_distns.py
│   │   │       │   │   ├── _covariance.py
│   │   │       │   │   ├── _crosstab.py
│   │   │       │   │   ├── _discrete_distns.py
│   │   │       │   │   ├── _distn_infrastructure.py
│   │   │       │   │   ├── _distr_params.py
│   │   │       │   │   ├── _entropy.py
│   │   │       │   │   ├── _fit.py
│   │   │       │   │   ├── _generate_pyx.py
│   │   │       │   │   ├── _hypotests.py
│   │   │       │   │   ├── _kde.py
│   │   │       │   │   ├── _ksstats.py
│   │   │       │   │   ├── _levy_stable
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── levyst.cp311-win_amd64.dll.a
│   │   │       │   │   │   └── levyst.cp311-win_amd64.pyd
│   │   │       │   │   ├── _mannwhitneyu.py
│   │   │       │   │   ├── _morestats.py
│   │   │       │   │   ├── _mstats_basic.py
│   │   │       │   │   ├── _mstats_extras.py
│   │   │       │   │   ├── _multivariate.py
│   │   │       │   │   ├── _mvn.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _mvn.cp311-win_amd64.pyd
│   │   │       │   │   ├── _odds_ratio.py
│   │   │       │   │   ├── _page_trend_test.py
│   │   │       │   │   ├── _qmc.py
│   │   │       │   │   ├── _qmc_cy.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _qmc_cy.cp311-win_amd64.pyd
│   │   │       │   │   ├── _qmc_cy.pyi
│   │   │       │   │   ├── _rcont
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── rcont.cp311-win_amd64.dll.a
│   │   │       │   │   │   └── rcont.cp311-win_amd64.pyd
│   │   │       │   │   ├── _relative_risk.py
│   │   │       │   │   ├── _resampling.py
│   │   │       │   │   ├── _result_classes.py
│   │   │       │   │   ├── _rvs_sampling.py
│   │   │       │   │   ├── _sobol.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _sobol.cp311-win_amd64.pyd
│   │   │       │   │   ├── _sobol.pyi
│   │   │       │   │   ├── _sobol_direction_numbers.npz
│   │   │       │   │   ├── _statlib.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _statlib.cp311-win_amd64.pyd
│   │   │       │   │   ├── _stats.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _stats.cp311-win_amd64.pyd
│   │   │       │   │   ├── _stats.pxd
│   │   │       │   │   ├── _stats_mstats_common.py
│   │   │       │   │   ├── _stats_py.py
│   │   │       │   │   ├── _stats_pythran.cp311-win_amd64.dll.a
│   │   │       │   │   ├── _stats_pythran.cp311-win_amd64.pyd
│   │   │       │   │   ├── _tukeylambda_stats.py
│   │   │       │   │   ├── _unuran
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── unuran.pxd
│   │   │       │   │   │   ├── unuran_wrapper.cp311-win_amd64.dll.a
│   │   │       │   │   │   ├── unuran_wrapper.cp311-win_amd64.pyd
│   │   │       │   │   │   └── unuran_wrapper.pyi
│   │   │       │   │   ├── _variation.py
│   │   │       │   │   ├── _warnings_errors.py
│   │   │       │   │   ├── biasedurn.py
│   │   │       │   │   ├── contingency.py
│   │   │       │   │   ├── distributions.py
│   │   │       │   │   ├── kde.py
│   │   │       │   │   ├── morestats.py
│   │   │       │   │   ├── mstats.py
│   │   │       │   │   ├── mstats_basic.py
│   │   │       │   │   ├── mstats_extras.py
│   │   │       │   │   ├── mvn.py
│   │   │       │   │   ├── qmc.py
│   │   │       │   │   ├── sampling.py
│   │   │       │   │   ├── statlib.py
│   │   │       │   │   ├── stats.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── common_tests.py
│   │   │       │   │       ├── data
│   │   │       │   │       │   ├── fisher_exact_results_from_r.py
│   │   │       │   │       │   ├── levy_stable
│   │   │       │   │       │   │   ├── stable-Z1-cdf-sample-data.npy
│   │   │       │   │       │   │   ├── stable-Z1-pdf-sample-data.npy
│   │   │       │   │       │   │   └── stable-loc-scale-sample-data.npy
│   │   │       │   │       │   ├── nist_anova
│   │   │       │   │       │   │   ├── AtmWtAg.dat
│   │   │       │   │       │   │   ├── SiRstv.dat
│   │   │       │   │       │   │   ├── SmLs01.dat
│   │   │       │   │       │   │   ├── SmLs02.dat
│   │   │       │   │       │   │   ├── SmLs03.dat
│   │   │       │   │       │   │   ├── SmLs04.dat
│   │   │       │   │       │   │   ├── SmLs05.dat
│   │   │       │   │       │   │   ├── SmLs06.dat
│   │   │       │   │       │   │   ├── SmLs07.dat
│   │   │       │   │       │   │   ├── SmLs08.dat
│   │   │       │   │       │   │   └── SmLs09.dat
│   │   │       │   │       │   ├── nist_linregress
│   │   │       │   │       │   │   └── Norris.dat
│   │   │       │   │       │   └── studentized_range_mpmath_ref.json
│   │   │       │   │       ├── test_axis_nan_policy.py
│   │   │       │   │       ├── test_binned_statistic.py
│   │   │       │   │       ├── test_boost_ufuncs.py
│   │   │       │   │       ├── test_contingency.py
│   │   │       │   │       ├── test_continuous_basic.py
│   │   │       │   │       ├── test_crosstab.py
│   │   │       │   │       ├── test_discrete_basic.py
│   │   │       │   │       ├── test_discrete_distns.py
│   │   │       │   │       ├── test_distributions.py
│   │   │       │   │       ├── test_entropy.py
│   │   │       │   │       ├── test_fit.py
│   │   │       │   │       ├── test_hypotests.py
│   │   │       │   │       ├── test_kdeoth.py
│   │   │       │   │       ├── test_morestats.py
│   │   │       │   │       ├── test_mstats_basic.py
│   │   │       │   │       ├── test_mstats_extras.py
│   │   │       │   │       ├── test_multivariate.py
│   │   │       │   │       ├── test_odds_ratio.py
│   │   │       │   │       ├── test_qmc.py
│   │   │       │   │       ├── test_rank.py
│   │   │       │   │       ├── test_relative_risk.py
│   │   │       │   │       ├── test_resampling.py
│   │   │       │   │       ├── test_sampling.py
│   │   │       │   │       ├── test_stats.py
│   │   │       │   │       ├── test_tukeylambda_stats.py
│   │   │       │   │       └── test_variation.py
│   │   │       │   └── version.py
│   │   │       ├── scipy-1.10.1-cp311-cp311-win_amd64.whl
│   │   │       ├── scipy-1.10.1.dist-info
│   │   │       │   ├── DELVEWHEEL
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── LICENSE.txt
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── REQUESTED
│   │   │       │   └── WHEEL
│   │   │       ├── scipy.libs
│   │   │       │   └── libopenblas-802f9ed1179cb9c9b03d67ff79f48187.dll
│   │   │       ├── setuptools
│   │   │       │   ├── __init__.py
│   │   │       │   ├── _deprecation_warning.py
│   │   │       │   ├── _distutils
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _collections.py
│   │   │       │   │   ├── _functools.py
│   │   │       │   │   ├── _macos_compat.py
│   │   │       │   │   ├── _msvccompiler.py
│   │   │       │   │   ├── archive_util.py
│   │   │       │   │   ├── bcppcompiler.py
│   │   │       │   │   ├── ccompiler.py
│   │   │       │   │   ├── cmd.py
│   │   │       │   │   ├── command
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _framework_compat.py
│   │   │       │   │   │   ├── bdist.py
│   │   │       │   │   │   ├── bdist_dumb.py
│   │   │       │   │   │   ├── bdist_rpm.py
│   │   │       │   │   │   ├── build.py
│   │   │       │   │   │   ├── build_clib.py
│   │   │       │   │   │   ├── build_ext.py
│   │   │       │   │   │   ├── build_py.py
│   │   │       │   │   │   ├── build_scripts.py
│   │   │       │   │   │   ├── check.py
│   │   │       │   │   │   ├── clean.py
│   │   │       │   │   │   ├── config.py
│   │   │       │   │   │   ├── install.py
│   │   │       │   │   │   ├── install_data.py
│   │   │       │   │   │   ├── install_egg_info.py
│   │   │       │   │   │   ├── install_headers.py
│   │   │       │   │   │   ├── install_lib.py
│   │   │       │   │   │   ├── install_scripts.py
│   │   │       │   │   │   ├── py37compat.py
│   │   │       │   │   │   ├── register.py
│   │   │       │   │   │   ├── sdist.py
│   │   │       │   │   │   └── upload.py
│   │   │       │   │   ├── config.py
│   │   │       │   │   ├── core.py
│   │   │       │   │   ├── cygwinccompiler.py
│   │   │       │   │   ├── debug.py
│   │   │       │   │   ├── dep_util.py
│   │   │       │   │   ├── dir_util.py
│   │   │       │   │   ├── dist.py
│   │   │       │   │   ├── errors.py
│   │   │       │   │   ├── extension.py
│   │   │       │   │   ├── fancy_getopt.py
│   │   │       │   │   ├── file_util.py
│   │   │       │   │   ├── filelist.py
│   │   │       │   │   ├── log.py
│   │   │       │   │   ├── msvc9compiler.py
│   │   │       │   │   ├── msvccompiler.py
│   │   │       │   │   ├── py38compat.py
│   │   │       │   │   ├── py39compat.py
│   │   │       │   │   ├── spawn.py
│   │   │       │   │   ├── sysconfig.py
│   │   │       │   │   ├── text_file.py
│   │   │       │   │   ├── unixccompiler.py
│   │   │       │   │   ├── util.py
│   │   │       │   │   ├── version.py
│   │   │       │   │   └── versionpredicate.py
│   │   │       │   ├── _entry_points.py
│   │   │       │   ├── _imp.py
│   │   │       │   ├── _importlib.py
│   │   │       │   ├── _itertools.py
│   │   │       │   ├── _path.py
│   │   │       │   ├── _reqs.py
│   │   │       │   ├── _vendor
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── importlib_metadata
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _adapters.py
│   │   │       │   │   │   ├── _collections.py
│   │   │       │   │   │   ├── _compat.py
│   │   │       │   │   │   ├── _functools.py
│   │   │       │   │   │   ├── _itertools.py
│   │   │       │   │   │   ├── _meta.py
│   │   │       │   │   │   └── _text.py
│   │   │       │   │   ├── importlib_resources
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _adapters.py
│   │   │       │   │   │   ├── _common.py
│   │   │       │   │   │   ├── _compat.py
│   │   │       │   │   │   ├── _itertools.py
│   │   │       │   │   │   ├── _legacy.py
│   │   │       │   │   │   ├── abc.py
│   │   │       │   │   │   ├── readers.py
│   │   │       │   │   │   └── simple.py
│   │   │       │   │   ├── jaraco
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── context.py
│   │   │       │   │   │   ├── functools.py
│   │   │       │   │   │   └── text
│   │   │       │   │   │       └── __init__.py
│   │   │       │   │   ├── more_itertools
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── more.py
│   │   │       │   │   │   └── recipes.py
│   │   │       │   │   ├── ordered_set.py
│   │   │       │   │   ├── packaging
│   │   │       │   │   │   ├── __about__.py
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _manylinux.py
│   │   │       │   │   │   ├── _musllinux.py
│   │   │       │   │   │   ├── _structures.py
│   │   │       │   │   │   ├── markers.py
│   │   │       │   │   │   ├── requirements.py
│   │   │       │   │   │   ├── specifiers.py
│   │   │       │   │   │   ├── tags.py
│   │   │       │   │   │   ├── utils.py
│   │   │       │   │   │   └── version.py
│   │   │       │   │   ├── pyparsing
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── actions.py
│   │   │       │   │   │   ├── common.py
│   │   │       │   │   │   ├── core.py
│   │   │       │   │   │   ├── diagram
│   │   │       │   │   │   │   └── __init__.py
│   │   │       │   │   │   ├── exceptions.py
│   │   │       │   │   │   ├── helpers.py
│   │   │       │   │   │   ├── results.py
│   │   │       │   │   │   ├── testing.py
│   │   │       │   │   │   ├── unicode.py
│   │   │       │   │   │   └── util.py
│   │   │       │   │   ├── tomli
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _parser.py
│   │   │       │   │   │   ├── _re.py
│   │   │       │   │   │   └── _types.py
│   │   │       │   │   ├── typing_extensions.py
│   │   │       │   │   └── zipp.py
│   │   │       │   ├── archive_util.py
│   │   │       │   ├── build_meta.py
│   │   │       │   ├── cli-32.exe
│   │   │       │   ├── cli-64.exe
│   │   │       │   ├── cli-arm64.exe
│   │   │       │   ├── cli.exe
│   │   │       │   ├── command
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── alias.py
│   │   │       │   │   ├── bdist_egg.py
│   │   │       │   │   ├── bdist_rpm.py
│   │   │       │   │   ├── build.py
│   │   │       │   │   ├── build_clib.py
│   │   │       │   │   ├── build_ext.py
│   │   │       │   │   ├── build_py.py
│   │   │       │   │   ├── develop.py
│   │   │       │   │   ├── dist_info.py
│   │   │       │   │   ├── easy_install.py
│   │   │       │   │   ├── editable_wheel.py
│   │   │       │   │   ├── egg_info.py
│   │   │       │   │   ├── install.py
│   │   │       │   │   ├── install_egg_info.py
│   │   │       │   │   ├── install_lib.py
│   │   │       │   │   ├── install_scripts.py
│   │   │       │   │   ├── launcher manifest.xml
│   │   │       │   │   ├── py36compat.py
│   │   │       │   │   ├── register.py
│   │   │       │   │   ├── rotate.py
│   │   │       │   │   ├── saveopts.py
│   │   │       │   │   ├── sdist.py
│   │   │       │   │   ├── setopt.py
│   │   │       │   │   ├── test.py
│   │   │       │   │   ├── upload.py
│   │   │       │   │   └── upload_docs.py
│   │   │       │   ├── config
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _apply_pyprojecttoml.py
│   │   │       │   │   ├── _validate_pyproject
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── error_reporting.py
│   │   │       │   │   │   ├── extra_validations.py
│   │   │       │   │   │   ├── fastjsonschema_exceptions.py
│   │   │       │   │   │   ├── fastjsonschema_validations.py
│   │   │       │   │   │   └── formats.py
│   │   │       │   │   ├── expand.py
│   │   │       │   │   ├── pyprojecttoml.py
│   │   │       │   │   └── setupcfg.py
│   │   │       │   ├── dep_util.py
│   │   │       │   ├── depends.py
│   │   │       │   ├── discovery.py
│   │   │       │   ├── dist.py
│   │   │       │   ├── errors.py
│   │   │       │   ├── extension.py
│   │   │       │   ├── extern
│   │   │       │   │   └── __init__.py
│   │   │       │   ├── glob.py
│   │   │       │   ├── gui-32.exe
│   │   │       │   ├── gui-64.exe
│   │   │       │   ├── gui-arm64.exe
│   │   │       │   ├── gui.exe
│   │   │       │   ├── installer.py
│   │   │       │   ├── launch.py
│   │   │       │   ├── logging.py
│   │   │       │   ├── monkey.py
│   │   │       │   ├── msvc.py
│   │   │       │   ├── namespaces.py
│   │   │       │   ├── package_index.py
│   │   │       │   ├── py34compat.py
│   │   │       │   ├── sandbox.py
│   │   │       │   ├── script (dev).tmpl
│   │   │       │   ├── script.tmpl
│   │   │       │   ├── unicode_utils.py
│   │   │       │   ├── version.py
│   │   │       │   ├── wheel.py
│   │   │       │   └── windows_support.py
│   │   │       ├── setuptools-65.5.0.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── LICENSE
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── REQUESTED
│   │   │       │   ├── WHEEL
│   │   │       │   ├── entry_points.txt
│   │   │       │   └── top_level.txt
│   │   │       ├── six-1.17.0.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── LICENSE
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   └── top_level.txt
│   │   │       ├── six.py
│   │   │       ├── sklearn
│   │   │       │   ├── .libs
│   │   │       │   │   ├── msvcp140.dll
│   │   │       │   │   └── vcomp140.dll
│   │   │       │   ├── __check_build
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   └── _check_build.cp311-win_amd64.pyd
│   │   │       │   ├── __init__.py
│   │   │       │   ├── _build_utils
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── openmp_helpers.py
│   │   │       │   │   └── pre_build_helpers.py
│   │   │       │   ├── _config.py
│   │   │       │   ├── _distributor_init.py
│   │   │       │   ├── _isotonic.cp311-win_amd64.pyd
│   │   │       │   ├── _loss
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _loss.cp311-win_amd64.pyd
│   │   │       │   │   ├── _loss.pxd
│   │   │       │   │   ├── link.py
│   │   │       │   │   ├── loss.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── test_link.py
│   │   │       │   │       └── test_loss.py
│   │   │       │   ├── _min_dependencies.py
│   │   │       │   ├── base.py
│   │   │       │   ├── calibration.py
│   │   │       │   ├── cluster
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _affinity_propagation.py
│   │   │       │   │   ├── _agglomerative.py
│   │   │       │   │   ├── _bicluster.py
│   │   │       │   │   ├── _birch.py
│   │   │       │   │   ├── _bisect_k_means.py
│   │   │       │   │   ├── _dbscan.py
│   │   │       │   │   ├── _dbscan_inner.cp311-win_amd64.pyd
│   │   │       │   │   ├── _feature_agglomeration.py
│   │   │       │   │   ├── _hdbscan
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _linkage.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── _reachability.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── _tree.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── _tree.pxd
│   │   │       │   │   │   ├── hdbscan.py
│   │   │       │   │   │   └── tests
│   │   │       │   │   │       ├── __init__.py
│   │   │       │   │   │       └── test_reachibility.py
│   │   │       │   │   ├── _hierarchical_fast.cp311-win_amd64.pyd
│   │   │       │   │   ├── _hierarchical_fast.pxd
│   │   │       │   │   ├── _k_means_common.cp311-win_amd64.pyd
│   │   │       │   │   ├── _k_means_common.pxd
│   │   │       │   │   ├── _k_means_elkan.cp311-win_amd64.pyd
│   │   │       │   │   ├── _k_means_lloyd.cp311-win_amd64.pyd
│   │   │       │   │   ├── _k_means_minibatch.cp311-win_amd64.pyd
│   │   │       │   │   ├── _kmeans.py
│   │   │       │   │   ├── _mean_shift.py
│   │   │       │   │   ├── _optics.py
│   │   │       │   │   ├── _spectral.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── common.py
│   │   │       │   │       ├── test_affinity_propagation.py
│   │   │       │   │       ├── test_bicluster.py
│   │   │       │   │       ├── test_birch.py
│   │   │       │   │       ├── test_bisect_k_means.py
│   │   │       │   │       ├── test_dbscan.py
│   │   │       │   │       ├── test_feature_agglomeration.py
│   │   │       │   │       ├── test_hdbscan.py
│   │   │       │   │       ├── test_hierarchical.py
│   │   │       │   │       ├── test_k_means.py
│   │   │       │   │       ├── test_mean_shift.py
│   │   │       │   │       ├── test_optics.py
│   │   │       │   │       └── test_spectral.py
│   │   │       │   ├── compose
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _column_transformer.py
│   │   │       │   │   ├── _target.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── test_column_transformer.py
│   │   │       │   │       └── test_target.py
│   │   │       │   ├── conftest.py
│   │   │       │   ├── covariance
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _elliptic_envelope.py
│   │   │       │   │   ├── _empirical_covariance.py
│   │   │       │   │   ├── _graph_lasso.py
│   │   │       │   │   ├── _robust_covariance.py
│   │   │       │   │   ├── _shrunk_covariance.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── test_covariance.py
│   │   │       │   │       ├── test_elliptic_envelope.py
│   │   │       │   │       ├── test_graphical_lasso.py
│   │   │       │   │       └── test_robust_covariance.py
│   │   │       │   ├── cross_decomposition
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _pls.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       └── test_pls.py
│   │   │       │   ├── datasets
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _arff_parser.py
│   │   │       │   │   ├── _base.py
│   │   │       │   │   ├── _california_housing.py
│   │   │       │   │   ├── _covtype.py
│   │   │       │   │   ├── _kddcup99.py
│   │   │       │   │   ├── _lfw.py
│   │   │       │   │   ├── _olivetti_faces.py
│   │   │       │   │   ├── _openml.py
│   │   │       │   │   ├── _rcv1.py
│   │   │       │   │   ├── _samples_generator.py
│   │   │       │   │   ├── _species_distributions.py
│   │   │       │   │   ├── _svmlight_format_fast.cp311-win_amd64.pyd
│   │   │       │   │   ├── _svmlight_format_io.py
│   │   │       │   │   ├── _twenty_newsgroups.py
│   │   │       │   │   ├── data
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── boston_house_prices.csv
│   │   │       │   │   │   ├── breast_cancer.csv
│   │   │       │   │   │   ├── diabetes_data_raw.csv.gz
│   │   │       │   │   │   ├── diabetes_target.csv.gz
│   │   │       │   │   │   ├── digits.csv.gz
│   │   │       │   │   │   ├── iris.csv
│   │   │       │   │   │   ├── linnerud_exercise.csv
│   │   │       │   │   │   ├── linnerud_physiological.csv
│   │   │       │   │   │   └── wine_data.csv
│   │   │       │   │   ├── descr
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── breast_cancer.rst
│   │   │       │   │   │   ├── california_housing.rst
│   │   │       │   │   │   ├── covtype.rst
│   │   │       │   │   │   ├── diabetes.rst
│   │   │       │   │   │   ├── digits.rst
│   │   │       │   │   │   ├── iris.rst
│   │   │       │   │   │   ├── kddcup99.rst
│   │   │       │   │   │   ├── lfw.rst
│   │   │       │   │   │   ├── linnerud.rst
│   │   │       │   │   │   ├── olivetti_faces.rst
│   │   │       │   │   │   ├── rcv1.rst
│   │   │       │   │   │   ├── twenty_newsgroups.rst
│   │   │       │   │   │   └── wine_data.rst
│   │   │       │   │   ├── images
│   │   │       │   │   │   ├── README.txt
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── china.jpg
│   │   │       │   │   │   └── flower.jpg
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── conftest.py
│   │   │       │   │       ├── data
│   │   │       │   │       │   ├── __init__.py
│   │   │       │   │       │   ├── openml
│   │   │       │   │       │   │   ├── __init__.py
│   │   │       │   │       │   │   ├── id_1
│   │   │       │   │       │   │   │   ├── __init__.py
│   │   │       │   │       │   │   │   ├── api-v1-jd-1.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdf-1.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdq-1.json.gz
│   │   │       │   │       │   │   │   └── data-v1-dl-1.arff.gz
│   │   │       │   │       │   │   ├── id_1119
│   │   │       │   │       │   │   │   ├── __init__.py
│   │   │       │   │       │   │   │   ├── api-v1-jd-1119.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdf-1119.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdl-dn-adult-census-l-2-dv-1.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdl-dn-adult-census-l-2-s-act-.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdq-1119.json.gz
│   │   │       │   │       │   │   │   └── data-v1-dl-54002.arff.gz
│   │   │       │   │       │   │   ├── id_1590
│   │   │       │   │       │   │   │   ├── __init__.py
│   │   │       │   │       │   │   │   ├── api-v1-jd-1590.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdf-1590.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdq-1590.json.gz
│   │   │       │   │       │   │   │   └── data-v1-dl-1595261.arff.gz
│   │   │       │   │       │   │   ├── id_2
│   │   │       │   │       │   │   │   ├── __init__.py
│   │   │       │   │       │   │   │   ├── api-v1-jd-2.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdf-2.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdl-dn-anneal-l-2-dv-1.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdl-dn-anneal-l-2-s-act-.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdq-2.json.gz
│   │   │       │   │       │   │   │   └── data-v1-dl-1666876.arff.gz
│   │   │       │   │       │   │   ├── id_292
│   │   │       │   │       │   │   │   ├── __init__.py
│   │   │       │   │       │   │   │   ├── api-v1-jd-292.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jd-40981.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdf-292.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdf-40981.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdl-dn-australian-l-2-dv-1-s-dact.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdl-dn-australian-l-2-dv-1.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdl-dn-australian-l-2-s-act-.json.gz
│   │   │       │   │       │   │   │   └── data-v1-dl-49822.arff.gz
│   │   │       │   │       │   │   ├── id_3
│   │   │       │   │       │   │   │   ├── __init__.py
│   │   │       │   │       │   │   │   ├── api-v1-jd-3.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdf-3.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdq-3.json.gz
│   │   │       │   │       │   │   │   └── data-v1-dl-3.arff.gz
│   │   │       │   │       │   │   ├── id_40589
│   │   │       │   │       │   │   │   ├── __init__.py
│   │   │       │   │       │   │   │   ├── api-v1-jd-40589.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdf-40589.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdl-dn-emotions-l-2-dv-3.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdl-dn-emotions-l-2-s-act-.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdq-40589.json.gz
│   │   │       │   │       │   │   │   └── data-v1-dl-4644182.arff.gz
│   │   │       │   │       │   │   ├── id_40675
│   │   │       │   │       │   │   │   ├── __init__.py
│   │   │       │   │       │   │   │   ├── api-v1-jd-40675.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdf-40675.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdl-dn-glass2-l-2-dv-1-s-dact.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdl-dn-glass2-l-2-dv-1.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdl-dn-glass2-l-2-s-act-.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdq-40675.json.gz
│   │   │       │   │       │   │   │   └── data-v1-dl-4965250.arff.gz
│   │   │       │   │       │   │   ├── id_40945
│   │   │       │   │       │   │   │   ├── __init__.py
│   │   │       │   │       │   │   │   ├── api-v1-jd-40945.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdf-40945.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdq-40945.json.gz
│   │   │       │   │       │   │   │   └── data-v1-dl-16826755.arff.gz
│   │   │       │   │       │   │   ├── id_40966
│   │   │       │   │       │   │   │   ├── __init__.py
│   │   │       │   │       │   │   │   ├── api-v1-jd-40966.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdf-40966.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdl-dn-miceprotein-l-2-dv-4.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdl-dn-miceprotein-l-2-s-act-.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdq-40966.json.gz
│   │   │       │   │       │   │   │   └── data-v1-dl-17928620.arff.gz
│   │   │       │   │       │   │   ├── id_42074
│   │   │       │   │       │   │   │   ├── __init__.py
│   │   │       │   │       │   │   │   ├── api-v1-jd-42074.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdf-42074.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdq-42074.json.gz
│   │   │       │   │       │   │   │   └── data-v1-dl-21552912.arff.gz
│   │   │       │   │       │   │   ├── id_42585
│   │   │       │   │       │   │   │   ├── __init__.py
│   │   │       │   │       │   │   │   ├── api-v1-jd-42585.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdf-42585.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdq-42585.json.gz
│   │   │       │   │       │   │   │   └── data-v1-dl-21854866.arff.gz
│   │   │       │   │       │   │   ├── id_561
│   │   │       │   │       │   │   │   ├── __init__.py
│   │   │       │   │       │   │   │   ├── api-v1-jd-561.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdf-561.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdl-dn-cpu-l-2-dv-1.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdl-dn-cpu-l-2-s-act-.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdq-561.json.gz
│   │   │       │   │       │   │   │   └── data-v1-dl-52739.arff.gz
│   │   │       │   │       │   │   ├── id_61
│   │   │       │   │       │   │   │   ├── __init__.py
│   │   │       │   │       │   │   │   ├── api-v1-jd-61.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdf-61.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdl-dn-iris-l-2-dv-1.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdl-dn-iris-l-2-s-act-.json.gz
│   │   │       │   │       │   │   │   ├── api-v1-jdq-61.json.gz
│   │   │       │   │       │   │   │   └── data-v1-dl-61.arff.gz
│   │   │       │   │       │   │   └── id_62
│   │   │       │   │       │   │       ├── __init__.py
│   │   │       │   │       │   │       ├── api-v1-jd-62.json.gz
│   │   │       │   │       │   │       ├── api-v1-jdf-62.json.gz
│   │   │       │   │       │   │       ├── api-v1-jdq-62.json.gz
│   │   │       │   │       │   │       └── data-v1-dl-52352.arff.gz
│   │   │       │   │       │   ├── svmlight_classification.txt
│   │   │       │   │       │   ├── svmlight_invalid.txt
│   │   │       │   │       │   ├── svmlight_invalid_order.txt
│   │   │       │   │       │   └── svmlight_multilabel.txt
│   │   │       │   │       ├── test_20news.py
│   │   │       │   │       ├── test_arff_parser.py
│   │   │       │   │       ├── test_base.py
│   │   │       │   │       ├── test_california_housing.py
│   │   │       │   │       ├── test_common.py
│   │   │       │   │       ├── test_covtype.py
│   │   │       │   │       ├── test_kddcup99.py
│   │   │       │   │       ├── test_lfw.py
│   │   │       │   │       ├── test_olivetti_faces.py
│   │   │       │   │       ├── test_openml.py
│   │   │       │   │       ├── test_rcv1.py
│   │   │       │   │       ├── test_samples_generator.py
│   │   │       │   │       └── test_svmlight_format.py
│   │   │       │   ├── decomposition
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _base.py
│   │   │       │   │   ├── _cdnmf_fast.cp311-win_amd64.pyd
│   │   │       │   │   ├── _dict_learning.py
│   │   │       │   │   ├── _factor_analysis.py
│   │   │       │   │   ├── _fastica.py
│   │   │       │   │   ├── _incremental_pca.py
│   │   │       │   │   ├── _kernel_pca.py
│   │   │       │   │   ├── _lda.py
│   │   │       │   │   ├── _nmf.py
│   │   │       │   │   ├── _online_lda_fast.cp311-win_amd64.pyd
│   │   │       │   │   ├── _pca.py
│   │   │       │   │   ├── _sparse_pca.py
│   │   │       │   │   ├── _truncated_svd.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── test_dict_learning.py
│   │   │       │   │       ├── test_factor_analysis.py
│   │   │       │   │       ├── test_fastica.py
│   │   │       │   │       ├── test_incremental_pca.py
│   │   │       │   │       ├── test_kernel_pca.py
│   │   │       │   │       ├── test_nmf.py
│   │   │       │   │       ├── test_online_lda.py
│   │   │       │   │       ├── test_pca.py
│   │   │       │   │       ├── test_sparse_pca.py
│   │   │       │   │       └── test_truncated_svd.py
│   │   │       │   ├── discriminant_analysis.py
│   │   │       │   ├── dummy.py
│   │   │       │   ├── ensemble
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _bagging.py
│   │   │       │   │   ├── _base.py
│   │   │       │   │   ├── _forest.py
│   │   │       │   │   ├── _gb.py
│   │   │       │   │   ├── _gb_losses.py
│   │   │       │   │   ├── _gradient_boosting.cp311-win_amd64.pyd
│   │   │       │   │   ├── _hist_gradient_boosting
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _binning.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── _bitset.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── _bitset.pxd
│   │   │       │   │   │   ├── _gradient_boosting.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── _predictor.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── binning.py
│   │   │       │   │   │   ├── common.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── common.pxd
│   │   │       │   │   │   ├── gradient_boosting.py
│   │   │       │   │   │   ├── grower.py
│   │   │       │   │   │   ├── histogram.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── predictor.py
│   │   │       │   │   │   ├── splitting.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── tests
│   │   │       │   │   │   │   ├── __init__.py
│   │   │       │   │   │   │   ├── test_binning.py
│   │   │       │   │   │   │   ├── test_bitset.py
│   │   │       │   │   │   │   ├── test_compare_lightgbm.py
│   │   │       │   │   │   │   ├── test_gradient_boosting.py
│   │   │       │   │   │   │   ├── test_grower.py
│   │   │       │   │   │   │   ├── test_histogram.py
│   │   │       │   │   │   │   ├── test_monotonic_contraints.py
│   │   │       │   │   │   │   ├── test_predictor.py
│   │   │       │   │   │   │   ├── test_splitting.py
│   │   │       │   │   │   │   └── test_warm_start.py
│   │   │       │   │   │   └── utils.cp311-win_amd64.pyd
│   │   │       │   │   ├── _iforest.py
│   │   │       │   │   ├── _stacking.py
│   │   │       │   │   ├── _voting.py
│   │   │       │   │   ├── _weight_boosting.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── test_bagging.py
│   │   │       │   │       ├── test_base.py
│   │   │       │   │       ├── test_common.py
│   │   │       │   │       ├── test_forest.py
│   │   │       │   │       ├── test_gradient_boosting.py
│   │   │       │   │       ├── test_gradient_boosting_loss_functions.py
│   │   │       │   │       ├── test_iforest.py
│   │   │       │   │       ├── test_stacking.py
│   │   │       │   │       ├── test_voting.py
│   │   │       │   │       └── test_weight_boosting.py
│   │   │       │   ├── exceptions.py
│   │   │       │   ├── experimental
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── enable_halving_search_cv.py
│   │   │       │   │   ├── enable_hist_gradient_boosting.py
│   │   │       │   │   ├── enable_iterative_imputer.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── test_enable_hist_gradient_boosting.py
│   │   │       │   │       ├── test_enable_iterative_imputer.py
│   │   │       │   │       └── test_enable_successive_halving.py
│   │   │       │   ├── externals
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _arff.py
│   │   │       │   │   ├── _packaging
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _structures.py
│   │   │       │   │   │   └── version.py
│   │   │       │   │   └── conftest.py
│   │   │       │   ├── feature_extraction
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _dict_vectorizer.py
│   │   │       │   │   ├── _hash.py
│   │   │       │   │   ├── _hashing_fast.cp311-win_amd64.pyd
│   │   │       │   │   ├── _stop_words.py
│   │   │       │   │   ├── image.py
│   │   │       │   │   ├── tests
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── test_dict_vectorizer.py
│   │   │       │   │   │   ├── test_feature_hasher.py
│   │   │       │   │   │   ├── test_image.py
│   │   │       │   │   │   └── test_text.py
│   │   │       │   │   └── text.py
│   │   │       │   ├── feature_selection
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _base.py
│   │   │       │   │   ├── _from_model.py
│   │   │       │   │   ├── _mutual_info.py
│   │   │       │   │   ├── _rfe.py
│   │   │       │   │   ├── _sequential.py
│   │   │       │   │   ├── _univariate_selection.py
│   │   │       │   │   ├── _variance_threshold.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── test_base.py
│   │   │       │   │       ├── test_chi2.py
│   │   │       │   │       ├── test_feature_select.py
│   │   │       │   │       ├── test_from_model.py
│   │   │       │   │       ├── test_mutual_info.py
│   │   │       │   │       ├── test_rfe.py
│   │   │       │   │       ├── test_sequential.py
│   │   │       │   │       └── test_variance_threshold.py
│   │   │       │   ├── gaussian_process
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _gpc.py
│   │   │       │   │   ├── _gpr.py
│   │   │       │   │   ├── kernels.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── _mini_sequence_kernel.py
│   │   │       │   │       ├── test_gpc.py
│   │   │       │   │       ├── test_gpr.py
│   │   │       │   │       └── test_kernels.py
│   │   │       │   ├── impute
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _base.py
│   │   │       │   │   ├── _iterative.py
│   │   │       │   │   ├── _knn.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── test_base.py
│   │   │       │   │       ├── test_common.py
│   │   │       │   │       ├── test_impute.py
│   │   │       │   │       └── test_knn.py
│   │   │       │   ├── inspection
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _partial_dependence.py
│   │   │       │   │   ├── _pd_utils.py
│   │   │       │   │   ├── _permutation_importance.py
│   │   │       │   │   ├── _plot
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── decision_boundary.py
│   │   │       │   │   │   ├── partial_dependence.py
│   │   │       │   │   │   └── tests
│   │   │       │   │   │       ├── __init__.py
│   │   │       │   │   │       ├── test_boundary_decision_display.py
│   │   │       │   │   │       └── test_plot_partial_dependence.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── test_partial_dependence.py
│   │   │       │   │       ├── test_pd_utils.py
│   │   │       │   │       └── test_permutation_importance.py
│   │   │       │   ├── isotonic.py
│   │   │       │   ├── kernel_approximation.py
│   │   │       │   ├── kernel_ridge.py
│   │   │       │   ├── linear_model
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _base.py
│   │   │       │   │   ├── _bayes.py
│   │   │       │   │   ├── _cd_fast.cp311-win_amd64.pyd
│   │   │       │   │   ├── _coordinate_descent.py
│   │   │       │   │   ├── _glm
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _newton_solver.py
│   │   │       │   │   │   ├── glm.py
│   │   │       │   │   │   └── tests
│   │   │       │   │   │       ├── __init__.py
│   │   │       │   │   │       └── test_glm.py
│   │   │       │   │   ├── _huber.py
│   │   │       │   │   ├── _least_angle.py
│   │   │       │   │   ├── _linear_loss.py
│   │   │       │   │   ├── _logistic.py
│   │   │       │   │   ├── _omp.py
│   │   │       │   │   ├── _passive_aggressive.py
│   │   │       │   │   ├── _perceptron.py
│   │   │       │   │   ├── _quantile.py
│   │   │       │   │   ├── _ransac.py
│   │   │       │   │   ├── _ridge.py
│   │   │       │   │   ├── _sag.py
│   │   │       │   │   ├── _sag_fast.cp311-win_amd64.pyd
│   │   │       │   │   ├── _sgd_fast.cp311-win_amd64.pyd
│   │   │       │   │   ├── _sgd_fast.pxd
│   │   │       │   │   ├── _stochastic_gradient.py
│   │   │       │   │   ├── _theil_sen.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── test_base.py
│   │   │       │   │       ├── test_bayes.py
│   │   │       │   │       ├── test_common.py
│   │   │       │   │       ├── test_coordinate_descent.py
│   │   │       │   │       ├── test_huber.py
│   │   │       │   │       ├── test_least_angle.py
│   │   │       │   │       ├── test_linear_loss.py
│   │   │       │   │       ├── test_logistic.py
│   │   │       │   │       ├── test_omp.py
│   │   │       │   │       ├── test_passive_aggressive.py
│   │   │       │   │       ├── test_perceptron.py
│   │   │       │   │       ├── test_quantile.py
│   │   │       │   │       ├── test_ransac.py
│   │   │       │   │       ├── test_ridge.py
│   │   │       │   │       ├── test_sag.py
│   │   │       │   │       ├── test_sgd.py
│   │   │       │   │       ├── test_sparse_coordinate_descent.py
│   │   │       │   │       └── test_theil_sen.py
│   │   │       │   ├── manifold
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _barnes_hut_tsne.cp311-win_amd64.pyd
│   │   │       │   │   ├── _isomap.py
│   │   │       │   │   ├── _locally_linear.py
│   │   │       │   │   ├── _mds.py
│   │   │       │   │   ├── _spectral_embedding.py
│   │   │       │   │   ├── _t_sne.py
│   │   │       │   │   ├── _utils.cp311-win_amd64.pyd
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── test_isomap.py
│   │   │       │   │       ├── test_locally_linear.py
│   │   │       │   │       ├── test_mds.py
│   │   │       │   │       ├── test_spectral_embedding.py
│   │   │       │   │       └── test_t_sne.py
│   │   │       │   ├── metrics
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _base.py
│   │   │       │   │   ├── _classification.py
│   │   │       │   │   ├── _dist_metrics.cp311-win_amd64.pyd
│   │   │       │   │   ├── _dist_metrics.pxd
│   │   │       │   │   ├── _pairwise_distances_reduction
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _argkmin.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── _argkmin.pxd
│   │   │       │   │   │   ├── _argkmin_classmode.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── _base.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── _base.pxd
│   │   │       │   │   │   ├── _datasets_pair.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── _datasets_pair.pxd
│   │   │       │   │   │   ├── _dispatcher.py
│   │   │       │   │   │   ├── _middle_term_computer.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── _middle_term_computer.pxd
│   │   │       │   │   │   ├── _radius_neighbors.cp311-win_amd64.pyd
│   │   │       │   │   │   └── _radius_neighbors.pxd
│   │   │       │   │   ├── _pairwise_fast.cp311-win_amd64.pyd
│   │   │       │   │   ├── _plot
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── confusion_matrix.py
│   │   │       │   │   │   ├── det_curve.py
│   │   │       │   │   │   ├── precision_recall_curve.py
│   │   │       │   │   │   ├── regression.py
│   │   │       │   │   │   ├── roc_curve.py
│   │   │       │   │   │   └── tests
│   │   │       │   │   │       ├── __init__.py
│   │   │       │   │   │       ├── test_common_curve_display.py
│   │   │       │   │   │       ├── test_confusion_matrix_display.py
│   │   │       │   │   │       ├── test_det_curve_display.py
│   │   │       │   │   │       ├── test_precision_recall_display.py
│   │   │       │   │   │       ├── test_predict_error_display.py
│   │   │       │   │   │       └── test_roc_curve_display.py
│   │   │       │   │   ├── _ranking.py
│   │   │       │   │   ├── _regression.py
│   │   │       │   │   ├── _scorer.py
│   │   │       │   │   ├── cluster
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _bicluster.py
│   │   │       │   │   │   ├── _expected_mutual_info_fast.cp311-win_amd64.pyd
│   │   │       │   │   │   ├── _supervised.py
│   │   │       │   │   │   ├── _unsupervised.py
│   │   │       │   │   │   └── tests
│   │   │       │   │   │       ├── __init__.py
│   │   │       │   │   │       ├── test_bicluster.py
│   │   │       │   │   │       ├── test_common.py
│   │   │       │   │   │       ├── test_supervised.py
│   │   │       │   │   │       └── test_unsupervised.py
│   │   │       │   │   ├── pairwise.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── test_classification.py
│   │   │       │   │       ├── test_common.py
│   │   │       │   │       ├── test_dist_metrics.py
│   │   │       │   │       ├── test_pairwise.py
│   │   │       │   │       ├── test_pairwise_distances_reduction.py
│   │   │       │   │       ├── test_ranking.py
│   │   │       │   │       ├── test_regression.py
│   │   │       │   │       └── test_score_objects.py
│   │   │       │   ├── mixture
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _base.py
│   │   │       │   │   ├── _bayesian_mixture.py
│   │   │       │   │   ├── _gaussian_mixture.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── test_bayesian_mixture.py
│   │   │       │   │       ├── test_gaussian_mixture.py
│   │   │       │   │       └── test_mixture.py
│   │   │       │   ├── model_selection
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _plot.py
│   │   │       │   │   ├── _search.py
│   │   │       │   │   ├── _search_successive_halving.py
│   │   │       │   │   ├── _split.py
│   │   │       │   │   ├── _validation.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── common.py
│   │   │       │   │       ├── test_plot.py
│   │   │       │   │       ├── test_search.py
│   │   │       │   │       ├── test_split.py
│   │   │       │   │       ├── test_successive_halving.py
│   │   │       │   │       └── test_validation.py
│   │   │       │   ├── multiclass.py
│   │   │       │   ├── multioutput.py
│   │   │       │   ├── naive_bayes.py
│   │   │       │   ├── neighbors
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _ball_tree.cp311-win_amd64.pyd
│   │   │       │   │   ├── _base.py
│   │   │       │   │   ├── _classification.py
│   │   │       │   │   ├── _graph.py
│   │   │       │   │   ├── _kd_tree.cp311-win_amd64.pyd
│   │   │       │   │   ├── _kde.py
│   │   │       │   │   ├── _lof.py
│   │   │       │   │   ├── _nca.py
│   │   │       │   │   ├── _nearest_centroid.py
│   │   │       │   │   ├── _partition_nodes.cp311-win_amd64.pyd
│   │   │       │   │   ├── _partition_nodes.pxd
│   │   │       │   │   ├── _quad_tree.cp311-win_amd64.pyd
│   │   │       │   │   ├── _quad_tree.pxd
│   │   │       │   │   ├── _regression.py
│   │   │       │   │   ├── _unsupervised.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── test_ball_tree.py
│   │   │       │   │       ├── test_graph.py
│   │   │       │   │       ├── test_kd_tree.py
│   │   │       │   │       ├── test_kde.py
│   │   │       │   │       ├── test_lof.py
│   │   │       │   │       ├── test_nca.py
│   │   │       │   │       ├── test_nearest_centroid.py
│   │   │       │   │       ├── test_neighbors.py
│   │   │       │   │       ├── test_neighbors_pipeline.py
│   │   │       │   │       ├── test_neighbors_tree.py
│   │   │       │   │       └── test_quad_tree.py
│   │   │       │   ├── neural_network
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _base.py
│   │   │       │   │   ├── _multilayer_perceptron.py
│   │   │       │   │   ├── _rbm.py
│   │   │       │   │   ├── _stochastic_optimizers.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── test_base.py
│   │   │       │   │       ├── test_mlp.py
│   │   │       │   │       ├── test_rbm.py
│   │   │       │   │       └── test_stochastic_optimizers.py
│   │   │       │   ├── pipeline.py
│   │   │       │   ├── preprocessing
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _csr_polynomial_expansion.cp311-win_amd64.pyd
│   │   │       │   │   ├── _data.py
│   │   │       │   │   ├── _discretization.py
│   │   │       │   │   ├── _encoders.py
│   │   │       │   │   ├── _function_transformer.py
│   │   │       │   │   ├── _label.py
│   │   │       │   │   ├── _polynomial.py
│   │   │       │   │   ├── _target_encoder.py
│   │   │       │   │   ├── _target_encoder_fast.cp311-win_amd64.pyd
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── test_common.py
│   │   │       │   │       ├── test_data.py
│   │   │       │   │       ├── test_discretization.py
│   │   │       │   │       ├── test_encoders.py
│   │   │       │   │       ├── test_function_transformer.py
│   │   │       │   │       ├── test_label.py
│   │   │       │   │       ├── test_polynomial.py
│   │   │       │   │       └── test_target_encoder.py
│   │   │       │   ├── random_projection.py
│   │   │       │   ├── semi_supervised
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _label_propagation.py
│   │   │       │   │   ├── _self_training.py
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── test_label_propagation.py
│   │   │       │   │       └── test_self_training.py
│   │   │       │   ├── svm
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _base.py
│   │   │       │   │   ├── _bounds.py
│   │   │       │   │   ├── _classes.py
│   │   │       │   │   ├── _liblinear.cp311-win_amd64.pyd
│   │   │       │   │   ├── _libsvm.cp311-win_amd64.pyd
│   │   │       │   │   ├── _libsvm_sparse.cp311-win_amd64.pyd
│   │   │       │   │   ├── _newrand.cp311-win_amd64.pyd
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── test_bounds.py
│   │   │       │   │       ├── test_sparse.py
│   │   │       │   │       └── test_svm.py
│   │   │       │   ├── tests
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── random_seed.py
│   │   │       │   │   ├── test_base.py
│   │   │       │   │   ├── test_build.py
│   │   │       │   │   ├── test_calibration.py
│   │   │       │   │   ├── test_check_build.py
│   │   │       │   │   ├── test_common.py
│   │   │       │   │   ├── test_config.py
│   │   │       │   │   ├── test_discriminant_analysis.py
│   │   │       │   │   ├── test_docstring_parameters.py
│   │   │       │   │   ├── test_docstrings.py
│   │   │       │   │   ├── test_dummy.py
│   │   │       │   │   ├── test_init.py
│   │   │       │   │   ├── test_isotonic.py
│   │   │       │   │   ├── test_kernel_approximation.py
│   │   │       │   │   ├── test_kernel_ridge.py
│   │   │       │   │   ├── test_metadata_routing.py
│   │   │       │   │   ├── test_metaestimators.py
│   │   │       │   │   ├── test_metaestimators_metadata_routing.py
│   │   │       │   │   ├── test_min_dependencies_readme.py
│   │   │       │   │   ├── test_multiclass.py
│   │   │       │   │   ├── test_multioutput.py
│   │   │       │   │   ├── test_naive_bayes.py
│   │   │       │   │   ├── test_pipeline.py
│   │   │       │   │   ├── test_public_functions.py
│   │   │       │   │   └── test_random_projection.py
│   │   │       │   ├── tree
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _classes.py
│   │   │       │   │   ├── _criterion.cp311-win_amd64.pyd
│   │   │       │   │   ├── _criterion.pxd
│   │   │       │   │   ├── _export.py
│   │   │       │   │   ├── _reingold_tilford.py
│   │   │       │   │   ├── _splitter.cp311-win_amd64.pyd
│   │   │       │   │   ├── _splitter.pxd
│   │   │       │   │   ├── _tree.cp311-win_amd64.pyd
│   │   │       │   │   ├── _tree.pxd
│   │   │       │   │   ├── _utils.cp311-win_amd64.pyd
│   │   │       │   │   ├── _utils.pxd
│   │   │       │   │   └── tests
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── test_export.py
│   │   │       │   │       ├── test_reingold_tilford.py
│   │   │       │   │       └── test_tree.py
│   │   │       │   └── utils
│   │   │       │       ├── __init__.py
│   │   │       │       ├── _arpack.py
│   │   │       │       ├── _array_api.py
│   │   │       │       ├── _available_if.py
│   │   │       │       ├── _bunch.py
│   │   │       │       ├── _cython_blas.cp311-win_amd64.pyd
│   │   │       │       ├── _cython_blas.pxd
│   │   │       │       ├── _encode.py
│   │   │       │       ├── _estimator_html_repr.py
│   │   │       │       ├── _fast_dict.cp311-win_amd64.pyd
│   │   │       │       ├── _fast_dict.pxd
│   │   │       │       ├── _heap.cp311-win_amd64.pyd
│   │   │       │       ├── _heap.pxd
│   │   │       │       ├── _isfinite.cp311-win_amd64.pyd
│   │   │       │       ├── _joblib.py
│   │   │       │       ├── _logistic_sigmoid.cp311-win_amd64.pyd
│   │   │       │       ├── _mask.py
│   │   │       │       ├── _metadata_requests.py
│   │   │       │       ├── _mocking.py
│   │   │       │       ├── _openmp_helpers.cp311-win_amd64.pyd
│   │   │       │       ├── _openmp_helpers.pxd
│   │   │       │       ├── _param_validation.py
│   │   │       │       ├── _plotting.py
│   │   │       │       ├── _pprint.py
│   │   │       │       ├── _random.cp311-win_amd64.pyd
│   │   │       │       ├── _random.pxd
│   │   │       │       ├── _response.py
│   │   │       │       ├── _seq_dataset.cp311-win_amd64.pyd
│   │   │       │       ├── _seq_dataset.pxd
│   │   │       │       ├── _set_output.py
│   │   │       │       ├── _show_versions.py
│   │   │       │       ├── _sorting.cp311-win_amd64.pyd
│   │   │       │       ├── _sorting.pxd
│   │   │       │       ├── _tags.py
│   │   │       │       ├── _testing.py
│   │   │       │       ├── _typedefs.cp311-win_amd64.pyd
│   │   │       │       ├── _typedefs.pxd
│   │   │       │       ├── _vector_sentinel.cp311-win_amd64.pyd
│   │   │       │       ├── _vector_sentinel.pxd
│   │   │       │       ├── _weight_vector.cp311-win_amd64.pyd
│   │   │       │       ├── _weight_vector.pxd
│   │   │       │       ├── arrayfuncs.cp311-win_amd64.pyd
│   │   │       │       ├── class_weight.py
│   │   │       │       ├── deprecation.py
│   │   │       │       ├── discovery.py
│   │   │       │       ├── estimator_checks.py
│   │   │       │       ├── extmath.py
│   │   │       │       ├── fixes.py
│   │   │       │       ├── graph.py
│   │   │       │       ├── metadata_routing.py
│   │   │       │       ├── metaestimators.py
│   │   │       │       ├── multiclass.py
│   │   │       │       ├── murmurhash.cp311-win_amd64.pyd
│   │   │       │       ├── murmurhash.pxd
│   │   │       │       ├── optimize.py
│   │   │       │       ├── parallel.py
│   │   │       │       ├── random.py
│   │   │       │       ├── sparsefuncs.py
│   │   │       │       ├── sparsefuncs_fast.cp311-win_amd64.pyd
│   │   │       │       ├── stats.py
│   │   │       │       ├── tests
│   │   │       │       │   ├── __init__.py
│   │   │       │       │   ├── conftest.py
│   │   │       │       │   ├── test_arpack.py
│   │   │       │       │   ├── test_array_api.py
│   │   │       │       │   ├── test_arrayfuncs.py
│   │   │       │       │   ├── test_bunch.py
│   │   │       │       │   ├── test_class_weight.py
│   │   │       │       │   ├── test_cython_blas.py
│   │   │       │       │   ├── test_cython_templating.py
│   │   │       │       │   ├── test_deprecation.py
│   │   │       │       │   ├── test_encode.py
│   │   │       │       │   ├── test_estimator_checks.py
│   │   │       │       │   ├── test_estimator_html_repr.py
│   │   │       │       │   ├── test_extmath.py
│   │   │       │       │   ├── test_fast_dict.py
│   │   │       │       │   ├── test_fixes.py
│   │   │       │       │   ├── test_graph.py
│   │   │       │       │   ├── test_metaestimators.py
│   │   │       │       │   ├── test_mocking.py
│   │   │       │       │   ├── test_multiclass.py
│   │   │       │       │   ├── test_murmurhash.py
│   │   │       │       │   ├── test_optimize.py
│   │   │       │       │   ├── test_parallel.py
│   │   │       │       │   ├── test_param_validation.py
│   │   │       │       │   ├── test_plotting.py
│   │   │       │       │   ├── test_pprint.py
│   │   │       │       │   ├── test_random.py
│   │   │       │       │   ├── test_response.py
│   │   │       │       │   ├── test_seq_dataset.py
│   │   │       │       │   ├── test_set_output.py
│   │   │       │       │   ├── test_shortest_path.py
│   │   │       │       │   ├── test_show_versions.py
│   │   │       │       │   ├── test_sparsefuncs.py
│   │   │       │       │   ├── test_stats.py
│   │   │       │       │   ├── test_tags.py
│   │   │       │       │   ├── test_testing.py
│   │   │       │       │   ├── test_typedefs.py
│   │   │       │       │   ├── test_utils.py
│   │   │       │       │   ├── test_validation.py
│   │   │       │       │   └── test_weight_vector.py
│   │   │       │       └── validation.py
│   │   │       ├── slowapi
│   │   │       │   ├── __init__.py
│   │   │       │   ├── errors.py
│   │   │       │   ├── extension.py
│   │   │       │   ├── middleware.py
│   │   │       │   ├── py.typed
│   │   │       │   ├── util.py
│   │   │       │   └── wrappers.py
│   │   │       ├── slowapi-0.1.9.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── LICENSE
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── REQUESTED
│   │   │       │   └── WHEEL
│   │   │       ├── sniffio
│   │   │       │   ├── __init__.py
│   │   │       │   ├── _impl.py
│   │   │       │   ├── _tests
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   └── test_sniffio.py
│   │   │       │   ├── _version.py
│   │   │       │   └── py.typed
│   │   │       ├── sniffio-1.3.1.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── LICENSE
│   │   │       │   ├── LICENSE.APACHE2
│   │   │       │   ├── LICENSE.MIT
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── REQUESTED
│   │   │       │   ├── WHEEL
│   │   │       │   └── top_level.txt
│   │   │       ├── sqlalchemy
│   │   │       │   ├── __init__.py
│   │   │       │   ├── connectors
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── aioodbc.py
│   │   │       │   │   ├── asyncio.py
│   │   │       │   │   └── pyodbc.py
│   │   │       │   ├── cyextension
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── collections.cp311-win_amd64.pyd
│   │   │       │   │   ├── collections.pyx
│   │   │       │   │   ├── immutabledict.cp311-win_amd64.pyd
│   │   │       │   │   ├── immutabledict.pxd
│   │   │       │   │   ├── immutabledict.pyx
│   │   │       │   │   ├── processors.cp311-win_amd64.pyd
│   │   │       │   │   ├── processors.pyx
│   │   │       │   │   ├── resultproxy.cp311-win_amd64.pyd
│   │   │       │   │   ├── resultproxy.pyx
│   │   │       │   │   ├── util.cp311-win_amd64.pyd
│   │   │       │   │   └── util.pyx
│   │   │       │   ├── dialects
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _typing.py
│   │   │       │   │   ├── mssql
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── aioodbc.py
│   │   │       │   │   │   ├── base.py
│   │   │       │   │   │   ├── information_schema.py
│   │   │       │   │   │   ├── json.py
│   │   │       │   │   │   ├── provision.py
│   │   │       │   │   │   ├── pymssql.py
│   │   │       │   │   │   └── pyodbc.py
│   │   │       │   │   ├── mysql
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── aiomysql.py
│   │   │       │   │   │   ├── asyncmy.py
│   │   │       │   │   │   ├── base.py
│   │   │       │   │   │   ├── cymysql.py
│   │   │       │   │   │   ├── dml.py
│   │   │       │   │   │   ├── enumerated.py
│   │   │       │   │   │   ├── expression.py
│   │   │       │   │   │   ├── json.py
│   │   │       │   │   │   ├── mariadb.py
│   │   │       │   │   │   ├── mariadbconnector.py
│   │   │       │   │   │   ├── mysqlconnector.py
│   │   │       │   │   │   ├── mysqldb.py
│   │   │       │   │   │   ├── provision.py
│   │   │       │   │   │   ├── pymysql.py
│   │   │       │   │   │   ├── pyodbc.py
│   │   │       │   │   │   ├── reflection.py
│   │   │       │   │   │   ├── reserved_words.py
│   │   │       │   │   │   └── types.py
│   │   │       │   │   ├── oracle
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── base.py
│   │   │       │   │   │   ├── cx_oracle.py
│   │   │       │   │   │   ├── dictionary.py
│   │   │       │   │   │   ├── oracledb.py
│   │   │       │   │   │   ├── provision.py
│   │   │       │   │   │   ├── types.py
│   │   │       │   │   │   └── vector.py
│   │   │       │   │   ├── postgresql
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── _psycopg_common.py
│   │   │       │   │   │   ├── array.py
│   │   │       │   │   │   ├── asyncpg.py
│   │   │       │   │   │   ├── base.py
│   │   │       │   │   │   ├── dml.py
│   │   │       │   │   │   ├── ext.py
│   │   │       │   │   │   ├── hstore.py
│   │   │       │   │   │   ├── json.py
│   │   │       │   │   │   ├── named_types.py
│   │   │       │   │   │   ├── operators.py
│   │   │       │   │   │   ├── pg8000.py
│   │   │       │   │   │   ├── pg_catalog.py
│   │   │       │   │   │   ├── provision.py
│   │   │       │   │   │   ├── psycopg.py
│   │   │       │   │   │   ├── psycopg2.py
│   │   │       │   │   │   ├── psycopg2cffi.py
│   │   │       │   │   │   ├── ranges.py
│   │   │       │   │   │   └── types.py
│   │   │       │   │   ├── sqlite
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── aiosqlite.py
│   │   │       │   │   │   ├── base.py
│   │   │       │   │   │   ├── dml.py
│   │   │       │   │   │   ├── json.py
│   │   │       │   │   │   ├── provision.py
│   │   │       │   │   │   ├── pysqlcipher.py
│   │   │       │   │   │   └── pysqlite.py
│   │   │       │   │   └── type_migration_guidelines.txt
│   │   │       │   ├── engine
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _py_processors.py
│   │   │       │   │   ├── _py_row.py
│   │   │       │   │   ├── _py_util.py
│   │   │       │   │   ├── base.py
│   │   │       │   │   ├── characteristics.py
│   │   │       │   │   ├── create.py
│   │   │       │   │   ├── cursor.py
│   │   │       │   │   ├── default.py
│   │   │       │   │   ├── events.py
│   │   │       │   │   ├── interfaces.py
│   │   │       │   │   ├── mock.py
│   │   │       │   │   ├── processors.py
│   │   │       │   │   ├── reflection.py
│   │   │       │   │   ├── result.py
│   │   │       │   │   ├── row.py
│   │   │       │   │   ├── strategies.py
│   │   │       │   │   ├── url.py
│   │   │       │   │   └── util.py
│   │   │       │   ├── event
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── api.py
│   │   │       │   │   ├── attr.py
│   │   │       │   │   ├── base.py
│   │   │       │   │   ├── legacy.py
│   │   │       │   │   └── registry.py
│   │   │       │   ├── events.py
│   │   │       │   ├── exc.py
│   │   │       │   ├── ext
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── associationproxy.py
│   │   │       │   │   ├── asyncio
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── base.py
│   │   │       │   │   │   ├── engine.py
│   │   │       │   │   │   ├── exc.py
│   │   │       │   │   │   ├── result.py
│   │   │       │   │   │   ├── scoping.py
│   │   │       │   │   │   └── session.py
│   │   │       │   │   ├── automap.py
│   │   │       │   │   ├── baked.py
│   │   │       │   │   ├── compiler.py
│   │   │       │   │   ├── declarative
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   └── extensions.py
│   │   │       │   │   ├── horizontal_shard.py
│   │   │       │   │   ├── hybrid.py
│   │   │       │   │   ├── indexable.py
│   │   │       │   │   ├── instrumentation.py
│   │   │       │   │   ├── mutable.py
│   │   │       │   │   ├── mypy
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── apply.py
│   │   │       │   │   │   ├── decl_class.py
│   │   │       │   │   │   ├── infer.py
│   │   │       │   │   │   ├── names.py
│   │   │       │   │   │   ├── plugin.py
│   │   │       │   │   │   └── util.py
│   │   │       │   │   ├── orderinglist.py
│   │   │       │   │   └── serializer.py
│   │   │       │   ├── future
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   └── engine.py
│   │   │       │   ├── inspection.py
│   │   │       │   ├── log.py
│   │   │       │   ├── orm
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _orm_constructors.py
│   │   │       │   │   ├── _typing.py
│   │   │       │   │   ├── attributes.py
│   │   │       │   │   ├── base.py
│   │   │       │   │   ├── bulk_persistence.py
│   │   │       │   │   ├── clsregistry.py
│   │   │       │   │   ├── collections.py
│   │   │       │   │   ├── context.py
│   │   │       │   │   ├── decl_api.py
│   │   │       │   │   ├── decl_base.py
│   │   │       │   │   ├── dependency.py
│   │   │       │   │   ├── descriptor_props.py
│   │   │       │   │   ├── dynamic.py
│   │   │       │   │   ├── evaluator.py
│   │   │       │   │   ├── events.py
│   │   │       │   │   ├── exc.py
│   │   │       │   │   ├── identity.py
│   │   │       │   │   ├── instrumentation.py
│   │   │       │   │   ├── interfaces.py
│   │   │       │   │   ├── loading.py
│   │   │       │   │   ├── mapped_collection.py
│   │   │       │   │   ├── mapper.py
│   │   │       │   │   ├── path_registry.py
│   │   │       │   │   ├── persistence.py
│   │   │       │   │   ├── properties.py
│   │   │       │   │   ├── query.py
│   │   │       │   │   ├── relationships.py
│   │   │       │   │   ├── scoping.py
│   │   │       │   │   ├── session.py
│   │   │       │   │   ├── state.py
│   │   │       │   │   ├── state_changes.py
│   │   │       │   │   ├── strategies.py
│   │   │       │   │   ├── strategy_options.py
│   │   │       │   │   ├── sync.py
│   │   │       │   │   ├── unitofwork.py
│   │   │       │   │   ├── util.py
│   │   │       │   │   └── writeonly.py
│   │   │       │   ├── pool
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── base.py
│   │   │       │   │   ├── events.py
│   │   │       │   │   └── impl.py
│   │   │       │   ├── py.typed
│   │   │       │   ├── schema.py
│   │   │       │   ├── sql
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── _dml_constructors.py
│   │   │       │   │   ├── _elements_constructors.py
│   │   │       │   │   ├── _orm_types.py
│   │   │       │   │   ├── _py_util.py
│   │   │       │   │   ├── _selectable_constructors.py
│   │   │       │   │   ├── _typing.py
│   │   │       │   │   ├── annotation.py
│   │   │       │   │   ├── base.py
│   │   │       │   │   ├── cache_key.py
│   │   │       │   │   ├── coercions.py
│   │   │       │   │   ├── compiler.py
│   │   │       │   │   ├── crud.py
│   │   │       │   │   ├── ddl.py
│   │   │       │   │   ├── default_comparator.py
│   │   │       │   │   ├── dml.py
│   │   │       │   │   ├── elements.py
│   │   │       │   │   ├── events.py
│   │   │       │   │   ├── expression.py
│   │   │       │   │   ├── functions.py
│   │   │       │   │   ├── lambdas.py
│   │   │       │   │   ├── naming.py
│   │   │       │   │   ├── operators.py
│   │   │       │   │   ├── roles.py
│   │   │       │   │   ├── schema.py
│   │   │       │   │   ├── selectable.py
│   │   │       │   │   ├── sqltypes.py
│   │   │       │   │   ├── traversals.py
│   │   │       │   │   ├── type_api.py
│   │   │       │   │   ├── util.py
│   │   │       │   │   └── visitors.py
│   │   │       │   ├── testing
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── assertions.py
│   │   │       │   │   ├── assertsql.py
│   │   │       │   │   ├── asyncio.py
│   │   │       │   │   ├── config.py
│   │   │       │   │   ├── engines.py
│   │   │       │   │   ├── entities.py
│   │   │       │   │   ├── exclusions.py
│   │   │       │   │   ├── fixtures
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── base.py
│   │   │       │   │   │   ├── mypy.py
│   │   │       │   │   │   ├── orm.py
│   │   │       │   │   │   └── sql.py
│   │   │       │   │   ├── pickleable.py
│   │   │       │   │   ├── plugin
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── bootstrap.py
│   │   │       │   │   │   ├── plugin_base.py
│   │   │       │   │   │   └── pytestplugin.py
│   │   │       │   │   ├── profiling.py
│   │   │       │   │   ├── provision.py
│   │   │       │   │   ├── requirements.py
│   │   │       │   │   ├── schema.py
│   │   │       │   │   ├── suite
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── test_cte.py
│   │   │       │   │   │   ├── test_ddl.py
│   │   │       │   │   │   ├── test_deprecations.py
│   │   │       │   │   │   ├── test_dialect.py
│   │   │       │   │   │   ├── test_insert.py
│   │   │       │   │   │   ├── test_reflection.py
│   │   │       │   │   │   ├── test_results.py
│   │   │       │   │   │   ├── test_rowcount.py
│   │   │       │   │   │   ├── test_select.py
│   │   │       │   │   │   ├── test_sequence.py
│   │   │       │   │   │   ├── test_types.py
│   │   │       │   │   │   ├── test_unicode_ddl.py
│   │   │       │   │   │   └── test_update_delete.py
│   │   │       │   │   ├── util.py
│   │   │       │   │   └── warnings.py
│   │   │       │   ├── types.py
│   │   │       │   └── util
│   │   │       │       ├── __init__.py
│   │   │       │       ├── _collections.py
│   │   │       │       ├── _concurrency_py3k.py
│   │   │       │       ├── _has_cy.py
│   │   │       │       ├── _py_collections.py
│   │   │       │       ├── compat.py
│   │   │       │       ├── concurrency.py
│   │   │       │       ├── deprecations.py
│   │   │       │       ├── langhelpers.py
│   │   │       │       ├── preloaded.py
│   │   │       │       ├── queue.py
│   │   │       │       ├── tool_support.py
│   │   │       │       ├── topological.py
│   │   │       │       └── typing.py
│   │   │       ├── sqlalchemy-2.0.44.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── REQUESTED
│   │   │       │   ├── WHEEL
│   │   │       │   ├── licenses
│   │   │       │   │   └── LICENSE
│   │   │       │   └── top_level.txt
│   │   │       ├── starlette
│   │   │       │   ├── __init__.py
│   │   │       │   ├── _compat.py
│   │   │       │   ├── _exception_handler.py
│   │   │       │   ├── _utils.py
│   │   │       │   ├── applications.py
│   │   │       │   ├── authentication.py
│   │   │       │   ├── background.py
│   │   │       │   ├── concurrency.py
│   │   │       │   ├── config.py
│   │   │       │   ├── convertors.py
│   │   │       │   ├── datastructures.py
│   │   │       │   ├── endpoints.py
│   │   │       │   ├── exceptions.py
│   │   │       │   ├── formparsers.py
│   │   │       │   ├── middleware
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── authentication.py
│   │   │       │   │   ├── base.py
│   │   │       │   │   ├── cors.py
│   │   │       │   │   ├── errors.py
│   │   │       │   │   ├── exceptions.py
│   │   │       │   │   ├── gzip.py
│   │   │       │   │   ├── httpsredirect.py
│   │   │       │   │   ├── sessions.py
│   │   │       │   │   ├── trustedhost.py
│   │   │       │   │   └── wsgi.py
│   │   │       │   ├── py.typed
│   │   │       │   ├── requests.py
│   │   │       │   ├── responses.py
│   │   │       │   ├── routing.py
│   │   │       │   ├── schemas.py
│   │   │       │   ├── staticfiles.py
│   │   │       │   ├── status.py
│   │   │       │   ├── templating.py
│   │   │       │   ├── testclient.py
│   │   │       │   ├── types.py
│   │   │       │   └── websockets.py
│   │   │       ├── starlette-0.37.2.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── REQUESTED
│   │   │       │   ├── WHEEL
│   │   │       │   └── licenses
│   │   │       │       └── LICENSE.md
│   │   │       ├── tabulate
│   │   │       │   └── __init__.py
│   │   │       ├── tabulate-0.10.0.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   ├── entry_points.txt
│   │   │       │   ├── licenses
│   │   │       │   │   └── LICENSE
│   │   │       │   └── top_level.txt
│   │   │       ├── threadpoolctl-3.6.0.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   └── licenses
│   │   │       │       └── LICENSE
│   │   │       ├── threadpoolctl.py
│   │   │       ├── tqdm
│   │   │       │   ├── __init__.py
│   │   │       │   ├── __main__.py
│   │   │       │   ├── _main.py
│   │   │       │   ├── _monitor.py
│   │   │       │   ├── _tqdm.py
│   │   │       │   ├── _tqdm_gui.py
│   │   │       │   ├── _tqdm_notebook.py
│   │   │       │   ├── _tqdm_pandas.py
│   │   │       │   ├── _utils.py
│   │   │       │   ├── asyncio.py
│   │   │       │   ├── auto.py
│   │   │       │   ├── autonotebook.py
│   │   │       │   ├── cli.py
│   │   │       │   ├── completion.sh
│   │   │       │   ├── contrib
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── bells.py
│   │   │       │   │   ├── concurrent.py
│   │   │       │   │   ├── discord.py
│   │   │       │   │   ├── itertools.py
│   │   │       │   │   ├── logging.py
│   │   │       │   │   ├── slack.py
│   │   │       │   │   ├── telegram.py
│   │   │       │   │   └── utils_worker.py
│   │   │       │   ├── dask.py
│   │   │       │   ├── gui.py
│   │   │       │   ├── keras.py
│   │   │       │   ├── notebook.py
│   │   │       │   ├── rich.py
│   │   │       │   ├── std.py
│   │   │       │   ├── tk.py
│   │   │       │   ├── tqdm.1
│   │   │       │   ├── utils.py
│   │   │       │   └── version.py
│   │   │       ├── tqdm-4.67.3.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   ├── entry_points.txt
│   │   │       │   ├── licenses
│   │   │       │   │   └── LICENCE
│   │   │       │   └── top_level.txt
│   │   │       ├── typing_extensions-4.15.0.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── REQUESTED
│   │   │       │   ├── WHEEL
│   │   │       │   └── licenses
│   │   │       │       └── LICENSE
│   │   │       ├── typing_extensions.py
│   │   │       ├── typing_inspection
│   │   │       │   ├── __init__.py
│   │   │       │   ├── introspection.py
│   │   │       │   ├── py.typed
│   │   │       │   ├── typing_objects.py
│   │   │       │   └── typing_objects.pyi
│   │   │       ├── typing_inspection-0.4.2.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   └── licenses
│   │   │       │       └── LICENSE
│   │   │       ├── uritemplate
│   │   │       │   ├── __init__.py
│   │   │       │   ├── api.py
│   │   │       │   ├── orderedset.py
│   │   │       │   ├── py.typed
│   │   │       │   ├── template.py
│   │   │       │   └── variable.py
│   │   │       ├── uritemplate-4.2.0.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   ├── licenses
│   │   │       │   │   └── LICENSE
│   │   │       │   └── top_level.txt
│   │   │       ├── urllib3
│   │   │       │   ├── __init__.py
│   │   │       │   ├── _base_connection.py
│   │   │       │   ├── _collections.py
│   │   │       │   ├── _request_methods.py
│   │   │       │   ├── _version.py
│   │   │       │   ├── connection.py
│   │   │       │   ├── connectionpool.py
│   │   │       │   ├── contrib
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── emscripten
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── connection.py
│   │   │       │   │   │   ├── emscripten_fetch_worker.js
│   │   │       │   │   │   ├── fetch.py
│   │   │       │   │   │   ├── request.py
│   │   │       │   │   │   └── response.py
│   │   │       │   │   ├── pyopenssl.py
│   │   │       │   │   └── socks.py
│   │   │       │   ├── exceptions.py
│   │   │       │   ├── fields.py
│   │   │       │   ├── filepost.py
│   │   │       │   ├── http2
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── connection.py
│   │   │       │   │   └── probe.py
│   │   │       │   ├── poolmanager.py
│   │   │       │   ├── py.typed
│   │   │       │   ├── response.py
│   │   │       │   └── util
│   │   │       │       ├── __init__.py
│   │   │       │       ├── connection.py
│   │   │       │       ├── proxy.py
│   │   │       │       ├── request.py
│   │   │       │       ├── response.py
│   │   │       │       ├── retry.py
│   │   │       │       ├── ssl_.py
│   │   │       │       ├── ssl_match_hostname.py
│   │   │       │       ├── ssltransport.py
│   │   │       │       ├── timeout.py
│   │   │       │       ├── url.py
│   │   │       │       ├── util.py
│   │   │       │       └── wait.py
│   │   │       ├── urllib3-2.7.0.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   └── licenses
│   │   │       │       └── LICENSE.txt
│   │   │       ├── uvicorn
│   │   │       │   ├── __init__.py
│   │   │       │   ├── __main__.py
│   │   │       │   ├── _subprocess.py
│   │   │       │   ├── _types.py
│   │   │       │   ├── config.py
│   │   │       │   ├── importer.py
│   │   │       │   ├── lifespan
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── off.py
│   │   │       │   │   └── on.py
│   │   │       │   ├── logging.py
│   │   │       │   ├── loops
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── asyncio.py
│   │   │       │   │   ├── auto.py
│   │   │       │   │   └── uvloop.py
│   │   │       │   ├── main.py
│   │   │       │   ├── middleware
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── asgi2.py
│   │   │       │   │   ├── message_logger.py
│   │   │       │   │   ├── proxy_headers.py
│   │   │       │   │   └── wsgi.py
│   │   │       │   ├── protocols
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── http
│   │   │       │   │   │   ├── __init__.py
│   │   │       │   │   │   ├── auto.py
│   │   │       │   │   │   ├── flow_control.py
│   │   │       │   │   │   ├── h11_impl.py
│   │   │       │   │   │   └── httptools_impl.py
│   │   │       │   │   ├── utils.py
│   │   │       │   │   └── websockets
│   │   │       │   │       ├── __init__.py
│   │   │       │   │       ├── auto.py
│   │   │       │   │       ├── websockets_impl.py
│   │   │       │   │       └── wsproto_impl.py
│   │   │       │   ├── py.typed
│   │   │       │   ├── server.py
│   │   │       │   ├── supervisors
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── basereload.py
│   │   │       │   │   ├── multiprocess.py
│   │   │       │   │   ├── statreload.py
│   │   │       │   │   ├── watchfilesreload.py
│   │   │       │   │   └── watchgodreload.py
│   │   │       │   └── workers.py
│   │   │       ├── uvicorn-0.30.6.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── REQUESTED
│   │   │       │   ├── WHEEL
│   │   │       │   ├── entry_points.txt
│   │   │       │   └── licenses
│   │   │       │       └── LICENSE.md
│   │   │       ├── wheel
│   │   │       │   ├── __init__.py
│   │   │       │   ├── __main__.py
│   │   │       │   ├── _bdist_wheel.py
│   │   │       │   ├── _commands
│   │   │       │   │   ├── __init__.py
│   │   │       │   │   ├── convert.py
│   │   │       │   │   ├── info.py
│   │   │       │   │   ├── pack.py
│   │   │       │   │   ├── tags.py
│   │   │       │   │   └── unpack.py
│   │   │       │   ├── _metadata.py
│   │   │       │   ├── _setuptools_logging.py
│   │   │       │   ├── bdist_wheel.py
│   │   │       │   ├── macosx_libfile.py
│   │   │       │   ├── metadata.py
│   │   │       │   └── wheelfile.py
│   │   │       ├── wheel-0.47.0.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── REQUESTED
│   │   │       │   ├── WHEEL
│   │   │       │   ├── entry_points.txt
│   │   │       │   └── licenses
│   │   │       │       └── LICENSE.txt
│   │   │       ├── wrapt
│   │   │       │   ├── __init__.py
│   │   │       │   ├── __init__.pyi
│   │   │       │   ├── __wrapt__.py
│   │   │       │   ├── _wrappers.c
│   │   │       │   ├── _wrappers.cp311-win_amd64.pyd
│   │   │       │   ├── arguments.py
│   │   │       │   ├── decorators.py
│   │   │       │   ├── importer.py
│   │   │       │   ├── patches.py
│   │   │       │   ├── proxies.py
│   │   │       │   ├── py.typed
│   │   │       │   ├── weakrefs.py
│   │   │       │   └── wrappers.py
│   │   │       ├── wrapt-2.1.2.dist-info
│   │   │       │   ├── INSTALLER
│   │   │       │   ├── METADATA
│   │   │       │   ├── RECORD
│   │   │       │   ├── WHEEL
│   │   │       │   ├── licenses
│   │   │       │   │   └── LICENSE
│   │   │       │   └── top_level.txt
│   │   │       ├── yarl
│   │   │       │   ├── __init__.py
│   │   │       │   ├── _parse.py
│   │   │       │   ├── _path.py
│   │   │       │   ├── _query.py
│   │   │       │   ├── _quoters.py
│   │   │       │   ├── _quoting.py
│   │   │       │   ├── _quoting_c.cp311-win_amd64.pyd
│   │   │       │   ├── _quoting_c.pyx
│   │   │       │   ├── _quoting_py.py
│   │   │       │   ├── _url.py
│   │   │       │   └── py.typed
│   │   │       └── yarl-1.24.2.dist-info
│   │   │           ├── INSTALLER
│   │   │           ├── METADATA
│   │   │           ├── RECORD
│   │   │           ├── WHEEL
│   │   │           ├── licenses
│   │   │           │   ├── LICENSE
│   │   │           │   └── NOTICE
│   │   │           └── top_level.txt
│   │   ├── Scripts
│   │   │   ├── Activate.ps1
│   │   │   ├── activate
│   │   │   ├── activate.bat
│   │   │   ├── deactivate.bat
│   │   │   ├── dotenv.exe
│   │   │   ├── edge-playback.exe
│   │   │   ├── edge-tts.exe
│   │   │   ├── f2py.exe
│   │   │   ├── fastapi.exe
│   │   │   ├── httpx.exe
│   │   │   ├── normalizer.exe
│   │   │   ├── pip.exe
│   │   │   ├── pip3.11.exe
│   │   │   ├── pip3.exe
│   │   │   ├── py.test.exe
│   │   │   ├── pygmentize.exe
│   │   │   ├── pymupdf.exe
│   │   │   ├── pyproject-build.exe
│   │   │   ├── pyrsa-decrypt.exe
│   │   │   ├── pyrsa-encrypt.exe
│   │   │   ├── pyrsa-keygen.exe
│   │   │   ├── pyrsa-priv2pub.exe
│   │   │   ├── pyrsa-sign.exe
│   │   │   ├── pyrsa-verify.exe
│   │   │   ├── pytest.exe
│   │   │   ├── python.exe
│   │   │   ├── pythonw.exe
│   │   │   ├── tabulate.exe
│   │   │   ├── tqdm.exe
│   │   │   ├── uvicorn.exe
│   │   │   └── wheel.exe
│   │   └── pyvenv.cfg
│   └── vercel.json
├── backups
│   └── pre_postgres_migration_backup.sqlite
├── e2e_test_run.log
├── frontend
│   ├── .env
│   ├── .gitignore
│   ├── README.md
│   ├── carousel-styles.css
│   ├── eslint.config.js
│   ├── eslint_errors.txt
│   ├── index.html
│   ├── netlify.toml
│   ├── package-lock.json
│   ├── package.json
│   ├── public
│   │   ├── favicon.png
│   │   ├── hiw
│   │   │   ├── step1.png
│   │   │   ├── step2.png
│   │   │   ├── step3.png
│   │   │   └── step4.png
│   │   ├── neurahire-logo.png
│   │   ├── og-image-v2.png
│   │   ├── og-image-v3.png
│   │   ├── og-image-v4.png
│   │   ├── og-image-v5.png
│   │   ├── og-image-v6.png
│   │   ├── robots.txt
│   │   ├── sitemap.xml
│   │   └── vite.svg
│   ├── src
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── DashboardShared.css
│   │   ├── assets
│   │   │   ├── logo.png
│   │   │   ├── logos.png
│   │   │   ├── neurahire-logo.png
│   │   │   ├── neurahire-logo2.png
│   │   │   └── profile.png
│   │   ├── components
│   │   │   ├── AIFallbackState.jsx
│   │   │   ├── AIResumeTips.jsx
│   │   │   ├── AIStatusMessages.jsx
│   │   │   ├── AISuggestions.jsx
│   │   │   ├── AnimatedCounter.jsx
│   │   │   ├── BackToTop.jsx
│   │   │   ├── CareerConstellation.jsx
│   │   │   ├── CompanyLogos.jsx
│   │   │   ├── ConversionSection.jsx
│   │   │   ├── CoverLetterCard.jsx
│   │   │   ├── DashboardCard.jsx
│   │   │   ├── DashboardRecentList.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── ErrorBoundary.jsx
│   │   │   ├── FAQSection.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── HeroAurora.jsx
│   │   │   ├── HeroParticles.jsx
│   │   │   ├── HeroSection.jsx
│   │   │   ├── HowItWorks.jsx
│   │   │   ├── IntelligenceShowcase.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── OAuthGroup.jsx
│   │   │   ├── PageTransition.jsx
│   │   │   ├── ProblemNarrative.jsx
│   │   │   ├── ProfilePictureModal.jsx
│   │   │   ├── RecruiterRejection.jsx
│   │   │   ├── ResultCard.jsx
│   │   │   ├── RiskTrend.jsx
│   │   │   ├── SEO.jsx
│   │   │   ├── ScoreHistoryChart.jsx
│   │   │   ├── ScrollToTop.jsx
│   │   │   ├── SharedReport.jsx
│   │   │   ├── SkeletonLoader.jsx
│   │   │   ├── SmartAISuggestions.jsx
│   │   │   ├── SmartMatchCard.jsx
│   │   │   ├── SmartScoreDashboard.jsx
│   │   │   ├── StatsSection.jsx
│   │   │   ├── StudioShowcase.jsx
│   │   │   ├── TargetRoleOptimizer.jsx
│   │   │   ├── Testimonials.jsx
│   │   │   ├── TipsCarousel.jsx
│   │   │   ├── TrustSection.jsx
│   │   │   ├── UnderDevelopmentModal.jsx
│   │   │   ├── UploadForm.jsx
│   │   │   ├── UploadProgressBar.jsx
│   │   │   ├── aiInterview
│   │   │   │   ├── ConfigurationStep.jsx
│   │   │   │   ├── FeedbackReportStep.jsx
│   │   │   │   ├── InterviewSessionStep.jsx
│   │   │   │   ├── PracticePrerequisiteStep.jsx
│   │   │   │   └── RoleSelectionStep.jsx
│   │   │   ├── billing
│   │   │   │   ├── CreditDisplay.jsx
│   │   │   │   ├── PlanGate.jsx
│   │   │   │   ├── PremiumBadge.jsx
│   │   │   │   ├── UpgradeModal.jsx
│   │   │   │   └── UsageBar.jsx
│   │   │   ├── dsa
│   │   │   │   └── CodingReportModal.jsx
│   │   │   ├── opportunities
│   │   │   │   ├── FilterSidebar.jsx
│   │   │   │   ├── IntelligenceSidebar.jsx
│   │   │   │   └── OpportunityCard.jsx
│   │   │   ├── progression
│   │   │   │   ├── CareerProgressionPanel.jsx
│   │   │   │   ├── FindMyTwinPanel.jsx
│   │   │   │   ├── RecruiterSimulation.jsx
│   │   │   │   └── ResumeTimeline.jsx
│   │   │   └── resumeStudio
│   │   │       ├── ATSInsightsModal.jsx
│   │   │       ├── ATSScoreGauge.jsx
│   │   │       ├── AmbientAILayer.jsx
│   │   │       ├── AutoWriteModal.jsx
│   │   │       ├── BulletBlock.jsx
│   │   │       ├── CommandPalette.jsx
│   │   │       ├── ContentIntelligencePanel.jsx
│   │   │       ├── CoverLetterCanvas.jsx
│   │   │       ├── DesignSidebar.jsx
│   │   │       ├── ExtractionReviewUI.jsx
│   │   │       ├── FloatingAIToolbar.jsx
│   │   │       ├── IconGridSection.jsx
│   │   │       ├── ImportResumeOverlay.jsx
│   │   │       ├── ImportWizard.jsx
│   │   │       ├── JDTailoringPanel.jsx
│   │   │       ├── JDTailoringReviewUI.jsx
│   │   │       ├── KeywordIntelligencePanel.jsx
│   │   │       ├── PieChartSection.jsx
│   │   │       ├── RecruiterHeatmapOverlay.jsx
│   │   │       ├── RecruiterIntelligencePanel.jsx
│   │   │       ├── RecruiterPerspectiveLayer.jsx
│   │   │       ├── ResumeActionBar.jsx
│   │   │       ├── ResumeCanvas.jsx
│   │   │       ├── ResumeEditorPanel.jsx
│   │   │       ├── ResumeMetricsPanel.jsx
│   │   │       ├── ResumePreviewPane.jsx
│   │   │       ├── ResumeSectionRenderer.jsx
│   │   │       ├── ResumeStudioTopbar.jsx
│   │   │       ├── ResumeTemplateEngine.jsx
│   │   │       ├── RichTextBulletEditor.jsx
│   │   │       ├── SetupWizard.jsx
│   │   │       ├── StudioSidebar.jsx
│   │   │       ├── StudioTopbarV3.jsx
│   │   │       ├── StudioWorkspaceV3.jsx
│   │   │       ├── TemplateDrawer.jsx
│   │   │       └── onboarding
│   │   │           ├── EntryScreen.jsx
│   │   │           ├── GuidedResumeBuilder.jsx
│   │   │           ├── PersonalDetailsWizard.jsx
│   │   │           └── TemplateSelection.jsx
│   │   ├── config
│   │   │   └── api.js
│   │   ├── config.js
│   │   ├── context
│   │   │   ├── AuthContext.jsx
│   │   │   ├── ResumeContext.jsx
│   │   │   ├── ResumeStudioContext.jsx
│   │   │   └── SubscriptionContext.jsx
│   │   ├── contexts
│   │   ├── data
│   │   │   ├── dsaProblems.js
│   │   │   └── termsContent.js
│   │   ├── global.css
│   │   ├── index.jsx
│   │   ├── motionConfig.js
│   │   ├── pages
│   │   │   ├── AIInterview.jsx
│   │   │   ├── AITransparency.jsx
│   │   │   ├── About.jsx
│   │   │   ├── Billing.jsx
│   │   │   ├── CareerProfile.jsx
│   │   │   ├── Communications.jsx
│   │   │   ├── Contact.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── ForgotPassword.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── MyReports.jsx
│   │   │   ├── Opportunities.jsx
│   │   │   ├── Pricing.jsx
│   │   │   ├── PrivacyPolicy.jsx
│   │   │   ├── PublicResumeView.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── ResetPassword.jsx
│   │   │   ├── ResumeSection.jsx
│   │   │   ├── ResumeStudio.jsx
│   │   │   ├── Security.jsx
│   │   │   ├── TermsAndConditions.jsx
│   │   │   ├── TermsOfService.jsx
│   │   │   └── dsa
│   │   │       ├── DSADashboard.jsx
│   │   │       ├── DSAPlayground.jsx
│   │   │       └── DSAPlayground.jsx.bak
│   │   ├── services
│   │   │   ├── careerIntelligenceAiService.js
│   │   │   ├── careerProgressionAiService.js
│   │   │   └── opportunityService.js
│   │   ├── styles
│   │   │   ├── ResumeStudioV2.css
│   │   │   ├── aiInterview.css
│   │   │   ├── aiInterviewRedesign.css
│   │   │   ├── design-system.css
│   │   │   ├── dsa.css
│   │   │   ├── layout.css
│   │   │   ├── pdf-export.css
│   │   │   ├── resumeStudio.css
│   │   │   ├── studio-v3.css
│   │   │   └── studioTemplates.css
│   │   ├── tests
│   │   │   ├── InterviewSessionStep.test.jsx
│   │   │   └── setup.js
│   │   └── utils
│   │       ├── ContentLibraryAIEngine.js
│   │       ├── CoverLetterAIEngine.js
│   │       ├── JDSemanticEngine.js
│   │       ├── SemanticParserEngine.js
│   │       ├── WritingQualityEngine.js
│   │       ├── aiEngine.js
│   │       ├── apiClient.js
│   │       ├── apiEngineV2.js
│   │       ├── audio.js
│   │       ├── billingClient.js
│   │       ├── careerIntelligence.js
│   │       ├── cropImage.js
│   │       ├── exportPDF.js
│   │       ├── pdfGenerator.js
│   │       └── studioAPI.js
│   ├── universal-header.css
│   ├── update_dsa.py
│   ├── vercel.json
│   ├── vite.config.js
│   └── vitest.config.js
├── generate_tree.py
├── make_og.py
├── make_og_v5.py
├── make_og_v6.py
├── neurahire.db
├── neurahire_V2_roadmap_2026.md
├── package-lock.json
├── railway.json
└── rewrite_feedback.py
```
