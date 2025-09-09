import React from 'react';
import { Plus } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

interface CreateRoomButtonProps {
  onClick: () => void;
  variant?: 'default' | 'compact';
}

const CreateRoomButton: React.FC<CreateRoomButtonProps> = ({ 
  onClick, 
  variant = 'default' 
}) => {
  const { t } = useLanguage();

  if (variant === 'compact') {
    return (
      <button
        onClick={onClick}
        className="w-12 h-12 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-full hover:from-purple-700 hover:to-indigo-700 transition-all duration-200 flex items-center justify-center shadow-lg hover:shadow-xl transform hover:scale-105"
        title={t('dashboard.createRoom')}
      >
        <Plus className="w-6 h-6" />
      </button>
    );
  }

  return (
    <button
      onClick={onClick}
      className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-6 py-3 rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-all duration-200 flex items-center space-x-2 whitespace-nowrap"
    >
      <Plus className="w-5 h-5" />
      <span>{t('dashboard.createRoom')}</span>
    </button>
  );
};

export default CreateRoomButton;