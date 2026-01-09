# **App Name**: GeminiLearn

## Core Features:

- Google Sign-In: Authenticate users with their Google accounts using Firebase Authentication.
- File Upload: Upload .txt, .pdf, .jpg, and .png files to be analyzed. Displays a progress bar during upload and navigates to the analysis screen upon completion.
- Gemini-Powered Analysis: Use the Gemini API to analyze uploaded content and generate a short summary and dynamic quiz questions. Incorporates tool usage to determine optimal integration of generated information.
- Dynamic Quiz Generation: Generates multiple choice, fill-in-the-blank, and true/false quiz questions based on the analyzed content.
- Interactive Quiz Interface: Presents users with quiz questions, tracks their answers, and provides immediate feedback, including explanations for incorrect answers.
- Offline History: Saves summaries, quiz questions, user answers, and scores locally using AsyncStorage/SQLite for offline access.
- User Preferences: Allows users to change text size and theme color (light/dark/custom), persisting settings locally.

## Style Guidelines:

- Primary color: Deep Blue (#1E3A8A) to instill trust and focus.
- Background color: Very light blue (#F0F9FF) provides a clean and unobtrusive backdrop.
- Accent color: Vibrant Orange (#EA580C) for highlighting key interactive elements.
- Headline font: 'Poppins' (sans-serif) for headlines. Body font: 'PT Sans' (sans-serif) for body text. Together these create a modern yet readable combination.
- Code font: 'Source Code Pro' (monospace) for displaying any code snippets.
- Minimalist, consistent icons for navigation and content types.
- Smooth, subtle transitions for page navigation and feedback on user interactions.