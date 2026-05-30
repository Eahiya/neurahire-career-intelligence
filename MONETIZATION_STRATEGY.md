# NeuraHire Commercial & Monetization Strategy
**Document Version:** 1.0.0  
**Phase:** 6 (Strategic Commercial Planning)  
**Implementation Status:** ⚠️ CONCEPTUAL STRATEGY ONLY — DO NOT IMPLEMENT DURING FEATURE FREEZE  

---

## 🎯 Commercial Philosophy
NeuraHire is transitioning from a core utility (resume parser) into a high-value **Career Intelligence Platform**. Our commercial strategy is designed to align pricing directly with the *financial upside* of our target segments:
*   **Students & Fresh Graduates** seek immediate entry-level placements and have a lower willingness to pay, but drive high volume and referral loops.
*   **Experienced Professionals & Career Switchers** have a significant budget for job transitions, as accelerating their job hunt by even 2 weeks yields thousands of dollars in immediate salary return.

---

## 📦 Plan & Pricing Tiers

```mermaid
graph LR
    Free[Free Tier: Core Validation] --> Pro[Pro Tier: Career Accelerator]
    Pro --> Ent[Enterprise/Coaching: Future Tiers]
```

### 1. The Free Tier (Core Parser Validation)
*   **Target Audience:** Students, casual explorers, and high-volume referral users.
*   **Price:** `$0 / Forever`
*   **Core Offerings:**
    *   1 Resume Upload / Analysis per month.
    *   Standard ATS Compliance score breakdown.
    *   Top 3 identified skills and a basic layout check.
*   **Strategic Anchor:** Serves as our primary conversion funnel. Captures user interest, hydrates our historical corpus, and builds brand loyalty.

### 2. The Pro Tier (The Career Accelerator)
*   **Target Audience:** Career Switchers, Backend/Data specialists, and active job seekers.
*   **Price:** `$19 / Month` or `$89 / Year` (Yearly price anchored to average job hunt cycles of 3–6 months).
*   **Core Offerings:**
    *   **Unlimited Resume Uploads:** Test version evolution modifications as many times as desired.
    *   **Smart Match Insights Preview:** Access to the full Gemini semantic matching reasoning engine, listing exactly which skill gaps exist and why the candidate fits target roles.
    *   **Proactive Insights & Alerts:** Importance-scored coaching notifications detailing how to address technical gaps.
    *   **Active Goal Tracker:** Unlimited career goals with timeline progression trackers.
    *   **Weekly Career Missions:** Dynamic, adaptive micro-learning pathways tailored to technical gaps.
    *   **Communication Workspace:** Full access to generated outreach template builders and historical edit histories.
*   **Value Justification:** A single saved day in a technical job search pays for an entire year of NeuraHire Pro.

### 3. The Enterprise & Executive Tier (Future Expansion)
*   **Target Audience:** University Career Services, Coding Bootcamps, and Executive Recruiters.
*   **Price:** `$99 / Seat / Month` (Custom volume packages available).
*   **Core Offerings:**
    *   **Cohort Intelligence Dashboard:** Bulk uploading and comparison for student tracking.
    *   **Recruiter Matching Engine:** Reverse-sort candidate lists based on custom semantic job specs.
    *   **API Ingest:** Direct parsing integrations for existing applicant tracking systems.

---

## 💳 Payment Architecture & Stripe Integration Plan
*To be implemented in Phase 9 post-beta launch validation when the feature freeze is officially lifted.*

### 1. Database Schema Extensions (Backward-Compatible)
We will extend our decoupled `User` profile or introduce a `SubscriptionMetadata` table:
```python
class SubscriptionMetadata(Base):
    __tablename__ = "subscription_metadata"
    
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True)
    stripe_customer_id = Column(String, unique=True, index=True)
    stripe_subscription_id = Column(String, unique=True)
    plan_tier = Column(String, default="free", index=True) # free, pro, enterprise
    status = Column(String, default="active") # active, past_due, canceled
    current_period_end = Column(DateTime)
```

### 2. FastAPI Payment Routes (`/api/payments`)
We will expose authenticated endpoints for checkout creation and billing portal redirection:
*   `POST /api/payments/checkout`: Generates a Stripe Checkout Session ID configured for our recurring Pro price.
*   `POST /api/payments/portal`: Generates a secure redirect link to the Stripe Customer Portal, allowing users to upgrade, downgrade, or cancel self-service.

### 3. Stripe Webhook Listener (`/api/payments/webhook`)
A stateless, cryptographically-verified listener endpoint to process asynchronous Stripe events:
*   `checkout.session.completed`: Upgrades `plan_tier` to `"pro"`.
*   `invoice.payment_failed`: Marks `status` as `"past_due"` and triggers graceful tier degradation (restricts access to Pro features without deleting database goals or history).
*   `customer.subscription.deleted`: Instantly resets `plan_tier` back to `"free"`.

### 4. Middleware Tier Enforcement
FastAPI route decorations or custom router dependency gates will enforce limitations dynamically:
```python
def require_pro_tier(current_user: User = Depends(get_current_user)):
    # Check subscription metadata tier
    if current_user.subscription.plan_tier != "pro":
        raise HTTPException(
            status_code=403, 
            detail="NeuraHire Pro tier required to access this feature."
        )
    return current_user
```
This guarantees absolute security and monetization enforcement across our core semantic and matching APIs.
