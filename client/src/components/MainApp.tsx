import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Header from './Header';
import HeroSection from './HeroSection';
import PaymentForm from './PaymentForm';
import ReviewsSection from './ReviewsSection';
import AuthModal from './AuthModal';
import TransactionHistory from './TransactionHistory';
import EditProfile from './EditProfile';
import UserReviews from './UserReviews';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/hooks/use-toast';

type ActiveSection = 'hero' | 'payment' | 'reviews' | 'dashboard';

export default function MainApp() {
  const { user, isAuthenticated, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const { toast } = useToast();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'login' | 'register'>('login');
  const [activeSection, setActiveSection] = useState<ActiveSection>('hero');

  const handleLogin = () => {
    setAuthModalTab('login');
    setIsAuthModalOpen(true);
  };

  const handleRegister = () => {
    setAuthModalTab('register');
    setIsAuthModalOpen(true);
  };

  const handleLogout = async () => {
    try {
      await logout();
      setActiveSection('hero');
      toast({
        title: t.success,
        description: t.loggedOutSuccess,
      });
    } catch (error) {
      toast({
        title: t.error,
        description: t.loggedOutFail,
        variant: "destructive",
      });
    }
  };

  const handleGetStarted = () => {
    if (isAuthenticated) {
      setActiveSection('payment');
    } else {
      setAuthModalTab('register');
      setIsAuthModalOpen(true);
    }
  };

  const handleLearnMore = () => {
    setActiveSection('reviews');
  };

  const handleAuthSuccess = () => {
    setIsAuthModalOpen(false);
    toast({
      title: t.success,
      description: t.authSuccess,
    });
  };

  const handleAuthError = (error: string) => {
    toast({
      title: t.error,
      description: error,
      variant: "destructive",
    });
  };

  const renderContent = () => {
    switch (activeSection) {
      case 'payment':
        return (
          <div className="container mx-auto px-4 py-12">
            <PaymentForm />
          </div>
        );
      case 'reviews':
        return (
          <div className="container mx-auto px-4 py-12">
            <ReviewsSection />
          </div>
        );
      case 'dashboard':
        return (
          <div className="container mx-auto px-4 py-12">
            <div className="starlink-border starlink-glow rounded-lg p-8 bg-card/50 backdrop-blur">
              <h1 className="starlink-holographic text-3xl font-bold mb-6">
                {t.dashboard}
              </h1>
              
              <Tabs defaultValue="overview" className="w-full">
                <TabsList className="grid w-full grid-cols-4 starlink-border bg-card/30">
                  <TabsTrigger value="overview" data-testid="tab-overview">{t.overview}</TabsTrigger>
                  <TabsTrigger value="transactions" data-testid="tab-transactions">{t.transactions}</TabsTrigger>
                  <TabsTrigger value="reviews" data-testid="tab-reviews">{t.myReviews}</TabsTrigger>
                  <TabsTrigger value="profile" data-testid="tab-profile">{t.editProfile}</TabsTrigger>
                </TabsList>
                
                <TabsContent value="overview" className="mt-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div className="starlink-border rounded-lg p-6 bg-card/30 starlink-stream">
                      <h3 className="text-lg font-semibold mb-2">{t.currentBalance}</h3>
                      <p className="text-2xl font-bold text-primary">{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(parseFloat(user?.balance || '0'))}</p>
                    </div>
                    <div className="starlink-border rounded-lg p-6 bg-card/30">
                      <h3 className="text-lg font-semibold mb-2">{t.profile}</h3>
                      <p className="text-sm text-muted-foreground">{user?.fullName}</p>
                      <p className="text-sm text-muted-foreground">{user?.email}</p>
                      <p className="text-sm text-muted-foreground">{user?.phone}</p>
                    </div>
                    <div className="starlink-border rounded-lg p-6 bg-card/30 starlink-pulse">
                      <h3 className="text-lg font-semibold mb-2">{t.paymentStatus}</h3>
                      <p className="text-sm text-muted-foreground">{t.checkTransactions}</p>
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="transactions" className="mt-6">
                  <TransactionHistory />
                </TabsContent>
                
                <TabsContent value="reviews" className="mt-6">
                  <UserReviews />
                </TabsContent>
                
                <TabsContent value="profile" className="mt-6">
                  <EditProfile />
                </TabsContent>
              </Tabs>
            </div>
          </div>
        );
      default:
        return (
          <HeroSection 
            onGetStarted={handleGetStarted}
            onLearnMore={handleLearnMore}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground relative">
      <Header 
        isAuthenticated={isAuthenticated}
        user={user}
        onLogin={handleLogin}
        onRegister={handleRegister}
        onLogout={handleLogout}
      />

      {/* Navigation Tabs - Only show when not on hero */}
      {activeSection !== 'hero' && (
        <div className="border-b border-border/50 bg-background/95 backdrop-blur-lg sticky top-16 z-40 starlink-stream">
          <div className="container mx-auto px-4">
            <div className="flex space-x-6 py-4">
              <Button 
                variant="ghost"
                onClick={() => setActiveSection('hero')}
                className="starlink-border"
                data-testid="nav-hero"
              >
                {t.home}
              </Button>
              {isAuthenticated && (
                <Button 
                  variant={activeSection === 'dashboard' ? 'default' : 'ghost'}
                  onClick={() => setActiveSection('dashboard')}
                  className="starlink-border"
                  data-testid="nav-dashboard"
                >
                  {t.dashboard}
                </Button>
              )}
              <Button 
                variant={activeSection === 'payment' ? 'default' : 'ghost'}
                onClick={() => setActiveSection('payment')}
                className="starlink-border starlink-glow"
                data-testid="nav-payment"
              >
                {t.payment}
              </Button>
              <Button 
                variant={activeSection === 'reviews' ? 'default' : 'ghost'}
                onClick={() => setActiveSection('reviews')}
                className="starlink-border"
                data-testid="nav-reviews"
              >
                {t.reviews}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="relative z-10">
        {renderContent()}
      </main>

      {/* Auth Modal */}
      <AuthModal 
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        defaultTab={authModalTab}
        onSuccess={handleAuthSuccess}
        onError={handleAuthError}
      />

      {/* Footer */}
      <footer className="border-t border-border/50 bg-background/95 backdrop-blur-lg relative z-10 starlink-scan">
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 bg-primary rounded flex items-center justify-center starlink-glow">
                  <div className="w-3 h-3 bg-primary-foreground rounded-sm" />
                </div>
                <span className="font-bold starlink-holographic text-xl">STARLINK</span>
              </div>
              <p className="text-sm text-muted-foreground">
                {t.heroSubtitle}
              </p>
            </div>
            
            <div className="space-y-4">
              <h3 className="font-semibold">{t.documents}</h3>
              <div className="space-y-2 text-sm">
                <a href="#" className="block text-muted-foreground hover:text-foreground transition-colors starlink-border rounded px-2 py-1">
                  {t.licenseAgreementFooter}
                </a>
                <a href="#" className="block text-muted-foreground hover:text-foreground transition-colors starlink-border rounded px-2 py-1">
                  {t.trustDocuments}
                </a>
              </div>
            </div>
            
            <div className="space-y-4">
              <h3 className="font-semibold">{t.contact}</h3>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p className="starlink-border rounded px-2 py-1">support@starlink.com</p>
                <p className="starlink-border rounded px-2 py-1">+1 (555) 123-4567</p>
              </div>
            </div>
          </div>
          
          <div className="border-t border-border/50 mt-8 pt-8 text-center text-sm text-muted-foreground">
            <p>{t.copyright}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}