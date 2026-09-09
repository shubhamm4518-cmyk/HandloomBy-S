import React, { useState } from 'react';
import { Phone, MessageSquare, Instagram, Mail, MapPin, Send, CheckCircle } from 'lucide-react';

export const Contact: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
      setName('');
      setEmail('');
      setMessage('');
      setTimeout(() => setSubmitted(false), 5000);
    }, 1500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12 font-sans" id="contact-page">
      <div className="text-center space-y-2 max-w-xl mx-auto">
        <span className="text-brand-600 font-mono text-xs uppercase tracking-widest font-bold">Get In Touch</span>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-gray-950">Contact HandloomByShravani</h1>
        <p className="text-sm text-gray-500 font-light leading-relaxed">
          Have an inquiry about weavings, custom crochet accessories, or custom bouquets? Reach out via our direct lines or drop a message!
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Left Col: Contact Channels & Cards */}
        <div className="space-y-6">
          <h2 className="text-xl font-serif font-bold text-gray-950 border-b border-brand-50 pb-2">
            Direct Support Channels
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* WhatsApp */}
            <a
              href="https://wa.me/919326580155"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-emerald-50 border border-emerald-150 p-5 rounded-2xl flex flex-col justify-between hover:shadow-md transition-shadow h-40"
              title="Message on WhatsApp"
            >
              <MessageSquare className="w-8 h-8 text-[#25D366] fill-[#25D366] stroke-none" />
              <div>
                <span className="font-bold text-emerald-950 block text-sm">WhatsApp Chat</span>
                <span className="text-xs text-emerald-700 font-mono font-bold block mt-1">+91 93265 80155</span>
              </div>
            </a>

            {/* Click-to-call */}
            <a
              href="tel:9326580155"
              className="bg-brand-50 border border-brand-150 p-5 rounded-2xl flex flex-col justify-between hover:shadow-md transition-shadow h-40"
              title="Call us directly"
            >
              <Phone className="w-8 h-8 text-brand-600" />
              <div>
                <span className="font-bold text-brand-950 block text-sm">Click to Call</span>
                <span className="text-xs text-brand-700 font-mono font-bold block mt-1">+91 93265 80155</span>
              </div>
            </a>

            {/* Instagram */}
            <a
              href="https://instagram.com/handloombyshravani"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-purple-50 border border-purple-150 p-5 rounded-2xl flex flex-col justify-between hover:shadow-md transition-shadow h-40"
              title="Visit Instagram"
            >
              <Instagram className="w-8 h-8 text-pink-600" />
              <div>
                <span className="font-bold text-purple-950 block text-sm">Instagram ID</span>
                <span className="text-xs text-pink-700 font-mono font-bold block mt-1">handloombyshravani</span>
              </div>
            </a>

            {/* Email */}
            <a
              href="mailto:handloombyshravani@gmail.com"
              className="bg-blue-50 border border-blue-150 p-5 rounded-2xl flex flex-col justify-between hover:shadow-md transition-shadow h-40"
              title="Email support"
            >
              <Mail className="w-8 h-8 text-blue-600" />
              <div>
                <span className="font-bold text-blue-950 block text-sm">Email Address</span>
                <span className="text-xs text-blue-700 font-mono font-bold block mt-1">handloombyshravani@gmail.com</span>
              </div>
            </a>
          </div>

          {/* Physical Address card */}
          <div className="bg-white p-6 rounded-2xl border border-brand-100 shadow-sm flex gap-4 items-start">
            <div className="bg-brand-50 p-3 rounded-xl text-brand-600 shrink-0">
              <MapPin className="w-6 h-6" />
            </div>
            <div className="space-y-1 text-sm">
              <h3 className="font-serif font-bold text-gray-950 text-base">HandloomByShravani Studio</h3>
              <p className="text-gray-500 font-light leading-relaxed">
                Mumbai, Kandivali (W), Charkop
              </p>
            </div>
          </div>
        </div>

        {/* Right Col: Contact Message form */}
        <div className="bg-white p-8 rounded-2xl border border-brand-100 shadow-sm space-y-6">
          <h2 className="text-xl font-serif font-bold text-gray-950 border-b border-brand-50 pb-2">
            Leave a Message
          </h2>

          <form onSubmit={handleContactSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-mono font-bold text-gray-400 uppercase">Your Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="E.g. Aanya Sharma"
                className="w-full bg-brand-50/50 border border-brand-100 rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white text-gray-800"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono font-bold text-gray-400 uppercase">Email address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="handloombyshravani@gmail.com"
                className="w-full bg-brand-50/50 border border-brand-100 rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white text-gray-800"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono font-bold text-gray-400 uppercase">Message</label>
              <textarea
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your custom weaving requests or inquiry here..."
                className="w-full bg-brand-50/50 border border-brand-100 rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white text-gray-800"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold py-3 px-4 rounded-xl shadow transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              {submitting ? 'Sending Message...' : 'Send Message'}
            </button>

            {submitted && (
              <div className="bg-emerald-50 border border-emerald-150 p-4 rounded-xl flex items-center gap-2.5 text-emerald-800 text-xs font-mono animate-pulse mt-2">
                <CheckCircle className="w-5 h-5 shrink-0" />
                Thank you! We received your message and will email/call you within 12 hours.
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};
