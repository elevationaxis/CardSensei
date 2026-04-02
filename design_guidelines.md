# Trading Card Platform Design Guidelines

## Design Approach
**System-Based Approach** with modern dashboard aesthetics, drawing inspiration from:
- **Notion**: Clean data organization, scannable layouts, smart filtering
- **Robinhood/Coinbase**: Pricing displays, chart visualizations, portfolio analytics
- **Discogs**: Collection management, detailed item pages, search functionality

**Core Principle**: Build trust through clarity - users need confidence in AI scanning accuracy, pricing data, and collection valuations. Every interface element should communicate reliability and precision.

---

## Typography System
- **Primary Font**: Inter or similar modern sans-serif via Google Fonts CDN
- **Hierarchy**:
  - Hero/Page Titles: text-4xl font-bold (card names, section headers)
  - Section Headers: text-2xl font-semibold 
  - Card Titles: text-lg font-medium
  - Body Text: text-base font-normal
  - Data/Metrics: text-sm font-medium (prices, stats)
  - Captions/Metadata: text-xs (set info, dates)

---

## Layout System
**Spacing Primitives**: Use Tailwind units of **2, 4, 8, 12, 16** (p-2, gap-4, mb-8, py-12, mt-16)
- Tight spacing: 2-4 (card metadata, inline elements)
- Standard spacing: 8-12 (section padding, component gaps)
- Generous spacing: 16+ (page sections, major separators)

**Grid System**:
- Dashboard: 12-column responsive grid (grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4)
- Card Gallery: Masonry-style grid with consistent card aspect ratios
- Analytics: 2-column split for charts + summary stats

**Container Strategy**:
- Max-width: max-w-7xl for main content
- Full-width for immersive scanning interface
- Sidebar: Fixed 280px width for filters/navigation

---

## Component Library

### Navigation
- **Top Header**: Sticky navigation with logo, search bar, upload button, user avatar
- **Quick Actions Bar**: Prominent "Scan Card" CTA button, "Add Manually" secondary button
- **Breadcrumbs**: For deep navigation (Collection > Baseball > 1989 Upper Deck)

### Card Scanning Interface
- **Full-screen Modal**: Camera viewfinder with corner guides overlay
- **Upload Zone**: Large drag-and-drop area with camera icon, "Drop image or click to upload" text
- **Processing State**: Loading spinner with "Analyzing card..." status text
- **Results Preview**: Side-by-side comparison of uploaded image + extracted details

### Card Components
- **Card Thumbnail**: Square container (aspect-square) with rounded-lg borders, subtle shadow
- **Card Grid Item**: Image + overlay with key details (name, set, estimated value)
- **Detailed Card View**: Large image (60% width) + comprehensive metadata panel (40%)
- **Quick Stats Badge**: Pill-shaped badges for condition, rarity, price trend (↑/↓ indicators)

### Dashboard Widgets
- **Portfolio Summary Card**: Large heading with total value, +/- percentage change, time range selector
- **Value Chart**: Line/area chart showing collection value over time (use Chart.js or Recharts)
- **Recent Activity Feed**: Timeline-style list of recently added/updated cards
- **Top Cards Table**: Sortable table with columns: Image, Name, Set, Grade, Value, Change%

### Pricing Display
- **Multi-Market Grid**: Cards showing prices from different marketplaces (TCGPlayer, eBay, CardMarket)
- **Price History Chart**: Candlestick or line chart with date range selector
- **Confidence Indicator**: Progress bar or badge showing data reliability (e.g., "High Confidence - 47 recent sales")
- **Price Alerts**: Toggle switches with threshold inputs

### Search & Filters
- **Search Bar**: Full-width with icon, autocomplete dropdown showing card suggestions
- **Filter Sidebar**: Collapsible sections (Set, Year, Rarity, Condition, Price Range)
- **Active Filters**: Dismissible chips above results showing applied filters
- **Sort Controls**: Dropdown menu with options (Name, Value, Date Added, Condition)

### Forms & Input
- **Manual Entry Form**: Multi-step wizard with progress indicator
- **Smart Input Fields**: Input with autocomplete dropdown as user types
- **Condition Selector**: Visual grade picker with card condition images
- **Image Upload**: Thumbnail preview grid for multiple card angles

### Data Visualization
- **Distribution Charts**: Donut/pie charts for collection breakdown by set, rarity
- **Bar Charts**: Horizontal bars for top sets by value, card counts
- **Heat Map**: Calendar-style view of acquisition dates
- **Comparison Tables**: Side-by-side card variant comparison

### Empty States
- **No Cards Yet**: Large icon + "Upload your first card" headline + CTA button
- **No Results**: "No cards match your filters" with "Clear filters" action
- **Loading State**: Skeleton screens matching card grid layout

---

## Images

### Hero Section
**No traditional hero image** - instead, use an **interactive scanning interface** as the primary landing experience:
- Immediate "Start Scanning" or "Upload Card" interface above the fold
- Background: Subtle card texture pattern or blurred collection imagery
- Focused on action, not passive imagery

### Card Imagery Strategy
- **Thumbnail Quality**: Maintain aspect ratio, use object-fit-cover for consistency
- **Placeholder**: Gray rectangle with card icon for missing images
- **Gallery View**: High-resolution images in lightbox modal on click
- **Condition Comparison**: Split-view images showing card front/back or different conditions

### Pricing Charts
- Use charting library visuals (Chart.js, Recharts) for all data visualization
- No decorative imagery in analytics sections - data is the hero

---

## Interaction Patterns

### Card Upload Flow
1. Click "Scan Card" → Full-screen upload interface
2. Upload/capture image → AI processing overlay (2-3 seconds)
3. Results screen → Review extracted data with edit option
4. Confirm → Card added to collection with success toast

### Search & Discovery
- Instant search with debounced autocomplete
- Filter changes update results immediately (no "Apply" button needed)
- Clear visual feedback for active filters
- Infinite scroll or "Load More" for large collections

### Data Entry Intelligence
- Auto-fill remaining fields when user selects from autocomplete
- Show confidence scores for AI-extracted data
- Inline editing on card detail pages (click to edit)

---

## Responsive Strategy
- **Mobile (sm)**: Single-column card grid, collapsible filters, bottom navigation
- **Tablet (md)**: 2-column card grid, slide-out filter panel
- **Desktop (lg+)**: 3-4 column grid, persistent sidebar filters, expanded data tables

---

## Accessibility & Polish
- Focus states for all interactive elements (ring-2 ring-offset-2)
- High contrast for pricing data (clear differentiation of positive/negative trends)
- Loading states for all async operations
- Error messages with actionable next steps
- Keyboard navigation support for card grid (arrow keys)