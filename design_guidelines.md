# EchoSoul - Design Guidelines

## Design Approach
**Reference-Based Approach** drawing inspiration from:
- **Calm/Headspace**: Soothing, therapeutic interface with gentle transitions
- **Day One**: Premium journaling aesthetic with rich media integration
- **Notion**: Clean organization and content hierarchy
- **Instagram**: Memory-centric media presentation

**Core Principles:**
1. **Emotional Safety**: Design should feel like a warm, private sanctuary
2. **Temporal Narrative**: Visual language that suggests past, present, and future
3. **Sensory Richness**: Embrace multimedia (text, voice, images) with equal importance
4. **Gentle Guidance**: Interface should feel like a supportive companion, not a demanding tool

---

## Typography System

**Font Families** (via Google Fonts):
- **Primary**: 'Inter' - for UI elements, buttons, labels, data
- **Display**: 'Poppins' - for headings, emotional quotes, journal titles

**Hierarchy:**
- **Hero/Page Titles**: Poppins, 2.5rem (40px), weight 600, tracking tight
- **Section Headers**: Poppins, 1.875rem (30px), weight 500
- **Card Titles**: Inter, 1.25rem (20px), weight 600
- **Body Text**: Inter, 1rem (16px), weight 400, line-height 1.6
- **Metadata/Timestamps**: Inter, 0.875rem (14px), weight 400, opacity 70%
- **Emotion Labels**: Poppins, 0.75rem (12px), weight 500, uppercase, letter-spacing wide

---

## Layout & Spacing System

**Tailwind Spacing Units**: Consistently use `p-4`, `p-6`, `p-8`, `gap-4`, `gap-6`, `gap-8`, `m-4`, `m-6`

**Grid Systems:**
- **Dashboard**: 12-column responsive grid
- **Journal Entries**: Masonry-style grid on desktop (3 columns), stack on mobile
- **Memory Vault**: Pinterest-style staggered grid
- **Chat Interface**: Single column, max-w-3xl centered

**Responsive Breakpoints:**
- Mobile: Single column, full-width cards with p-4
- Tablet (md:): 2-column grids, p-6
- Desktop (lg:): 3-column grids where appropriate, p-8

---

## Component Library

### Navigation
**Global App Shell:**
- **Sidebar Navigation** (desktop): Fixed left sidebar, 280px width, with icon + label menu items
  - Home/Dashboard, Journal, AI Chat, Memory Vault, Letters, Profile
  - User profile card at bottom with emotion status indicator
- **Mobile**: Bottom tab bar with icons, 5 primary actions
- **Top Bar**: Contextual actions, notification bell, quick-add floating action button (FAB)

### Cards & Containers
**Journal Entry Cards:**
- Rounded corners (rounded-2xl)
- Soft shadow (shadow-md on hover: shadow-lg)
- Padding: p-6
- Entry type indicator badge (text/voice/image icon)
- Emotion pill badge with soft glow effect
- Timestamp in subtle text
- Preview of content (truncated)
- Hover: Gentle lift animation (translateY -2px)

**Memory Capsule Cards:**
- Aspect ratio preserved for images (16:9 or 1:1)
- Overlay gradient on hover revealing metadata
- "Locked until [date]" overlay for future-dated items
- Play button for voice/video centered on thumbnail

**Chat Bubbles:**
- User messages: Rounded (rounded-tr-sm rounded-tl-2xl rounded-b-2xl), align right
- AI responses: Rounded (rounded-tl-sm rounded-tr-2xl rounded-b-2xl), align left
- Timestamp below each message cluster
- AI avatar (small, 32px) next to AI messages with emotion-based glow

### Forms & Inputs
**Text Inputs:**
- Rounded (rounded-xl)
- Border subtle, focus ring with soft glow
- Padding: px-4 py-3
- Placeholder text with reduced opacity
- Error states with gentle shake animation

**Rich Text Editor** (for journal):
- Floating toolbar with formatting options
- Inline emoji picker
- Voice record button integrated
- Image upload with drag-and-drop zone
- Auto-save indicator

**Voice Recorder:**
- Circular waveform visualization during recording
- Animated recording pulse
- Playback scrubber with waveform preview

### Data Visualization
**Mood Dashboard:**
- **Emotion Graph**: Line chart showing mood trends over time (Recharts)
  - X-axis: Dates, Y-axis: Emotion score
  - Smooth curves, gradient fill below line
  - Interactive tooltips on hover
- **Mood Calendar Heatmap**: 
  - Grid calendar view, each day colored by dominant emotion
  - Intensity variations for emotion strength
  - Click day to see entries
- **Emotion Distribution Pie Chart**: Showing percentage breakdown of emotions over selected period

**Stats Cards:**
- Total entries count
- Streak counter (consecutive days journaling)
- Most frequent emotion
- Grid of 3-4 cards with icons and large numbers

### AI Chat Interface
**Chat Modes Toggle:**
- Segmented control switching between "Younger Self" and "Future Self"
- Different avatar/accent treatments for each mode
- Subtle background shift between modes

**Message Area:**
- Infinite scroll with date separators
- "Typing..." indicator with animated dots
- Context pills showing which past entries AI is referencing
- "Memory snapshot" cards when AI recalls specific journal entry

### Letters to Future Self
**Compose Interface:**
- Full-screen modal or dedicated page
- Date picker for "Open on" date
- Rich text editor
- Option to attach voice message or image
- "Seal and Save" primary action

**Letter Vault Display:**
- Timeline view showing sealed letters chronologically
- Locked letter envelopes (visual metaphor)
- Count-down timer for upcoming letter unlocks
- Celebration animation when letter unlocks

---

## Images

**Hero Images:**
- **Dashboard**: No large hero image - lead with emotion status and quick stats
- **Landing/Welcome Screen** (if needed): Soft abstract gradient illustration suggesting emotional journey (consider AI-generated abstract art or custom illustration)
- **Memory Vault**: Gallery-first approach - no hero, images ARE the content

**Image Treatments:**
- Rounded corners throughout (rounded-xl or rounded-2xl)
- Soft shadow on cards
- Image overlays use backdrop-blur-sm for readability
- Action buttons on images: backdrop-blur-md background with reduced opacity

**Illustrative Elements:**
- AI Avatar: Glowing orb or abstract form that shifts hue based on emotion context
- Empty states: Gentle illustrations (not stock photos) suggesting emotional themes
- Emotion icons: Custom icon set representing different emotional states (joy, sadness, hope, anxiety, peace, etc.)

**Media Optimization:**
- Lazy loading for journal image grids
- Thumbnail previews with full-size lightbox on click
- Preserve aspect ratios in grid layouts

---

## Interactions & Animations

**Micro-interactions:**
- Button press: Gentle scale down (scale-95) on active
- Card hover: Subtle lift (translateY -2px, shadow increase)
- Form validation: Smooth error message slide-in
- Success states: Subtle checkmark animation

**Page Transitions:**
- Smooth fade between routes (200ms)
- Stagger animations for card grids (each card animates in sequentially)
- Modal overlays: Fade in backdrop + slide up content

**Emotion Animations (Use Sparingly):**
- AI avatar pulse/glow that responds to conversation
- Mood graph draw-in animation on dashboard load
- Letter seal/unseal animation
- Emotion badge subtle shimmer

**NO animations for:**
- Scrolling effects
- Continuous background animations
- Distracting parallax
- Auto-playing content

---

## Page-Specific Layouts

### Dashboard
- **Top**: Welcome message with user name + current emotion summary
- **Stats Row**: 4 cards showing key metrics (entries, streak, insights, upcoming letters)
- **Emotion Visualization**: Large chart area with tabs (Week/Month/Year views)
- **Recent Entries**: Grid of 6 most recent journal cards
- **AI Insight Card**: Weekly reflection summary in prominent card

### Journal
- **Header**: Search bar, filter by emotion/date, "New Entry" button
- **View Toggle**: Grid view / List view / Calendar view
- **Entry Grid**: Masonry layout, entry cards with previews
- **Entry Detail Modal**: Full-screen overlay showing complete entry with edit capabilities

### AI Chat
- **Mode Selector**: Top toggle between "Younger Self" and "Future Self"
- **Chat Area**: Centered, max-w-3xl, message bubbles
- **Input Area**: Fixed bottom with text input + voice button + send
- **Context Sidebar** (desktop): Shows relevant past entries AI is drawing from

### Memory Vault
- **Gallery Grid**: Pinterest-style staggered grid
- **Filter Bar**: By type (images/voice/video/text), by date range
- **Upload Zone**: Drag-and-drop area prominently placed
- **Locked Items**: Visual lock icon overlay with unlock date

### Letters
- **Timeline View**: Vertical timeline of all letters (past and future)
- **Compose FAB**: Floating action button to write new letter
- **Letter Cards**: Envelope visual with "Sealed" or "Open" state
- **Reading View**: Full-screen letter reader with date received header

### Profile
- **Avatar Section**: Large profile image, emotion status, edit button
- **Emotion Summary**: Overall emotional patterns, personality insights from AI
- **Settings**: Privacy controls, notification preferences, data export
- **Achievement Badges**: Journaling milestones

---

## Accessibility

- **ARIA Labels**: All interactive elements properly labeled
- **Keyboard Navigation**: Full keyboard support for all actions, visible focus indicators
- **Screen Reader**: Emotion labels read aloud, image alt text for all media
- **Contrast**: Ensure text meets WCAG AA standards despite pastel theme
- **Motion**: Respect `prefers-reduced-motion` for all animations

---

**Design Philosophy Summary:**
EchoSoul should feel like opening a beautifully crafted journal that understands you. Every interaction should be gentle, thoughtful, and respectful of the emotional weight of the content. The interface should fade into the background, allowing memories and reflections to take center stage, while providing intelligent, supportive AI companionship when needed.