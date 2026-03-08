
import React from 'react';

interface TabButtonProps {
  isActive: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

const TabButton = ({ isActive, onClick, children }: TabButtonProps) => {
  return (
    <button
      className={`px-4 py-2 text-sm font-medium w-1/2 text-center ${
        isActive ? 'text-crimson-600 border-b-2 border-crimson-600' : 'text-gray-500'
      }`}
      onClick={onClick}
    >
      {children}
    </button>
  );
};

export default TabButton;
