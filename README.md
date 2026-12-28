# TalentIQ-AI_Talent_Hiring_Platform
Design a hiring system that ranks candidates and assists recruiters.  Industry Focus: HRTech Key UX Challenges:  Resume parsing UI  Bias-aware UX  Recruiter workflow optimization
# TalentIQ
 
A responsive recruiting dashboard built with plain HTML, CSS and JavaScript. No backend, build step or installation is needed.
 
## Run it
 
1. Keep `index.html`, `style.css` and `script.js` in the same folder.
2. Open `index.html` in Chrome or Edge.
3. Sign in with any valid email and a password of at least 6 characters.
 
An internet connection is needed to load the fonts and icons (Google Fonts).
 
## Files
 
| File | Contents |
| --- | --- |
| `index.html` | Page structure for all screens and dialogs |
| `style.css` | Layout, colours, animations, responsive rules and candidate portraits |
| `script.js` | Navigation, chart, search, forms, filters and saving |
 
## Screens
 
- Sign in (show/hide password, remember email)
- Overview (metrics, trends chart, funnel, job openings, activity)
- Jobs (search, filter, sort, create, publish)
- Candidates, Candidate Profile and Comparison
- Resume Intelligence
- AI Candidate Ranking
- Interviews (weekly calendar, scheduling)
- Analytics
- Fairness Insights (blind screening)
- Settings (organization, users, notifications, reset data)
 
## Saved data
 
Changes are stored in your browser only.
 
| Key | Storage | Purpose |
| --- | --- | --- |
| `tiq-state` | localStorage | Jobs, notes, stages, photos and settings |
| `tiq-email` | localStorage | Remembered email |
| `tiq-in` | sessionStorage | Signed-in state for the current tab |
 
Use **Settings > Reset data** to clear saved changes.
 
## Limitations
 
This is a front-end prototype.
 
- Sign-in does not provide real security. Do not enter real passwords or store real candidate data.
- Much of the candidate and analytics content is sample data.
- Uploaded resumes are not read or parsed.
- No emails or invitations are sent.
- Data is not shared between browsers or devices.
 
