import { useState } from 'react';
import { Button } from '@/components/ui/button';
import PaymentForm from '../PaymentForm';

export default function PaymentFormExample() {
  const [language, setLanguage] = useState<'ru' | 'en' | 'uz'>('ru');

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex justify-center space-x-2">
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
        
        <PaymentForm 
          language={language}
          onSubmit={(data) => console.log('Payment submitted:', data)}
        />
      </div>
    </div>
  );
}