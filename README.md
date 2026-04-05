# testPelions2

A production-ready HTML, CSS, and JavaScript application with modern development tooling and best practices.

## Features

- 🚀 Modern JavaScript (ES6+) with Babel transpilation
- 🎨 CSS with PostCSS and autoprefixer
- 📦 Webpack for bundling and development server
- 🔍 ESLint for code linting
- 💅 Prettier for code formatting
- 🔄 Hot reload development server
- 📁 Clean project structure
- 🌐 Cross-browser compatibility

## Project Structure

```
testPelions2/
├── src/
│   ├── css/
│   │   ├── main.css
│   │   ├── base/
│   │   ├── components/
│   │   └── utils/
│   ├── js/
│   │   ├── main.js
│   │   ├── components/
│   │   └── utils/
│   ├── assets/
│   │   ├── images/
│   │   └── fonts/
│   └── index.html
├── dist/ (generated)
└── configuration files
```

## Quick Start

### Prerequisites

- Node.js (version 16 or higher)
- npm or yarn

### Installation

1. Clone or download this project
2. Install dependencies:

```bash
npm install
```

### Development

Start the development server with hot reload:

```bash
npm start
```

This will open your browser to `http://localhost:3000`

Alternatively, you can use webpack dev server:

```bash
npm run dev
```

### Building for Production

Create an optimized production build:

```bash
npm run build
```

The built files will be in the `dist/` directory.

## Available Scripts

- `npm start` - Start live development server
- `npm run dev` - Start webpack development server
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Run ESLint and fix issues
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check if code is formatted
- `npm run clean` - Remove dist directory

## Development Guidelines

### Code Style

This project uses ESLint and Prettier for consistent code formatting. Run the linting and formatting commands before committing:

```bash
npm run lint:fix
npm run format
```

### CSS Architecture

The CSS is organized using a modular approach:

- `base/` - Reset styles, typography, base element styles
- `components/` - Component-specific styles
- `utils/` - Utility classes and helpers

### JavaScript Structure

- `main.js` - Application entry point
- `components/` - Reusable JavaScript components
- `utils/` - Utility functions and helpers

## Browser Support

This project supports:

- Chrome (last 2 versions)
- Firefox (last 2 versions)
- Safari (last 2 versions)
- Edge (last 2 versions)

## License

MIT License - see LICENSE file for details