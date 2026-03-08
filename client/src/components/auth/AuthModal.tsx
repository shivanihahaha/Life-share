
import React, { useState } from 'react';
import { X } from 'lucide-react';
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';
import TabButton from './TabButton';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AuthModal = ({ isOpen, onClose }: AuthModalProps) => {
  const [isLogin, setIsLogin] = useState(true);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md relative">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-500 hover:text-gray-700"
        >
          <X size={20} />
        </button>
        
        <div className="p-6">
          <div className="flex justify-center mb-4">
            <div className="w-full border-b flex">
              <TabButton 
                isActive={isLogin} 
                onClick={() => setIsLogin(true)}
              >
                Login
              </TabButton>
              <TabButton 
                isActive={!isLogin} 
                onClick={() => setIsLogin(false)}
              >
                Register
              </TabButton>
            </div>
          </div>

          {isLogin ? (
            <LoginForm onSuccess={onClose} />
          ) : (
            <RegisterForm onSuccess={onClose} />
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
