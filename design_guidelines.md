# gogobeans - Game Link Archive Design Guidelines

## Design Approach
**Reference-Based Approach** - Drawing inspiration from modern gaming platforms like Steam, itch.io, and Discord for their playful yet clean aesthetics that appeal to gaming communities.

## Design Principles
- **Gaming-focused visual identity** with playful branding
- **Content-first approach** showcasing games prominently
- **Minimal complexity** since search/categories are excluded
- **Clean, modern interface** that doesn't distract from the games

## Core Design Elements

### A. Color Palette
**Primary Colors:**
- Brand Primary: 280 85% 60% (vibrant purple for gogobeans identity)
- Secondary: 45 95% 55% (warm orange accent for energy)

**Supporting Colors:**
- Dark backgrounds: 220 15% 8% (deep charcoal)
- Light backgrounds: 0 0% 98% (clean white)
- Text: 220 10% 15% (dark) / 0 0% 95% (light)

### B. Typography
- **Primary Font:** Inter (Google Fonts) - clean, gaming-friendly
- **Accent Font:** JetBrains Mono (for any code/URL elements)
- **Hierarchy:** Bold headings, regular body text, minimal font weights

### C. Layout System
**Tailwind Spacing:** Primary units of 4, 8, 16 (p-4, m-8, gap-16)
- Generous spacing for breathing room
- Consistent 16-unit gaps between major sections
- 4-unit padding for cards and buttons

### D. Component Library

**Navigation:**
- Clean header with gogobeans logo
- Minimal navigation (Home, Submit via Google Form link)
- Sticky header with subtle shadow

**Game Cards:**
- Grid layout (responsive: 1-2-3-4 columns)
- Card design with hover effects
- Game thumbnail, title, description preview
- "Play Game" button as primary CTA

**Buttons:**
- Rounded corners (rounded-lg)
- Primary: purple background
- Secondary: outline style with blur backdrop when over images

**Layout Sections:**
- Hero section with gogobeans branding
- Game grid as main content area
- Simple footer with submission link

### E. Visual Elements

**Gradients:**
- Hero background: Subtle purple to dark gradient (280 85% 60% to 220 15% 8%)
- Card hover states: Gentle purple glow

**Gaming Aesthetic:**
- Subtle gaming-inspired elements (pixel-perfect borders, slight retro touches)
- Modern flat design with depth through shadows
- Playful but professional brand personality

## Images
- **Large hero image:** Yes - feature a gaming-themed illustration or abstract gaming elements as hero background
- **Game thumbnails:** Each game card should display a thumbnail/screenshot
- **Logo placement:** gogobeans logo prominently in header, possibly with a playful gaming-inspired icon

## Special Considerations
- **Google Form integration:** Style the "Submit Game" button to seamlessly link to external Google Form
- **Responsive grid:** Game cards adapt from 1 column (mobile) to 4 columns (desktop)
- **Loading states:** Simple skeleton cards for when games are loading
- **Empty state:** Friendly message when no games are available yet