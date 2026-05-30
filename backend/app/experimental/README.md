# NeuraHire Experimental Intelligence Sandbox

## Overview
This directory contains experimental prototypes for the NeuraHire "Intelligence Layer." These modules are strictly for R&D and are **not** integrated into the production analysis pipeline.

## Components
- `intelligence_extractor.py`: Prototype for LLM-based structured resume extraction.
- `semantic_matcher.py`: Prototype for embedding-based semantic similarity scoring.
- `candidate_profile_builder.py`: Prototype for building rich candidate intelligence profiles.
- `test_experimental.py`: Lightweight validation tests for the experimental modules.

## Safety Rules
1. **No Production Impact**: Never import these modules into production routes.
2. **Isolation**: These modules should only depend on `app.config` or verified service wrappers.
3. **Draft Status**: All code here is subject to rapid change and is not performance-optimized.
