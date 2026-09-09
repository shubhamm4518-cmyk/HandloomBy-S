import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingBag, Settings, Heart, Sparkles, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';

export const Gateway: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-accent-50/40 flex flex-col items-center justify-center p-4 sm:p-6 md:p-12 font-sans relative overflow-hidden" id="gateway-page">
      {/* Absolute decorative blurred yarn-like ambient backdrops */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-brand-200/30 blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-accent-100/30 blur-3xl pointer-events-none" />

      {/* Main Container */}
      <div className="max-w-4xl w-full bg-white/70 backdrop-blur-md rounded-3xl border border-brand-100/80 shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 relative z-10">
        
        {/* Left Hand: Gorgeous Brand Art Showcase */}
        <div className="md:col-span-5 bg-gradient-to-tr from-brand-900 to-brand-950 p-8 text-white flex flex-col justify-between relative overflow-hidden min-h-[300px] md:min-h-0">
          {/* Subtle background mesh patterns */}
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px]"></div>
          
          <div className="relative z-10 space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-800 text-brand-300 text-xs font-mono uppercase tracking-wider font-semibold">
              <Sparkles className="w-3 h-3 text-yellow-300 animate-spin" /> CraftByLove
            </span>
            <div className="space-y-2 pt-4">
              <h2 className="text-3xl font-serif font-bold text-white tracking-wide">
                Handloom<span className="text-brand-400">ByShravani</span>
              </h2>
              <p className="text-xs text-brand-200/90 font-light leading-relaxed">
                Stitch-by-stitch, we turn soft, premium milk cotton yarns into adorable characters, bespoke keychains, and evergreen bouquets.
              </p>
            </div>
          </div>

          <div className="relative z-10 mt-8 space-y-6">
            {/* Soft highlight indicators */}
            <div className="space-y-3.5">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-brand-400"></div>
                <span className="text-xs text-brand-100 font-light font-mono">100% Skin-Friendly Yarns</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-brand-400"></div>
                <span className="text-xs text-brand-100 font-light font-mono">Custom Character Designs</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-brand-400"></div>
                <span className="text-xs text-brand-100 font-light font-mono">Eco-Friendly Gifting Ready</span>
              </div>
            </div>

            <div className="pt-6 border-t border-brand-800 flex items-center justify-between text-[11px] text-brand-300 font-mono">
              <span>Mumbai, India</span>
              <span className="flex items-center gap-1">
                Handmade with <Heart className="w-3 h-3 fill-red-400 stroke-none" />
              </span>
            </div>
          </div>
        </div>

        {/* Right Hand: Dual Role Gateway Selectors */}
        <div className="md:col-span-7 p-8 sm:p-10 flex flex-col justify-center space-y-8 bg-white/40">
          <div className="space-y-2">
            <h1 className="text-3xl font-serif font-bold text-brand-950 tracking-tight">
              Welcome to the Handloom-Craft
            </h1>
            <p className="text-sm text-gray-500 font-light">
              Please choose your destination below to proceed.
            </p>
          </div>

          {/* Action Cards */}
          <div className="space-y-4">
            
            {/* Customer Pathway */}
            <motion.div
              whileHover={{ scale: 1.02, translateY: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('/store')}
              className="p-5 rounded-2xl border border-brand-100 bg-white hover:border-brand-300 hover:shadow-lg transition-all cursor-pointer flex gap-4 group relative overflow-hidden"
              id="customer-gate"
            >
              {/* Highlight ribbon */}
              <div className="absolute top-0 right-0 bg-brand-600 text-white text-[9px] font-mono uppercase px-3 py-1 rounded-bl-xl font-bold tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                Enter Shop
              </div>

              <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0 group-hover:bg-brand-600 group-hover:text-white transition-colors shadow-sm">
                <ShoppingBag className="w-5.5 h-5.5" />
              </div>
              
              <div className="space-y-1 pr-6">
                <h3 className="text-base font-serif font-bold text-gray-900 group-hover:text-brand-700 transition-colors flex items-center gap-1.5">
                  Explore as Customer
                  <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 translate-x-[-4px] group-hover:translate-x-0 transition-all text-brand-600" />
                </h3>
              </div>
            </motion.div>

            {/* Dealer/Merchant Pathway */}
            <motion.div
              whileHover={{ scale: 1.02, translateY: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('/login')}
              className="p-5 rounded-2xl border border-gray-150 bg-white hover:border-brand-200 hover:shadow-lg transition-all cursor-pointer flex gap-4 group relative overflow-hidden"
              id="dealer-gate"
            >
              <div className="w-12 h-12 rounded-xl bg-gray-50 text-gray-600 flex items-center justify-center shrink-0 group-hover:bg-brand-900 group-hover:text-white transition-colors shadow-sm">
                <Settings className="w-5.5 h-5.5" />
              </div>

              <div className="space-y-1 pr-6">
                <h3 className="text-base font-serif font-bold text-gray-900 group-hover:text-brand-950 transition-colors flex items-center gap-1.5">
                  Dealer / Merchant Login
                  <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 translate-x-[-4px] group-hover:translate-x-0 transition-all text-brand-900" />
                </h3>
              </div>
            </motion.div>

          </div>

          {/* Sincere footnote */}
          <p className="text-[11px] text-gray-400 font-light text-center leading-relaxed">
            Every stitch tells a story. Thank you for supporting independent local craftswomen & designers.
          </p>
        </div>

      </div>
    </div>
  );
};
