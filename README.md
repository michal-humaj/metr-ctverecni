# Metr Čtvereční

Chrome extension that displays price per square meter on sreality.cz property listings.

## Features

- Shows price per m² on property detail pages
- Shows price per m² on search results pages
- Works for both apartments and houses
- For houses, uses "Užitná plocha" (usable area), not land area ("pozemek")
- Handles SPA navigation (works when clicking between pages)

## Installation

1. Download or clone this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" (top right)
4. Click "Load unpacked" and select this folder

## Supported Pages

- `sreality.cz/detail/*` - Property detail pages
- `sreality.cz/hledani/*` - Search results pages

## How it works

The extension extracts:
- **Price**: From the main price display
- **Area**: From "Užitná plocha" in specs (for houses) or from the title (for apartments)

Then calculates and displays: `price ÷ area = Kč/m²`

