# ☕ Cozy Coffee

> **⚠️ NOTE: This project is currently ongoing and under active development. Features and APIs may change.**

A modern, full-stack web application designed to foster a global community for coffee enthusiasts. Share your favorite brews, review local cafes, participate in vibrant forum discussions, and connect with other coffee lovers worldwide!

## 🌟 Features (Planned & In-Progress)

- **Interactive Global Map**: Discover and review coffee shops around the world using `leaflet` and `react-leaflet`.
- **Rich Text Forums**: Engage in deep conversations with a rich text editor powered by `Tiptap`.
- **Smooth Animations**: A premium, buttery-smooth user experience utilizing `framer-motion` and `GSAP`.
- **Real-time Interactions**: Built on `Supabase` for robust database management, real-time subscriptions, and secure authentication.
- **Modern UI Components**: Utilizing `Radix UI` primitives and beautifully styled with `Tailwind CSS`.
- **Fully Type-Safe**: Developed entirely in `TypeScript` with `Zod` for strict runtime schema validation.

## 🛠️ Tech Stack

This project is built using modern, bleeding-edge web technologies:

- **Framework**: [Next.js 15 (App Router)](https://nextjs.org/)
- **Database & Auth**: [Supabase](https://supabase.com/) (PostgreSQL)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [Radix UI](https://www.radix-ui.com/), `lucide-react`
- **Animations**: [Framer Motion](https://www.framer.com/motion/), [GSAP](https://gsap.com/)
- **Mapping**: [Leaflet](https://leafletjs.com/)
- **Testing**: [Vitest](https://vitest.dev/) (Unit), [Playwright](https://playwright.dev/) (E2E)

## 🚀 Getting Started

### Prerequisites

Ensure you have the following installed on your machine:
- **Node.js** (v22+ recommended)
- **npm** or **pnpm** or **yarn**
- A [Supabase](https://supabase.com/) account (or local Supabase setup)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/cozy-coffee.git
   cd cozy-coffee
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment Setup:**
   Create a `.env.local` file in the root directory and add your Supabase credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```

5. **Open the app:**
   Navigate to [http://localhost:3000](http://localhost:3000) in your browser to see the result.

## 🧪 Testing

We ensure reliability and stability through comprehensive testing:

- **Unit Testing**: 
  ```bash
  npm run test
  ```
- **End-to-End (E2E) Testing**: 
  ```bash
  npm run test:e2e
  ```

## 📈 Roadmap

- [ ] Complete core authentication flows
- [ ] Finalize Map view for cafe locations
- [ ] Implement rich text forum posts and replies
- [ ] User profiles and coffee preferences
- [ ] Dark mode optimizations

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](#). Since this is an ongoing project, please reach out before starting major architectural changes.

## 📝 License

This project is private and currently unlicensed.
