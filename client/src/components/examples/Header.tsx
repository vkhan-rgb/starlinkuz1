import Header from '../Header';

export default function HeaderExample() {
  return (
    <div className="min-h-screen bg-background">
      <Header 
        currentLanguage="ru"
        onLanguageChange={(lang) => console.log('Language changed to:', lang)}
        isAuthenticated={false}
        onLogin={() => console.log('Login clicked')}
        onRegister={() => console.log('Register clicked')}
      />
      
      {/* Demo content to show header behavior */}
      <div className="container mx-auto px-4 py-8">
        <div className="h-96 flex items-center justify-center text-muted-foreground">
          Demo content area - header is sticky
        </div>
      </div>
    </div>
  );
}