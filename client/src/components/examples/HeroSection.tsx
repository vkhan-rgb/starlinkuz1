import { useState } from 'react';
import { Button } from '@/components/ui/button';
import HeroSection from '../HeroSection';

export default function HeroSectionExample() {
  const [language, setLanguage] = useState<'ru' | 'en' | 'uz'>('ru');

  return (
    <div className="min-h-screen bg-background">
      <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50">
        <div className="flex space-x-2 bg-card/95 backdrop-blur-sm p-2 rounded-lg border border-border/50">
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
      </div>
      
      <HeroSection 
        language={language}
        onGetStarted={() => console.log('Get started clicked')}
        onLearnMore={() => console.log('Learn more clicked')}
      />
    </div>
  );
}