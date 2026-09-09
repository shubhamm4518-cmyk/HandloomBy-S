import React, { useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';
import { DEFAULT_FAQS } from '../data';

export const FAQPage: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState<number | null>(0);

  const toggleAccordion = (index: number) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10 font-sans" id="faq-page">
      <div className="text-center space-y-2">
        <span className="text-brand-600 font-mono text-xs uppercase tracking-widest font-bold">FAQS</span>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-gray-950">Frequently Asked Questions</h1>
        <p className="text-sm text-gray-500 font-light max-w-lg mx-auto leading-relaxed">
          Find immediate answers regarding artisan authenticity labels, shipping speeds, custom sizes, and secure cash drapes.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-brand-100 shadow-sm overflow-hidden divide-y divide-brand-50">
        {DEFAULT_FAQS.map((faq, index) => {
          const isOpen = activeIndex === index;

          return (
            <div key={index} className="transition-all">
              <button
                onClick={() => toggleAccordion(index)}
                className="w-full text-left p-6 flex justify-between items-center gap-4 hover:bg-brand-50/30 cursor-pointer"
                title="Toggle Answer"
              >
                <div className="flex items-center gap-3">
                  <HelpCircle className="w-5 h-5 text-brand-600 shrink-0" />
                  <span className="font-serif font-bold text-gray-900 text-base sm:text-lg">
                    {faq.question}
                  </span>
                </div>
                {isOpen ? (
                  <ChevronUp className="w-5 h-5 text-brand-500 shrink-0" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-brand-500 shrink-0" />
                )}
              </button>

              {isOpen && (
                <div className="px-6 pb-6 pt-1 text-sm text-gray-600 font-light leading-relaxed animate-in fade-in slide-in-from-top-2">
                  <div className="pl-8 border-l-2 border-brand-200">
                    {faq.answer}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="bg-brand-50 p-6 rounded-2xl border border-brand-100 text-center space-y-3 max-w-md mx-auto">
        <h3 className="font-serif font-bold text-gray-900 text-base">Still have questions?</h3>
        <p className="text-xs text-gray-500 font-light leading-relaxed">
          Get in touch with our HandloomByShravani team directly on WhatsApp for custom crochet accessory details!
        </p>
        <a
          href="https://wa.me/919326580155"
          target="_blank"
          rel="noopener noreferrer"
          className="bg-[#25D366] hover:bg-[#20ba5a] text-white font-bold text-xs py-2 px-5 rounded-full inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
        >
          Message +91 93265 80155
        </a>
      </div>
    </div>
  );
};
