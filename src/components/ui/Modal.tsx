'use client';

import React, { useState } from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
}

export default function Modal({ isOpen, onClose, children, className = '' }: ModalProps) {
  if (!isOpen) return null;

  const [showHelper, setShowHelper] = useState(false);

  const showPoliteMessage = () => {
    if (showHelper) return; // Don't reset timeout if already showing
    setShowHelper(true);
    setTimeout(() => setShowHelper(false), 3000); // Hide after 3 seconds
  };

  const handleContentClick = (e: React.MouseEvent) => {
    // Check if the clicked element is interactive
    const target = e.target as HTMLElement;
    const isInteractive = target.closest('button, input, a, select, textarea');

    if (!isInteractive) {
      showPoliteMessage();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={showPoliteMessage}
      />

      {/* Modal Content */}
      <div
        className={`relative bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 ${className}`}
        onClick={handleContentClick}
      >
        {children}

        {/* Polite helper message */}
        {showHelper && (
          <div className="absolute bottom-4 right-4 bg-gray-800 text-white text-sm px-4 py-2 rounded-lg shadow-lg animate-pulse">
            Please use the buttons to navigate.
          </div>
        )}
      </div>
    </div>
  );
}
