# Design Guidelines: Anonymous Multi-language E-commerce Platform

## Design Approach
**Reference-Based Approach** inspired by Starlink.com - creating a futuristic, high-tech aesthetic that conveys trust and innovation while maintaining anonymity for creators.

## Core Design Elements

### A. Color Palette
**Dark Mode Primary (following Starlink aesthetic):**
- Background: 220 15% 8% (deep space blue-black)
- Surface: 220 12% 12% (slightly lighter surface)
- Primary: 220 100% 70% (bright blue for CTAs)
- Secondary: 200 80% 60% (cyan accents)
- Text Primary: 0 0% 95% (near white)
- Text Secondary: 220 10% 70% (muted gray)
- Success: 120 60% 50% (green for approved reviews/payments)
- Warning: 40 90% 60% (amber for pending status)
- Error: 0 70% 55% (red for negative reviews/errors)

### B. Typography
- **Primary Font:** Inter (clean, modern, tech-focused)
- **Accent Font:** Space Grotesk (for headers, futuristic feel)
- **Sizes:** Text-sm (14px), text-base (16px), text-lg (18px), text-xl (20px), text-2xl (24px), text-4xl (36px)

### C. Layout System
**Spacing:** Consistent use of Tailwind units: 2, 4, 6, 8, 12, 16, 24
- Tight spacing: p-2, m-2 for compact elements
- Standard spacing: p-4, m-4 for general layout
- Generous spacing: p-8, m-8 for section separation

### D. Component Library

**Navigation:**
- Floating glass-morphism header with language switcher (УЗ/EN/РУ)
- Semi-transparent background with blur effect
- Minimalist navigation icons

**Forms:**
- Dark input fields with subtle blue borders
- Registration form: Phone, Email, Full Name, Password fields
- Floating labels with smooth animations
- Glass-morphism card containers

**Payment Interface:**
- Prominent card display section showing bank details
- Upload area for payment receipts with drag-drop
- Status indicators: "Pending Review (24h)", "Approved", "Rejected"

**Review System:**
- Star rating component with subtle glow effects
- Public reviews display (approved only)
- Personal review history in user dashboard
- Admin moderation interface with approve/edit/hide controls

**Admin Panel:**
- Dark dashboard with data cards
- Product management with image upload
- Document management for company credibility
- Review moderation with sentiment indicators
- License agreement editor with live preview

### E. Animations
Minimal, purposeful animations:
- Subtle fade-ins for content loading
- Smooth transitions for language switching
- Gentle hover effects on interactive elements

## Images
**Hero Section:** Large atmospheric space/technology image with Earth or satellite connectivity theme, overlaid with semi-transparent content blocks

**Product Images:** Clean product shots on dark backgrounds with subtle lighting effects

**Trust Documents:** Display area for company credibility documents with download functionality

**Payment Visual:** Clear bank card visual or QR code display for payment instructions

The design should feel premium, trustworthy, and technologically advanced while maintaining user privacy and creator anonymity through careful omission of identifying metadata or creator information.