import React from 'react';
import { Phone, Mail, MapPin, Instagram, ShieldCheck, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-brand-950 text-brand-100 border-t-2 border-brand-800 font-sans" id="app-footer">
      {/* Top Banner Accent */}
      <div className="h-1.5 bg-gradient-to-r from-brand-400 via-brand-600 to-accent-500"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {/* Brand Col */}
          <div className="space-y-6">
            <Link to="/store" className="flex items-center gap-3">
              <span className="text-3xl font-serif font-bold text-brand-200 tracking-wide">
                Handloom<span className="text-brand-400 font-sans font-light">ByShravani</span>
              </span>
            </Link>
            <p className="text-sm text-brand-300 leading-relaxed font-light">
              Crafting timeless beauty, stitch-by-stitch. Every piece represents hours of dedicated hand-knitting love, premium non-allergenic yarns, and delightful craftsmanship.
            </p>
            <div className="flex gap-4">
              <a
                href="https://wa.me/919326580155"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-brand-900 border border-brand-800 flex items-center justify-center hover:bg-brand-800 transition-colors"
                title="WhatsApp Direct Support"
              >
                <Phone className="w-5 h-5 text-brand-300" />
              </a>
              <a
                href="https://instagram.com/handloombyshravani"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-brand-900 border border-brand-800 flex items-center justify-center hover:bg-brand-800 transition-colors"
                title="Follow our Instagram"
              >
                <Instagram className="w-5 h-5 text-brand-300" />
              </a>
              <a
                href="mailto:handloombyshravani@gmail.com"
                className="w-10 h-10 rounded-full bg-brand-900 border border-brand-800 flex items-center justify-center hover:bg-brand-800 transition-colors"
                title="Send us an email"
              >
                <Mail className="w-5 h-5 text-brand-300" />
              </a>
            </div>
          </div>

          {/* Catalog / Categories Col */}
          <div className="space-y-6">
            <h3 className="text-lg font-serif font-bold text-white border-b border-brand-800 pb-2">
              Our Collections
            </h3>
            <ul className="space-y-3 text-sm font-light text-brand-300">
              <li>
                <Link to="/products?category=keychains" className="hover:text-brand-300 hover:underline">
                  Bespoke Keychains & Charms
                </Link>
              </li>
              <li>
                <Link to="/products?category=hair-accessories" className="hover:text-brand-300 hover:underline">
                  Artisanal Hair Accessories
                </Link>
              </li>
              <li>
                <Link to="/products?category=bouquets-decor" className="hover:text-brand-300 hover:underline">
                  Evergreen Bouquets & Decor
                </Link>
              </li>
              <li>
                <Link to="/products?category=wearables" className="hover:text-brand-300 hover:underline">
                  Crochet Wearables
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick Links Col */}
          <div className="space-y-6">
            <h3 className="text-lg font-serif font-bold text-white border-b border-brand-800 pb-2">
              Support & Info
            </h3>
            <ul className="space-y-3 text-sm font-light text-brand-300">
              <li>
                <Link to="/faq" className="hover:text-brand-300 hover:underline">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-brand-300 hover:underline">
                  Contact Support details
                </Link>
              </li>
              <li>
                <Link to="/products" className="hover:text-brand-300 hover:underline">
                  Browse All Products
                </Link>
              </li>
              <li>
                <div className="flex items-center gap-2 text-accent-400 mt-4 text-xs font-mono">
                  <ShieldCheck className="w-4 h-4" /> SECURE CHECKOUT ENABLED
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Contact Strip */}
        <div className="mt-16 pt-8 border-t border-brand-900 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-brand-300 font-mono">
          <div className="flex items-center gap-3">
            <MapPin className="w-4 h-4 text-brand-400 shrink-0" />
            <span>Mumbai, Kandivali (W), Charkop</span>
          </div>
          <div className="flex items-center gap-3">
            <Phone className="w-4 h-4 text-brand-400 shrink-0" />
            <a href="tel:9326580155" className="hover:underline">+91 93265 80155 (Call & WhatsApp)</a>
          </div>
          <div className="flex items-center gap-3">
            <Mail className="w-4 h-4 text-brand-400 shrink-0" />
            <a href="mailto:handloombyshravani@gmail.com" className="hover:underline">handloombyshravani@gmail.com</a>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="mt-12 pt-8 border-t border-brand-900 flex flex-col sm:flex-row justify-between items-center text-xs text-brand-400">
          <p>© 2026 HandloomByShravani. Handcrafted with precision. All rights reserved.</p>
          <p className="flex items-center gap-1.5 mt-4 sm:mt-0">
            Supporting independent local craftswomen with <Heart className="w-3.5 h-3.5 fill-red-500 stroke-none" />
          </p>
        </div>
      </div>
    </footer>
  );
};
