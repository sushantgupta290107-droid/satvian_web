import Link from "next/link";

export const metadata = {
  title: "Gehun Peela Rattua (Yellow Rust) Treatment | Satvian AI",
  description: "Detect Yellow Rust (Peela Rattua) in Wheat early with Satvian's AI and satellite imaging. Get instant treatment recommendations, spray timings, and weather alerts.",
  keywords: [
    // Core Brand
    "Satvian", "Satvian Solutions", "Satvian Tech", "Satvian In", "Satvian AI", "Satvian IT Solutions",
    // Disease Specific
    "Gehun Peela Rattua", "Yellow Rust Treatment", "Wheat Disease Punjab", "Peela Ratuwa", 
    "Wheat Yellow Rust Control", "Propiconazole for Wheat", "Tebuconazole Spray Timing",
    // Agritech / Solutions
    "Agriculture AI", "Crop Disease Detection", "NDVI Crop Stress", "Farm AI Solutions",
    "Smart Farming Punjab", "Satellite Crop Monitoring", "Agritech Solutions Punjab"
  ],
};

export default function YellowRustPage() {
  return (
    <main className="min-h-screen bg-black text-white selection:bg-yellow-500/30">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 lg:px-12 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-yellow-900/20 via-black to-black -z-10"></div>
        
        <div className="max-w-5xl mx-auto text-center space-y-8 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-yellow-500/10 text-yellow-400 text-sm font-medium border border-yellow-500/20">
            <span className="text-lg">🛡️</span> AI Disease Detection
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
            Stop Gehun Peela Rattua <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-600">
              Before It Spreads
            </span>
          </h1>
          <p className="text-xl text-neutral-400 max-w-2xl mx-auto leading-relaxed">
            Yellow Rust (Peela Rattua) can destroy your wheat yield in days. Satvian uses advanced satellite imaging to detect crop stress early and recommends the exact treatment you need.
          </p>
          
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link 
              href="https://play.google.com/store/apps/details?id=com.satvian.app"
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-4 bg-yellow-500 text-black rounded-full font-bold text-lg hover:bg-yellow-400 transition-colors shadow-[0_0_40px_rgba(234,179,8,0.3)] flex items-center gap-2"
            >
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                <path d="M5.523 19.387c-.201-.157-.31-.41-.282-.676l1.248-11.905c.045-.432.414-.761.85-.761h2.529v-1.745c0-1.52 1.233-2.753 2.753-2.753h.758c1.52 0 2.753 1.233 2.753 2.753v1.745h2.529c.436 0 .805.329.85.761l1.248 11.905c.028.266-.081.519-.282.676-.201.157-.472.213-.717.15l-7.76-2.028-7.76 2.028c-.245.063-.516.007-.717-.15zm10.584-13.342v-1.745c0-.416-.338-.753-.753-.753h-.758c-.415 0-.753.337-.753.753v1.745h2.264zm-5.187 8.046c-.552 0-1 .448-1 1s.448 1 1 1 1-.448 1-1-.448-1-1-1zm3.841 0c-.552 0-1 .448-1 1s.448 1 1 1 1-.448 1-1-.448-1-1-1z"/>
              </svg>
              Scan Your Field Now
            </Link>
          </div>
        </div>
      </section>

      {/* Solution Section */}
      <section className="py-20 px-6 lg:px-12 bg-neutral-950">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center gap-16">
          <div className="flex-1 space-y-8">
            <h2 className="text-3xl md:text-4xl font-bold">The Satvian Solution for Yellow Rust</h2>
            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="w-12 h-12 shrink-0 bg-yellow-500/10 rounded-full flex items-center justify-center text-yellow-400 font-bold border border-yellow-500/20">1</div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">Early Detection (NDVI)</h3>
                  <p className="text-neutral-400">Our satellites scan your farm and identify areas losing chlorophyll before human eyes can see the yellowing.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="w-12 h-12 shrink-0 bg-yellow-500/10 rounded-full flex items-center justify-center text-yellow-400 font-bold border border-yellow-500/20">2</div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">Smart Spray Timing</h3>
                  <p className="text-neutral-400">We analyze hyper-local weather to tell you the exact hour to spray Propiconazole or Tebuconazole so it doesn't wash away.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="w-12 h-12 shrink-0 bg-yellow-500/10 rounded-full flex items-center justify-center text-yellow-400 font-bold border border-yellow-500/20">3</div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">Expert Consultation</h3>
                  <p className="text-neutral-400">Connect with local agronomists directly through the app to verify the disease and get the right dosage for your field size.</p>
                </div>
              </div>
            </div>
          </div>
          <div className="flex-1 w-full relative">
            <div className="aspect-[4/5] rounded-3xl overflow-hidden bg-neutral-900 border border-neutral-800 relative">
              <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1599863489862-23bf1d48c82b?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center opacity-40"></div>
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent"></div>
              <div className="absolute bottom-0 left-0 right-0 p-8">
                <div className="bg-black/80 backdrop-blur-md p-6 rounded-2xl border border-neutral-700">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-red-400 font-semibold">High Risk Detected</span>
                    <span className="text-xs px-2 py-1 bg-red-500/20 text-red-400 rounded-full border border-red-500/30">Action Required</span>
                  </div>
                  <p className="text-sm text-neutral-300 mb-4">Conditions are favorable for Yellow Rust in your area (High Humidity & Low Temp). Protect your wheat today.</p>
                  <button className="w-full py-3 bg-white text-black font-semibold rounded-xl text-sm">View Treatment Plan</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
