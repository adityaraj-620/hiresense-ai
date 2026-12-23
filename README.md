# HireSense AI - Intelligent Interview Platform
Live Link Page  ---https://hiresense-ai-murex.vercel.app/

HireSense AI is a next-generation recruitment platform built with **Next.js 15**, **Firebase**, and **GenAI** (powered by Genkit and Gemini 2.5).

## 🚀 Deployment Guide

### 1. Create a GitHub Repository
1. Log in to [GitHub](https://github.com).
2. Create a new **Public** or **Private** repository named `hiresense-ai`.
3. Do **not** initialize it with a README, license, or gitignore (the app already has these).

### 2. Push Code to GitHub
Open your terminal in the project root and run:
```bash
git init
git add .
git commit -m "Initial commit: AI-Powered Recruitment Platform"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/hiresense-ai.git
git push -u origin main
```

### 3. Connect to Firebase App Hosting
1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Select your project: `studio-7526313227-53f27`.
3. In the sidebar, click **Build** > **App Hosting**.
4. Click **Get Started** or **New Backend**.
5. Connect your GitHub account and select the `hiresense-ai` repository.
6. Follow the setup wizard (use default settings).
7. Firebase will now automatically build and deploy your app every time you push to the `main` branch.

---

## 🛠 Tech Stack
- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS & ShadCN UI
- **Animations**: Three.js Shaders & Motion
- **Database/Auth**: Firebase Firestore & Authentication
- **AI**: Genkit with Gemini 2.5 Flash

## 📁 Key Features
- **AI Resume Parsing**: Extracts skills and experience from resumes automatically.
- **Smart Job Posting**: AI-generated interview questions based on job descriptions.
- **Coding Lab**: Real-time code analysis and feedback for candidates.
- **Video Interviews**: Integrated WebRTC mock room for live sessions.
- **Skill Analytics**: Radar charts for candidate proficiency visualization.

## 🔑 Authentication Setup (GitHub/Google)
To enable social login, you must enable the providers in the [Firebase Console](https://console.firebase.google.com/) under **Authentication** > **Sign-in method**. For GitHub, ensure you set up an OAuth App in your GitHub developer settings using the callback URL provided by Firebase.
