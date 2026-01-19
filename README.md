# Media Converter Frontend

A Next.js 14 application providing a minimalist and attractive interface for the Media Converter API.

## Features
- **Modern UI**: Built with Tailwind CSS and Framer Motion (ready).
- **Drag & Drop**: Intuitive file upload.
- **Real-time Status**: Polls the backend for conversion progress.
- **Batch Actions**: Convert or download all files at once.
- **Theme**: Styled with a clean, premium aesthetic.

## Prerequisite
- Node.js 18+
- The Backend running on port 8000 (Docker).

## Getting Started

1.  **Install Dependencies**:
    ```bash
    npm install
    ```

2.  **Run Development Server**:
    ```bash
    npm run dev
    ```
    Open [http://localhost:3000](http://localhost:3000) in your browser.

## Configuration
- The backend URL is set to `http://localhost:8000`. To change it, edit `src/lib/api.ts`.

## Building for Production
```bash
npm run build
npm start
```

## Troubleshooting
- If you encounter build errors related to linting, `next.config.ts` is configured to ignore them, but ensure you have the latest Node.js.
- Ensure the Backend is running and CORS is enabled (already configured in `main.py`).
