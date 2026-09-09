import React from 'react';
import { MessageSquare } from 'lucide-react';
import { motion } from 'motion/react';

export const WhatsAppFloatingButton: React.FC = () => {
  const whatsappNumber = '919326580155';
  const message = encodeURIComponent("Hi! I am browsing your HandloomByShravani website and would like to inquire about your handcrafted collections.");
  const url = `https://wa.me/${whatsappNumber}?text=${message}`;

  return (
    <motion.a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-50 bg-[#25D366] text-white p-4 rounded-full shadow-2xl flex items-center justify-center cursor-pointer hover:bg-[#20ba5a] transition-colors focus:outline-none focus:ring-4 focus:ring-green-300"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      id="whatsapp-float"
      title="Chat with us on WhatsApp"
    >
      <MessageSquare className="w-6 h-6 fill-white stroke-none" />
      <span className="absolute -top-1 -right-1 flex h-3 w-3">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
        <span className="relative inline-flex rounded-full h-3 w-3 bg-brand-500"></span>
      </span>
    </motion.a>
  );
};
