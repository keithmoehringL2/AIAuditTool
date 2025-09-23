# AI-Automation Audit Tool - Design Guidelines

## Design Approach
**Reference-Based Approach**: Drawing inspiration from productivity tools like Notion and Linear for the wizard interface, combined with data visualization patterns from analytics dashboards. The tool requires a balance of guided workflow and professional data presentation.

## Core Design Elements

### Color Palette
**Primary Brand Colors:**
- Primary: 200 100% 15% (Deep teal #003a50)
- Secondary: 184 100% 31% (Vibrant teal #008e97) 
- Accent: 14 98% 51% (Orange #fc4c02)

**UI Colors:**
- Success/Automate Now: 142 69% 58% (Green)
- Warning/Start Prepping: 45 93% 47% (Yellow)
- Info/Quick Wins: 200 100% 15% (Primary blue)
- Neutral/Revisit Later: 220 9% 46% (Grey)

### Typography
**Font Stack:** Inter via Google Fonts
- Headers: 600 weight, sizes from text-xl to text-4xl
- Body: 400 weight, text-base and text-sm
- Labels: 500 weight, text-sm

### Layout System
**Spacing Units:** Consistent use of Tailwind spacing - primary units: 2, 4, 6, 8, 12, 16
- Component padding: p-6 or p-8
- Section margins: mb-8 or mb-12
- Button padding: px-6 py-3

## Component Library

### Navigation & Progress
- **Top Navigation**: Persistent header with logo, step navigation, and CTA buttons
- **Progress Indicator**: Linear progress bar showing steps 1-4 with active state styling
- **Wizard Navigation**: Back/Next buttons with consistent styling

### Task Management
- **Task Entry Table**: Clean, expandable table with auto-save indicators
- **Rating Cards**: Accordion-style cards per task with collapsible factor ratings
- **Rating Controls**: Custom styled range sliders (1-5) with visual tick marks

### Data Visualization
- **Quadrant Chart**: Using Recharts with custom styling matching brand colors
- **Priority Table**: Sortable data table with score columns and recommendation badges
- **Tooltips**: Subtle, informative overlays for rubric guidance

### Forms & Interactions
- **Input Fields**: Rounded borders, focus states using secondary color
- **Buttons**: Primary (solid), secondary (outline), and ghost variants
- **Modals**: Clean overlays for account creation and help content

### Export & Persistence
- **PDF Export**: Prominent CTA button with email capture modal
- **Save Options**: Account creation flow with Google OAuth integration

## Quadrant Visualization Design
- **Color Coding**: Four distinct zones matching recommendation types
- **Interactive Dots**: Hover states revealing task details and scores  
- **Axis Labels**: Clear scoring indicators (0-100 scale)
- **Legend**: Color-coded quadrant explanations

## Mobile Responsiveness
- **Breakpoints**: Mobile-first approach using Tailwind's responsive prefixes
- **Touch Targets**: Minimum 44px touch targets for mobile interactions
- **Table Adaptation**: Horizontal scroll or stacked cards on mobile
- **Chart Scaling**: Responsive quadrant visualization for smaller screens

## Key UX Principles
- **Progressive Disclosure**: Step-by-step wizard prevents cognitive overload
- **Immediate Feedback**: Auto-save indicators and real-time score calculations
- **Contextual Help**: Always-accessible rubric guidance via tooltips
- **Visual Hierarchy**: Clear distinction between sections and priority levels

The design emphasizes professional credibility while maintaining approachability through the guided wizard format and clear visual feedback systems.