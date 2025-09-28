import { useState } from 'react';
import { Button } from '@/components/ui/button';
import AuthModal from '../AuthModal';

export default function AuthModalExample() {
  const [isOpen, setIsOpen] = useState(true);
  const [language, setLanguage] = useState<'ru' | 'en' | 'uz'>('ru');

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-md mx-auto space-y-4">
        <div className="flex space-x-2">
          <Button 
            variant={language === 'ru' ? 'default' : 'outline'} 
            size="sm" 
            onClick={() => setLanguage('ru')}
          >
            РУ
          </Button>
          <Button 
            variant={language === 'en' ? 'default' : 'outline'} 
            size="sm" 
            onClick={() => setLanguage('en')}
          >
            EN
          </Button>
          <Button 
            variant={language === 'uz' ? 'default' : 'outline'} 
            size="sm" 
            onClick={() => setLanguage('uz')}
          >
            УЗ
          </Button>
        </div>
        
        <Button onClick={() => setIsOpen(true)}>
          Open Auth Modal
        </Button>
      </div>
      
      <AuthModal 
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        language={language}
        defaultTab="login"
      />
    </div>
  );
}