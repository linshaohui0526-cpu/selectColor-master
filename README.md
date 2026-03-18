# Gradient Background Generator

A powerful Next.js application for creating stunning SVG gradient backgrounds with real-time preview and customizable color palettes.

## Features

- **Real-time Preview**: See your gradient backgrounds update instantly as you modify colors
- **Color Wheel Selection**: Interactive color wheel for intuitive color picking
- **Dual Color Modes**: 
  - **Free Selection**: Choose colors manually from the color wheel
  - **Recommended Selection**: Get AI-powered color combinations based on color theory (complementary, analogous, triadic, etc.)
- **Custom Color Palettes**: Add up to 8 colors to create unique gradients
- **Preset Templates**: Choose from professionally designed color combinations
- **API Integration**: Generate gradients programmatically via REST API
- **SVG Export**: Download your creations as high-quality SVG files
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Getting Started

Read the documentation at https://opennext.js.org/cloudflare.

## Usage

### Color Selection Modes

#### Free Selection Mode
1. Click on the color wheel to select a base color
2. Adjust colors by clicking on individual color swatches or using the color picker input
3. Add or remove colors as needed (supports up to 8 colors)

#### Recommended Selection Mode
1. Switch to "Recommended" mode using the toggle button
2. Select a base color from the color wheel
3. The system will automatically generate a harmonious color combination based on color theory
4. The recommended colors will be applied to your gradient immediately

### Color Theories Used

The recommendation engine uses established color harmony principles:
- **Complementary**: Colors opposite each other on the color wheel
- **Analogous**: Colors adjacent to each other on the color wheel
- **Triadic**: Colors evenly spaced around the color wheel (120° apart)
- **Split Complementary**: A base color plus two colors adjacent to its complement
- **Tetradic**: Two complementary color pairs (90° apart)
- **Monochromatic**: Different shades of the same color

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

## Custom Domain

The deployed application is available at:

**gbg.nuclearrockstone.xyz**

Configure your DNS and Cloudflare settings accordingly (add the appropriate CNAME/A records and route the domain to your Cloudflare deployment).

## API Usage

Generate gradients programmatically using the REST API:

```
GET https://gbg.nuclearrockstone.xyz/api?colors=hex_FF0000&colors=hex_00FF00&width=800&height=600
```

### Parameters:
- `colors`: Hex colors with `hex_` prefix (e.g., `hex_FF0000` for red)
- `width`: Image width in pixels (100-2000)
- `height`: Image height in pixels (100-2000)

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!
