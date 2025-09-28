import { useState } from 'react';
import { Button } from '@/components/ui/button';
import ReviewsSection from '../ReviewsSection';

export default function ReviewsSectionExample() {
  const [language, setLanguage] = useState<'ru' | 'en' | 'uz'>('ru');
  const [isAuthenticated, setIsAuthenticated] = useState(true);

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex justify-center space-x-2 mb-4">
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
          <Button 
            variant={isAuthenticated ? 'default' : 'outline'} 
            size="sm" 
            onClick={() => setIsAuthenticated(!isAuthenticated)}
          >
            {isAuthenticated ? 'Logged In' : 'Logged Out'}
          </Button>
        </div>
        
        <ReviewsSection 
          language={language}
          isAuthenticated={isAuthenticated}
          onSubmitReview={(review) => console.log('Review submitted:', review)}
        />
      </div>
    </div>
  );
}