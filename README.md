# Gradient Background Generator

A powerful Next.js application for creating stunning SVG gradient backgrounds with real-time preview, interactive color wheel, and AI-powered color harmony recommendations.

## Features

- **Real-time Preview**: See your gradient backgrounds update instantly as you modify colors
- **Interactive Color Wheel**: Select colors intuitively on a visual color wheel
- **Dual Selection Modes**:
  - **Free Mode**: Manually select and customize individual colors
  - **Smart Recommendation Mode**: AI-powered color harmony suggestions based on color theory
- **Color Harmony Algorithms**: 
  - Complementary (互补色)
  - Triadic (三色)
  - Analogous (邻近色)
  - Split Complementary (分裂互补色)
  - Tetradic (四色)
  - Monochromatic (单色)
- **Preset Templates**: Choose from professionally designed color combinations
- **API Integration**: Generate gradients programmatically via REST API
- **SVG Export**: Download your creations as high-quality SVG files
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Getting Started

Read the documentation at https://opennext.js.org/cloudflare.

## Develop

Run the Next.js development server:

```bash
npm run dev
# or similar package manager command
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Preview

Preview the application locally on the Cloudflare runtime:

```bash
npm run preview
# or similar package manager command
```

## Deploy

Deploy the application to Cloudflare:

```bash
npm run deploy
# or similar package manager command
```

## Testing

Run the color theory algorithm tests:

```bash
node test-color-theory.js
```

This will test all color harmony generation algorithms and the recommendation system.

## Color Selection Features

### Color Wheel
The interactive color wheel allows you to:
- Click anywhere on the wheel to select a color
- Drag to explore different hues and saturations
- See real-time color updates

### Selection Modes

#### Free Mode
- Manually select colors using the color wheel
- Add/remove individual colors
- Edit colors via hex input
- Full control over your palette

#### Smart Recommendation Mode
- Select a base color on the wheel
- System automatically recommends the best color harmony
- Choose from 6 different harmony types:
  1. **Complementary** - Colors opposite on the color wheel (high contrast)
  2. **Triadic** - Three evenly spaced colors (balanced & vibrant)
  3. **Analogous** - Adjacent colors on the wheel (harmonious)
  4. **Split Complementary** - Base color plus two adjacent to its complement
  5. **Tetradic** - Four colors forming a rectangle on the wheel
  6. **Monochromatic** - Variations in lightness/saturation of one hue

### Smart Recommendation Algorithm
The system automatically selects the best harmony type based on your base color:
- **Warm colors** (red, orange, yellow) → Complementary
- **Cool colors** (blue, green, purple) → Analogous
- **Low saturation colors** (grays) → Monochromatic
- **Others** → Triadic

## API Usage

Generate gradients programmatically using the REST API:

```
GET https://gbg.nuclearrockstone.xyz/api?colors=hex_FF0000&colors=hex_00FF00&width=800&height=600
```

### Parameters:
- `colors`: Hex colors with `hex_` prefix (e.g., `hex_FF0000` for red)
- `width`: Image width in pixels (100-2000)
- `height`: Image height in pixels (100-2000)

## Custom Domain

The deployed application is available at:

**gbg.nuclearrockstone.xyz**

Configure your DNS and Cloudflare settings accordingly (add the appropriate CNAME/A records and route the domain to your Cloudflare deployment).

## Project Structure

```
src/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Main page
├── components/            # React components
│   ├── ui/               # UI components (Button, Card, Input)
│   ├── ColorWheel.tsx    # Interactive color wheel component
│   └── ColorPickerPanel.tsx  # Color selection panel with modes
├── hooks/                # Custom React hooks
│   └── useGradientGenerator.tsx
├── lib/                  # Utility functions and services
│   ├── services/         # Business logic
│   ├── colorTheory.ts    # Color harmony algorithms
│   ├── constants.ts      # Color presets
│   └── utils.ts          # Helper functions
```

## Color Theory Implementation

The color harmony algorithms are implemented in `src/lib/colorTheory.ts`:

- **HSL Color Space**: All calculations use HSL (Hue, Saturation, Lightness) for intuitive color manipulation
- **Color Wheel Mathematics**: Angles on the color wheel determine harmony relationships
- **Smart Recommendations**: Algorithm analyzes hue, saturation, and lightness to suggest optimal harmonies

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Color Theory References

- **Complementary Colors**: Colors opposite each other on the color wheel (180° apart)
- **Triadic Colors**: Three colors evenly spaced on the color wheel (120° apart)
- **Analogous Colors**: Colors adjacent to each other on the color wheel (±30°)
- **Split Complementary**: A color and the two adjacent to its complement (150° & 210°)
- **Tetradic Colors**: Four colors forming a rectangle on the color wheel (0°, 60°, 180°, 240°)
- **Monochromatic**: Variations of a single hue using different saturation and lightness values
