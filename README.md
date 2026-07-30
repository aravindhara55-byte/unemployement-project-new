# 🌐 SkillBridge Local - Hyperlocal Skill Matching & Job Discovery Platform

A modern, easy-to-use web application built for **unemployed people** to register their skills, location, phone/email, and job resume so local employers and clients nearby can discover, view resumes, and hire them directly.

---

## 🌟 Key Highlights

- **Zero Example/Fake Profiles**: The platform starts clean with no dummy profiles. Only real job seekers who register on the website are published and displayed live.
- **Custom Background Image**: Includes a stunning background image (`images/background.png`) with an elegant dark overlay. Easily customizable by replacing the image in `images/background.png`.
- **Beginner-Friendly & Easy to Navigate**:
  - **Find Nearby Workers**: Search skilled individuals by location radius (1-25 km), hourly rate, ratings, and skill tags.
  - **Register Profile (4-Step Onboarding)**: Step-by-step wizard for job seekers to input contact info, skills, hourly rate, bio, and resume details.
  - **Help Request Board**: Clients can post instant micro-job requests for nearby workers.
  - **Interactive Map & Grid Views**: Visualize candidate locations on a map using Leaflet.js or browse interactive profile cards.
  - **Job Resume Drawer**: Click any candidate to view their complete work experience, summary, education, and contact details.

---

## 📁 Project Directory Structure

```
proj for unemployme/
├── index.html            # Main web page structure
├── images/
│   └── background.png    # High-quality background image
├── css/
│   ├── variables.css     # CSS variables & Light/Dark design tokens
│   ├── main.css          # Global resets, background image styling & empty states
│   ├── components.css     # Buttons, filter toolbar, cards, modals & step wizard
│   └── map.css           # Leaflet map container & pin pulse animations
├── js/
│   ├── data.js           # Categories & clean dataset configuration
│   ├── state.js          # App state engine & LocalStorage persistence
│   ├── map.js            # Leaflet map marker rendering module
│   ├── components.js     # Component generator functions (Cards, Resume, Wizard)
│   └── app.js            # Main application event controller
└── README.md             # Project overview & GitHub deployment guide
```

---

## 🚀 How to Deploy to GitHub Pages (Step-by-Step)

Follow these simple steps to deploy your project live on GitHub for free:

### Step 1: Create a GitHub Repository
1. Log in to your account at [github.com](https://github.com/).
2. Click the **"+"** icon in the top-right corner and select **New repository**.
3. Name your repository (e.g., `skillbridge-local`).
4. Keep it **Public** and leave "Add a README file" unchecked (since we already have one).
5. Click **Create repository**.

### Step 2: Push Your Project Files to GitHub
Open your terminal (PowerShell or Git Bash) inside this project folder (`proj for unemployme`) and run:

```bash
# 1. Initialize Git in the project directory
git init

# 2. Add all project files
git add .

# 3. Commit the files
git commit -m "SkillBridge Local platform release"

# 4. Set the main branch
git branch -M main

# 5. Link your GitHub repository (replace YOUR_USERNAME and YOUR_REPO)
git remote add origin https://github.com/YOUR_USERNAME/skillbridge-local.git

# 6. Push code to GitHub
git push -u origin main
```

### Step 3: Enable GitHub Pages
1. Go to your repository page on GitHub.
2. Click on **Settings** (gear icon in the top menu bar).
3. On the left sidebar, click on **Pages** (under Code and automation).
4. Under **Build and deployment -> Source**, select **"Deploy from a branch"**.
5. Under **Branch**, select **`main`** and folder **`/ (root)`**.
6. Click **Save**.

### Step 4: Access Your Live Website!
After 1-2 minutes, GitHub Pages will deploy your site and provide a live URL, usually:
👉 `https://YOUR_USERNAME.github.io/skillbridge-local/`

---

## 💡 How to Customize the Background Image

To change the background image to your own custom image:
1. Name your custom picture file `background.png` (or `.jpg`).
2. Replace the existing file inside the `images/` directory.
3. Refresh your website!

---

## 🛠️ Built With

- **HTML5 & CSS3** (Vanilla CSS with design tokens, glassmorphism, and responsive layout)
- **JavaScript (ES Modules & LocalStorage)**
- **Leaflet.js** (Interactive open-source mapping engine)
- **Google Fonts** (Inter & Outfit typography)
