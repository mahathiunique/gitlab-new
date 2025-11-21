# GitLab AI Code Reviewer

A modern, Gemini-powered code analysis tool for GitLab repositories.

## Setup Instructions

1.  **Install Dependencies:**
    ```bash
    npm install
    ```

2.  **Run Development Server:**
    ```bash
    npm run dev
    ```

3.  **Open in Browser:**
    Visit `http://localhost:5173` (or the port shown in your terminal).

## Note on API Keys
The application is currently configured to use an environment variable or a hardcoded key in `App.jsx`. For production, ensure you secure your Google Gemini API key.