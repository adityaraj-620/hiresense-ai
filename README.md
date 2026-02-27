# HireSense AI - Intelligent Interview Platform

This is a Next.js 15 application powered by Firebase and GenAI for modern recruitment.

## 🚀 Getting Started

To enable **GitHub Login**, follow these steps:

### 1. Create a GitHub OAuth App
1. Go to your [GitHub Developer Settings](https://github.com/settings/developers).
2. Click **New OAuth App**.
3. **Application Name**: `HireSense AI`
4. **Homepage URL**: `https://studio-7526313227-53f27.firebaseapp.com`
5. **Authorization callback URL**: `https://studio-7526313227-53f27.firebaseapp.com/__/auth/handler`
6. Click **Register application**.

### 2. Configure Firebase Console
1. Copy the **Client ID** and **Client Secret** from GitHub.
2. Go to your [Firebase Console](https://console.firebase.google.com/).
3. Navigate to **Authentication** > **Sign-in method**.
4. Click **Add new provider** > **GitHub**.
5. Enable it and paste the **Client ID** and **Client Secret**.
6. Save the changes.

## 🛠 Tech Stack
- **Framework**: Next.js 15 (App Router)
- **Database/Auth**: Firebase Firestore & Authentication
- **AI**: Genkit with Gemini 2.5 Flash
- **UI**: Tailwind CSS, ShadCN UI, Lucide Icons
- **Charts**: Recharts (Radar charts for skill analytics)

## 📁 Key Features
- **Video Interviews**: Real-time video conferencing (Mock integration).
- **AI Resume Parsing**: Extracts skills and experience from resumes.
- **Coding Lab**: Real-time feedback on code submissions.
- **Analytics**: Beautiful radar charts for candidate skills.
