# Contributing to Silent Support

Thank you for your interest in contributing! 🙏

## Core Principle

**Before contributing, ask yourself:**
> "Does this feature respect anonymity, prevent abuse, and serve the person asking for help?"

If yes, proceed. If no, let's discuss why it might harm the platform's mission.

---

## What We're Looking For

### ✅ Welcome Contributions:
- **Bug fixes** - Anything that's broken
- **Accessibility improvements** - Screen reader support, keyboard navigation, color contrast
- **Performance optimizations** - Faster, lighter, better
- **Documentation** - Clearer explanations, better examples
- **Translations** - Make this available in more languages
- **Security fixes** - Protect user privacy and safety

### ⚠️ Discuss First:
- **New features** - Open an issue before coding
- **UI changes** - Explain why the current design doesn't work
- **Architecture changes** - Database, auth, hosting decisions

### ❌ Will Not Accept:
- Gamification (points, badges, streaks, levels)
- Social features (profiles, friends, followers, likes)
- AI-generated responses (humans help humans)
- Tracking/analytics beyond aggregate impact metrics
- Notifications that pressure users to respond
- Features that prioritize engagement over dignity

---

## How to Contribute

### 1. Fork & Clone
```bash
git clone https://github.com/yourusername/silent-support.git
cd silent-support
npm install
```

### 2. Create a Branch
```bash
git checkout -b fix/your-bug-fix
# or
git checkout -b feature/your-feature
```

### 3. Make Changes
- Follow existing code style
- Test your changes locally
- Update documentation if needed

### 4. Test Thoroughly
```bash
npm start
```

**Test checklist:**
- [ ] Post a request (all categories)
- [ ] Respond to a request
- [ ] Mark request as resolved
- [ ] Rate limiting works
- [ ] Report system works
- [ ] Helper reflection shows
- [ ] Mobile responsive
- [ ] Keyboard navigation works

### 5. Commit with Clear Messages
```bash
git commit -m "Fix: Rate limiting now checks most recent request"
```

**Good commit messages:**
- "Fix: Withdraw button now appears on user's own requests"
- "Improve: Add ARIA labels for screen readers"
- "Refactor: Optimize getCommunityContext with useMemo"

**Bad commit messages:**
- "update"
- "fix stuff"
- "trying something"

### 6. Submit Pull Request
- Describe what you changed and why
- Reference any related issues
- Include screenshots for UI changes

---

## Code Standards

### React Best Practices
- Functional components with hooks
- Clear, descriptive variable names
- Comments for complex logic only
- useMemo/useCallback for performance-critical code

### Accessibility
- Semantic HTML (`<button>`, `<nav>`, `<main>`, etc.)
- ARIA labels where needed
- Keyboard navigation support
- Color contrast ratio ≥ 4.5:1

### Privacy & Security
- No tracking users across sessions
- No collecting personal data
- No third-party analytics (unless privacy-focused like Plausible)
- localStorage for client-side only
- Never log sensitive data

---

## Bug Reports

**Good bug report includes:**
1. What you expected to happen
2. What actually happened
3. Steps to reproduce
4. Browser/OS version
5. Screenshots if applicable

**Example:**
```
**Expected:** Withdraw button should appear on my request
**Actual:** Withdraw button is hidden
**Steps:** 
1. Post a request as User A
2. Check the request card
3. Withdraw button is missing

**Browser:** Chrome 120, Windows 11
**Screenshot:** [attached]
```

---

## Feature Requests

Before opening a feature request, ask:

1. **Does this align with the core mission?**
   - Helping people ask for help anonymously
   - Preventing abuse without surveillance
   - Keeping the platform quiet and dignified

2. **Does this add complexity users will notice?**
   - If yes, is the benefit worth it?

3. **Could this be misused?**
   - If yes, how do we prevent it?

**Good feature request format:**
```markdown
## Problem
Users can't tell if their request has been seen

## Proposed Solution
Add a subtle "X people viewed" counter (no names, just number)

## Alternatives Considered
- Push notifications (rejected: too aggressive)
- Read receipts (rejected: violates anonymity)

## Concerns
- Could create pressure to respond
- Might discourage posting if views are low

## Implementation Notes
- Only visible to request owner
- Updates passively, no live tracking
```

---

## Questions?

Open an issue with the `question` label. We're here to help!

---

## Code of Conduct

### Be Kind
- Assume good intentions
- Explain clearly without condescension
- Celebrate others' contributions

### Be Honest
- If something won't work, say why
- If you don't know, say so
- If you disagree, explain your reasoning

### Be Protective
This platform exists to help vulnerable people. We take that responsibility seriously. If a change could harm users, we won't merge it — even if it's technically impressive.

---

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

**Thank you for helping build something that matters.** 💙
