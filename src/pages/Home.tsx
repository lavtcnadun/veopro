import { Link } from 'react-router-dom';
import { CheckCircle2, Zap, Shield, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 overflow-hidden bg-zinc-900 text-white">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 -left-4 w-72 h-72 bg-emerald-500 rounded-full mix-blend-multiply filter blur-3xl animate-blob"></div>
          <div className="absolute top-0 -right-4 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000"></div>
          <div className="absolute -bottom-8 left-20 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-4000"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6"
            >
              Google Veo 3 + <span className="text-emerald-400">Nano Banana Pro</span> 500/= only for month
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-xl text-zinc-400 mb-10"
            >
              No VPN Needed. Just Need Email. Unlock the power of Google's latest AI video generation models (Veo 3 & Nano Banana Pro) in Sri Lanka.
            </motion.p>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link
                to="/register"
                className="w-full sm:w-auto bg-emerald-500 text-zinc-900 px-8 py-4 rounded-full font-bold text-lg hover:bg-emerald-400 transition-all flex items-center justify-center group"
              >
                Register Now
                <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/login"
                className="w-full sm:w-auto bg-zinc-800 text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-zinc-700 transition-all"
              >
                Sign In
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">Why Choose Us?</h2>
            <p className="mt-4 text-lg text-zinc-600">The most reliable and affordable way to access premium AI tools.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              {
                title: "Instant Activation",
                desc: "Get access within minutes after your payment is verified by our team.",
                icon: <Zap className="text-emerald-500" size={32} />
              },
              {
                title: "Secure Payments",
                desc: "Direct bank transfers with manual slip verification for maximum safety.",
                icon: <Shield className="text-emerald-500" size={32} />
              },
              {
                title: "24/7 Support",
                desc: "Our local team is here to help you with any issues or questions.",
                icon: <CheckCircle2 className="text-emerald-500" size={32} />
              }
            ].map((feature, i) => (
              <div key={i} className="p-8 rounded-3xl bg-zinc-50 border border-zinc-100 hover:shadow-lg transition-shadow">
                <div className="mb-6">{feature.icon}</div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-zinc-600 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-24 bg-zinc-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">Pro Version at Affordable Price</h2>
            <p className="mt-4 text-lg text-zinc-600">Simple, transparent pricing for everyone.</p>
          </div>

          <div className="max-w-md mx-auto">
            <div className="bg-white rounded-3xl border-2 border-emerald-500 shadow-xl overflow-hidden relative">
              <div className="bg-emerald-500 text-white text-center py-2 text-sm font-bold uppercase tracking-widest">
                Limited Time Offer
              </div>
              <div className="p-10">
                <h3 className="text-2xl font-bold text-zinc-900 mb-4">Monthly Pro</h3>
                <div className="flex items-baseline mb-8">
                  <span className="text-5xl font-extrabold tracking-tight">Rs. 500</span>
                  <span className="text-zinc-500 ml-2">/month</span>
                </div>
                <ul className="space-y-4 mb-10">
                  {[
                    "Google Veo 3 Access",
                    "Nano Banana Pro Access",
                    "High Resolution Video Export",
                    "Priority Generation Speed",
                    "No Watermarks",
                    "Commercial Usage Rights"
                  ].map((item, i) => (
                    <li key={i} className="flex items-center text-zinc-600">
                      <CheckCircle2 className="text-emerald-500 mr-3" size={20} />
                      {item}
                    </li>
                  ))}
                </ul>
                <Link
                  to="/register"
                  className="block w-full bg-emerald-600 text-white text-center py-4 rounded-2xl font-bold hover:bg-emerald-700 transition-all shadow-md"
                >
                  Get Started Now
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-zinc-900 text-zinc-400 py-12 border-t border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="mb-4">© 2024 VeoPro Lanka. All rights reserved.</p>
          <div className="flex justify-center space-x-6">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-white transition-colors">Contact Us</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
