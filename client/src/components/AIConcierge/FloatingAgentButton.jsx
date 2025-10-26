import { useState } from 'react';
import { MessageCircle, Sparkles } from 'lucide-react';

export default function FloatingAgentButton({ onClick, isOpen }) {
  // Hide the floating button when drawer is open to avoid overlap
  if (isOpen) {
    return null;
  }
  
  return (
    <button
      onClick={onClick}
      className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full shadow-lg transition-all duration-300 transform hover:scale-110 bg-red-500 hover:bg-red-600"
      aria-label="Open AI Concierge"
    >
      <div className="flex items-center justify-center">
        <div className="relative">
          <MessageCircle className="w-6 h-6 text-white" />
          <Sparkles className="w-3 h-3 text-yellow-300 absolute -top-1 -right-1" />
        </div>
      </div>
      
      {/* Pulse animation when closed */}
      {!isOpen && (
        <div className="absolute inset-0 rounded-full bg-red-400 animate-ping opacity-75"></div>
      )}
      
      {/* Tooltip */}
      <div className="absolute bottom-full right-0 mb-2 px-3 py-1 bg-gray-900 text-white text-sm rounded-lg opacity-0 hover:opacity-100 transition-opacity duration-200 whitespace-nowrap">
        AI Concierge
      </div>
    </button>
  );
}