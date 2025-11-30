# WillowVoice

A voice-powered search interface prototype built with Next.js, React, and Tailwind CSS.

## Features

- Interactive search input field
- Animated waveform visualization that appears on focus
- PWA-ready for mobile installation
- Optimized for Vercel deployment

## Getting Started

First, install the dependencies:

```bash
npm install
```

Then, run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## PWA Icons

To complete the PWA setup, you'll need to create icon files:
- `public/icon-192x192.png` (192x192 pixels)
- `public/icon-512x512.png` (512x512 pixels)

You can use the `public/icon.svg` as a base and convert it to PNG format using an online tool or image editing software.

## Deployment

This project is configured for Vercel deployment. Simply connect your repository to Vercel and deploy.

## Usage

- Click or focus on the search input to see the animated waveform bubble
- Start typing to hide the waveform bubble
- Press Esc to dismiss the waveform bubble
