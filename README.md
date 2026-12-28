# Taalio — Learn without limits

A responsive front-end starter for Taalio, a free, global AI language-learning platform.

## Run locally
1. Install Node.js (LTS).
2. In this folder run `npm install`.
3. Run `npm run dev`.
4. Open the local URL printed by Vite.

## Included in this starter
- Responsive learning dashboard
- Language and level preferences (local demo state)
- Lesson catalogue and completion interactions
- Vocabulary page
- Conversation tutor preview (simulated responses)
- Listening activity placeholder
- No subscriptions, premium tiers, paid credits or ads

## Important next steps
This is a front-end prototype, not a production learning service. It does not yet include accounts, persistent user data, real speech/audio, or a connected AI model. Before public launch, add:
- Secure authentication and database (e.g. Supabase)
- Server-side AI gateway with provider abstraction, rate limits, caching and cost controls
- Real lesson/content curriculum with CEFR review
- Audio/TTS and speech recognition
- Privacy policy, consent flows, GDPR data export/deletion
- Automated tests, accessibility review and deployment pipeline

AI inference and hosting have real operating costs. Keep the learner experience free, but use efficient open-weight models, caching and usage safeguards rather than promising unlimited zero-cost inference.

## Product principles
- Free access for everyone.
- Ads disabled at launch; any later sponsorship must be clearly labelled and must not influence learning content.
- Never sell personal learning data.
- Mobile-first, multilingual, and designed for future right-to-left support.
