# Quick Start Guide

Get Silent Support running locally in 5 minutes.

---

## Prerequisites

- Node.js 16+ ([Download](https://nodejs.org/))
- npm or yarn
- A code editor (VS Code recommended)

---

## Installation

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/silent-support.git
cd silent-support
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Start Development Server
```bash
npm start
```

App will open at `http://localhost:3000`

---

## Project Structure

```
silent-support/
├── src/
│   ├── App.jsx                 # Main component (silent-support.jsx)
│   ├── index.js               # Entry point
│   └── index.css              # Global styles (Tailwind)
├── public/
│   └── index.html             # HTML template
├── README.md                  # Main documentation
├── CONTRIBUTING.md            # Contribution guidelines
├── DEPLOYMENT_GUIDE.md        # How to deploy
├── LINKEDIN_POST.md           # Launch templates
└── package.json               # Dependencies
```

---

## Key Files

### `/src/App.jsx`
The entire app in one file. Includes:
- Request posting and browsing
- Response system
- Status progression (open → in-progress → resolved)
- Moderation (report/hide)
- Helper reflection
- Community context

### `/src/index.css`
Tailwind CSS utilities. Add custom styles here if needed.

---

## Available Scripts

### `npm start`
Runs development server with hot reload.

### `npm run build`
Creates production build in `/build` folder.

### `npm test`
Runs test suite (if you add tests).

---

## Development Workflow

### 1. Make Changes
Edit `src/App.jsx` or create new components.

### 2. Test Locally
```bash
npm start
```

Test these flows:
- [ ] Post request
- [ ] Respond to request  
- [ ] Mark as resolved
- [ ] Report response
- [ ] Helper reflection

### 3. Build for Production
```bash
npm run build
```

### 4. Test Production Build
```bash
npx serve build
```

---

## Common Issues

### "Module not found: lucide-react"
```bash
npm install lucide-react
```

### Tailwind classes not working
Add to `public/index.html`:
```html
<script src="https://cdn.tailwindcss.com"></script>
```

Or install properly:
```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

### localStorage not persisting
- Check browser privacy settings
- Disable incognito mode
- localStorage limit is ~5-10MB

---

## Configuration

### Tailwind (Optional)
If using Tailwind CLI instead of CDN, configure `tailwind.config.js`:

```javascript
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

### Environment Variables (Future)
When you add Firebase:

Create `.env.local`:
```
REACT_APP_FIREBASE_API_KEY=your_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=your_domain
REACT_APP_FIREBASE_PROJECT_ID=your_project_id
```

**Never commit `.env.local` to git!**

---

## Features Overview

### Phase 1: Core Functionality
- [x] Anonymous posting
- [x] Category-based organization
- [x] Help type selection (advice/resources/listen)
- [x] Status progression (open/in-progress/resolved)
- [x] Edit/withdraw requests
- [x] Crisis escalation detection
- [x] Rate limiting (category-specific)

### Phase 2: Community Intelligence
- [x] Silent matching (passive context)
- [x] Similar resolved requests
- [x] Helper reflection (local only)
- [x] Quiet appreciation

### Trust & Safety
- [x] Report system (auto-hide after 2 reports)
- [x] No self-response
- [x] Owner-only controls
- [x] Thread locking on resolution

---

## Tech Stack

- **React** 18.2+ (functional components, hooks)
- **Tailwind CSS** for styling
- **Lucide React** for icons
- **localStorage** for client-side persistence (will migrate to Firebase)

---

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

**Mobile:**
- iOS Safari 14+
- Chrome Android 90+

---

## Performance Tips

1. **useMemo** already applied to expensive calculations
2. **List virtualization** - Consider if you get 100+ requests
3. **Image optimization** - Not needed (no images currently)
4. **Code splitting** - Not needed (single-page app)

---

## Debugging

### React DevTools
Install: [Chrome](https://chrome.google.com/webstore/detail/react-developer-tools/fmkadmapgofadopljbjfkapdkoienihi) | [Firefox](https://addons.mozilla.org/en-US/firefox/addon/react-devtools/)

### localStorage Inspector
Chrome DevTools → Application → Local Storage → `http://localhost:3000`

View:
- `silent-support-user-id` - Your anonymous ID
- `silent-support-data` - All requests and responses
- `helper-reflections` - Your helper feelings log

### Console Logging
Withdraw button has debug logs. Check console if it's not working:
```javascript
console.log('Attempting to withdraw request:', requestId);
```

---

## Next Steps

1. **Read README.md** - Understand the philosophy
2. **Browse CONTRIBUTING.md** - Learn contribution guidelines
3. **Check DEPLOYMENT_GUIDE.md** - When ready to deploy
4. **Review LINKEDIN_POST.md** - Launch templates

---

## Need Help?

- Open an issue on GitHub
- Read existing issues for solutions
- Check DEPLOYMENT_GUIDE.md for hosting questions

---

**Happy coding! Build something meaningful.** 💙
