import Link from "next/link";

export const metadata = {
  title: "Punjab Mandi Bhav Today — Live Prices | Satvian",
  description: "Get accurate, real-time Mandi Bhav for all crops across Punjab. Download Satvian to check daily prices for Wheat, Paddy, Cotton, and more directly on your phone.",
  keywords: [
    // Core Brand
    "Satvian", "Satvian Solutions", "Satvian App", "Satvian Tech", "Satvian In", "Satvian IT Solutions",
    // Core Topic
    "Punjab Mandi Bhav", "Mandi Prices Today", "Agriculture Punjab", "Crop Prices", 
    "Wheat Price", "Paddy Price", "Cotton Price", "Basmati Price Punjab", "Kanak Rate", "Jiri Rate",
    // Long-tail & Regional
    "live mandi rates punjab", "today mandi bhav", "apni mandi punjab", "punjab mandi board",
    "khanna mandi bhav", "rajpura mandi bhav", "moga mandi bhav", "sirhind mandi",
    // Agritech
    "agritech solutions", "agricultural commodity prices", "farm market data", "kisan app punjab"
  ],
};

export default function MandiBhavPage() {
  return (
    <main className="min-h-screen bg-black text-white selection:bg-emerald-500/30">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 lg:px-12 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-900/20 via-black to-black -z-10"></div>
        <div className="max-w-5xl mx-auto text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-sm font-medium border border-emerald-500/20">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            Live Updates for Punjab
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
            Punjab Mandi Bhav <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-600">
              Updated Today
            </span>
          </h1>
          <p className="text-xl text-neutral-400 max-w-2xl mx-auto leading-relaxed">
            Stop guessing the right price. Get accurate, real-time rates for Wheat, Paddy, Cotton, and every major crop across all Punjab mandis directly on your phone.
          </p>
          
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link 
              href="https://play.google.com/store/apps/details?id=com.satvian.app"
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-4 bg-white text-black rounded-full font-semibold text-lg hover:bg-neutral-200 transition-colors flex items-center gap-2"
            >
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                <path d="M5.523 19.387c-.201-.157-.31-.41-.282-.676l1.248-11.905c.045-.432.414-.761.85-.761h2.529v-1.745c0-1.52 1.233-2.753 2.753-2.753h.758c1.52 0 2.753 1.233 2.753 2.753v1.745h2.529c.436 0 .805.329.85.761l1.248 11.905c.028.266-.081.519-.282.676-.201.157-.472.213-.717.15l-7.76-2.028-7.76 2.028c-.245.063-.516.007-.717-.15zm10.584-13.342v-1.745c0-.416-.338-.753-.753-.753h-.758c-.415 0-.753.337-.753.753v1.745h2.264zm-5.187 8.046c-.552 0-1 .448-1 1s.448 1 1 1 1-.448 1-1-.448-1-1-1zm3.841 0c-.552 0-1 .448-1 1s.448 1 1 1 1-.448 1-1-.448-1-1-1z"/>
              </svg>
              Install App for Live Rates
            </Link>
            <Link 
              href="/"
              className="px-8 py-4 bg-neutral-900 text-white border border-neutral-800 rounded-full font-semibold text-lg hover:bg-neutral-800 transition-colors"
            >
              Learn about Satvian
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 px-6 lg:px-12 bg-neutral-950">
        <div className="max-w-5xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-8 rounded-3xl bg-neutral-900/50 border border-neutral-800 backdrop-blur-sm">
              <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center mb-6">
                <span className="text-emerald-400 text-2xl">⚡</span>
              </div>
              <h3 className="text-xl font-semibold mb-3">Real-time Updates</h3>
              <p className="text-neutral-400 leading-relaxed">
                As soon as the mandi opens, get the first quotes instantly. Never sell your crop for less than it's worth.
              </p>
            </div>
            <div className="p-8 rounded-3xl bg-neutral-900/50 border border-neutral-800 backdrop-blur-sm">
              <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center mb-6">
                <span className="text-blue-400 text-2xl">📍</span>
              </div>
              <h3 className="text-xl font-semibold mb-3">Local to Punjab</h3>
              <p className="text-neutral-400 leading-relaxed">
                Track Khanna, Rajpura, Moga, and all local mandis. Pin your favorite locations for instant access.
              </p>
            </div>
            <div className="p-8 rounded-3xl bg-neutral-900/50 border border-neutral-800 backdrop-blur-sm">
              <div className="w-12 h-12 bg-amber-500/10 rounded-2xl flex items-center justify-center mb-6">
                <span className="text-amber-400 text-2xl">📈</span>
              </div>
              <h3 className="text-xl font-semibold mb-3">Price Trends</h3>
              <p className="text-neutral-400 leading-relaxed">
                Analyze past data to predict the best time to sell. Make data-driven decisions with Satvian.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
