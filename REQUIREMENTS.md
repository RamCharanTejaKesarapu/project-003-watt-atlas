# REQUIREMENTS — WattAtlas (P365-003-2026-12-28)

## 1. Problem Statement
Small facilities lack clear visual simulators for rooftop solar payback and battery arbitrage.

## 2. Target Audience
Facility managers and homeowners

## 3. Core Functional Requirements
- FR-1: Every visible interactive element performs a real client or backend action.
- FR-2: Responsive layout verified at 375px (mobile), 768px (tablet), 1280px (laptop), 1440px (desktop), and 1920px (wide).
- FR-3: Full keyboard navigation, visible focus states, semantic landmarks, and WCAG AA contrast (>= 4.5:1).
- FR-4: Zero hardcoded fake testimonials, invented analytics, or unverified claims.

## 4. Non-Functional Requirements
- Performance: Production bundle built cleanly; zero runtime console errors; Lighthouse target >= 90 where measured.
- Security: Zero committed secrets, strict CSP & security headers, input validation on all forms/APIs.
- Originality: Visual identity, assets, copy, and layout distinct from prior projects and references (REF-033, REF-044).
- Privacy: Neutral attribution (`Project 365 Studio`), zero personal data exposed.

## 5. Acceptance Criteria
- [ ] Production build succeeds cleanly
- [ ] Type check / lint / unit / integration checks pass
- [ ] Security & PII scan returns zero critical/high findings
- [ ] Production URL returns HTTP 200 with expected content and headers
