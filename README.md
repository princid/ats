# ATS Resume Checker 🚀

A beautiful, efficient, and free ATS (Applicant Tracking System) resume checker built with Next.js, Shadcn UI, and Tailwind CSS.

<img width="1054" height="852" alt="image" src="https://github.com/user-attachments/assets/562c237e-2c3c-40ae-ab9c-63ed6316faa4" />


## Features ✨

- **PDF Resume Upload** - Upload your resume in PDF format for automatic text extraction
- **Real-time ATS Analysis** - Instantly analyze your resume against job descriptions
- **Keyword Matching** - See which keywords from the JD are present or missing in your resume
- **ATS Score** - Get a percentage score showing how well your resume matches the job
- **Actionable Suggestions** - Receive personalized recommendations to improve your resume
- **Format Analysis** - Check for ATS-compatible formatting issues
- **Beautiful UI** - Clean, minimal, and elegant design using Shadcn UI components
- **Dark Mode** - Full dark mode support
- **Responsive** - Works perfectly on all devices

## Tech Stack 🛠️

- **Framework**: [Next.js 16](https://nextjs.org/) with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: [Shadcn UI](https://ui.shadcn.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **PDF Parsing**: pdf-parse

## Getting Started 🏃‍♂️

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## How It Works 🔍

1. **Upload Your Resume** - Upload your resume in PDF format (max 5MB)
2. **Add Job Description** - Paste the job description you're applying for
3. **Click "Check ATS Score"** - The algorithm analyzes keyword matches and formatting
4. **Review Results** - Get your ATS score, matched/missing keywords, suggestions, and format analysis

## Project Structure 📁

```
ats/
├── app/
│   ├── api/
│   │   └── parse-pdf/      # PDF parsing API endpoint
│   │       └── route.ts
│   ├── layout.tsx          # Root layout with metadata
│   ├── page.tsx            # Home page
│   └── globals.css         # Global styles
├── components/
│   ├── ats-checker.tsx     # Main ATS checker component
│   └── ui/                 # Shadcn UI components
├── lib/
│   └── utils.ts            # Utility functions
└── public/                 # Static assets
```

## Key Features 📚

### ATS Score Calculation
- Compares resume keywords with job description keywords
- Calculates match percentage
- Categorizes score: Excellent (80+), Good (60-79), Needs Work (<60)

### Keyword Analysis
- **Matched Keywords**: Shows keywords from the JD that appear in your resume
- **Missing Keywords**: Highlights important keywords you should consider adding

### Suggestions
- Personalized recommendations based on your resume and the job description
- Tips for improving keyword density
- Formatting and length suggestions

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

---

Made with ❤️ using Next.js, Shadcn UI, and Tailwind CSS
