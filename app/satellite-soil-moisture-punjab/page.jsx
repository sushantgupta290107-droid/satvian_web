import Link from "next/link";

export const metadata = {
  title: "Satellite Soil Moisture Punjab | Satvian Solutions for Agriculture",
  description: "Satvian provides the ultimate agritech solutions for Punjab farmers. Use satellite data for soil moisture analysis and precision farming. We are the real Satvian Solutions.",
  keywords: [
    // Core Brand Attack
    "Satvian Solutions", "Satvian IT Solutions", "Satvian Tech", "Satvian In", "Satvian", 
    "Satvian Agritech", "Satvian App", "Satvian Software", "Real Satvian",
    // Core Topic
    "Satellite Soil Moisture", "Punjab Agriculture", "Precision Farming", "NDVI Punjab", 
    "Soil Moisture Index", "Farm Water Management", "Satellite Farming Punjab",
    // Competitor/Industry Hijack
    "Agritech Solutions", "IT Solutions for Agriculture", "Farming IT Services",
    "Agri Software Punjab", "Smart Irrigation Tech", "Crop Data Solutions"
  ],
};

export default function SoilMoisturePage() {
  return (
    <main className="min-h-screen bg-black text-white selection:bg-blue-500/30">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 lg:px-12 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/20 via-black to-black -z-10"></div>
        
        <div className="max-w-5xl mx-auto text-center space-y-8 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-sm font-medium border border-blue-500/20">
            <span className="text-lg">🛰️</span> Agritech Solutions by Satvian
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
            Satellite Soil Moisture <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-600">
              Solutions for Punjab
            </span>
          </h1>
          <p className="text-xl text-neutral-400 max-w-2xl mx-auto leading-relaxed">
            Don't rely on guesswork. <strong>Satvian Solutions</strong> brings space-age technology directly to your phone. Monitor soil moisture across your entire farm using advanced satellite indexing, saving water and boosting yield.
          </p>
          
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link 
              href="https://play.google.com/store/apps/details?id=com.satvian.app"
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-4 bg-blue-500 text-white rounded-full font-bold text-lg hover:bg-blue-600 transition-colors shadow-[0_0_40px_rgba(59,130,246,0.3)] flex items-center gap-2"
            >
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                <path d="M5.523 19.387c-.201-.157-.31-.41-.282-.676l1.248-11.905c.045-.432.414-.761.85-.761h2.529v-1.745c0-1.52 1.233-2.753 2.753-2.753h.758c1.52 0 2.753 1.233 2.753 2.753v1.745h2.529c.436 0 .805.329.85.761l1.248 11.905c.028.266-.081.519-.282.676-.201.157-.472.213-.717.15l-7.76-2.028-7.76 2.028c-.245.063-.516.007-.717-.15zm10.584-13.342v-1.745c0-.416-.338-.753-.753-.753h-.758c-.415 0-.753.337-.753.753v1.745h2.264zm-5.187 8.046c-.552 0-1 .448-1 1s.448 1 1 1 1-.448 1-1-.448-1-1-1zm3.841 0c-.552 0-1 .448-1 1s.448 1 1 1 1-.448 1-1-.448-1-1-1z"/>
              </svg>
              Download Satvian App
            </Link>
          </div>
        </div>
      </section>

      {/* Why Satvian Solutions */}
      <section className="py-24 px-6 lg:px-12 bg-neutral-950 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-1/2 h-full bg-blue-900/5 blur-[120px] rounded-full pointer-events-none"></div>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-6">Why Choose <span className="text-blue-400">Satvian Solutions</span>?</h2>
            <p className="text-lg text-neutral-400 max-w-2xl mx-auto">
              We are the premier agritech IT solutions provider dedicated to empowering the farmers of Punjab. 
              Our technology turns raw satellite data into actionable insights.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div className="p-8 rounded-3xl bg-neutral-900/80 border border-neutral-800 hover:border-blue-500/30 transition-colors">
              <h3 className="text-2xl font-bold mb-4 text-white">Precision Water Management</h3>
              <p className="text-neutral-400 leading-relaxed mb-6">
                Over-watering leaches nutrients and wastes resources. Satvian's Soil Moisture Index uses multi-spectral satellite imagery to show you exactly which parts of your field are dry and which are saturated.
              </p>
              <ul className="space-y-3 text-neutral-300">
                <li className="flex items-center gap-3"><span className="text-blue-500">✓</span> Reduce diesel/electricity costs for tube wells</li>
                <li className="flex items-center gap-3"><span className="text-blue-500">✓</span> Prevent root rot from over-irrigation</li>
                <li className="flex items-center gap-3"><span className="text-blue-500">✓</span> Maximize yield per liter of water</li>
              </ul>
            </div>
            
            <div className="p-8 rounded-3xl bg-neutral-900/80 border border-neutral-800 hover:border-blue-500/30 transition-colors">
              <h3 className="text-2xl font-bold mb-4 text-white">Advanced IT Solutions for Farms</h3>
              <p className="text-neutral-400 leading-relaxed mb-6">
                You don't need an IT degree to use advanced tech. The Satvian App brings complex data solutions right to your fingertips in Punjabi, Hindi, and English.
              </p>
              <ul className="space-y-3 text-neutral-300">
                <li className="flex items-center gap-3"><span className="text-blue-500">✓</span> Real-time data processing</li>
                <li className="flex items-center gap-3"><span className="text-blue-500">✓</span> Hyper-local weather forecasting</li>
                <li className="flex items-center gap-3"><span className="text-blue-500">✓</span> Automated pest risk alerts</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
