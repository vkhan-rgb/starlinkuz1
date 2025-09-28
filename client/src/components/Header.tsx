import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Globe, User, Menu, LogOut, Shield } from 'lucide-react';
import { Link } from 'wouter';
import { useLanguage, type Language } from '@/contexts/LanguageContext';
import { User as UserType } from '@/contexts/AuthContext';

interface HeaderProps {
  isAuthenticated?: boolean;
  user?: UserType | null;
  onLogin?: () => void;
  onRegister?: () => void;
  onLogout?: () => void;
}

export default function Header({
  isAuthenticated = false,
  user = null,
  onLogin = () => {},
  onRegister = () => {},
  onLogout = () => {}
}: HeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { language, setLanguage, t } = useLanguage();

  const languages = {
    ru: 'РУ',
    en: 'EN',
    uz: 'УЗ'
  };

  return (
    <header className="relative border-b border-border/50 backdrop-blur-lg bg-background/95 sticky top-0 z-50">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center space-x-4">
            <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center">
              <div className="w-4 h-4 bg-primary-foreground rounded-sm" />
            </div>
            <h1 className="font-space text-xl font-bold text-foreground hidden sm:block">
              STARLINK
            </h1>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <a href="/products" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-products">
              {t.products}
            </a>
            <a href="/reviews" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-reviews">
              {t.reviews}
            </a>
            <a href="/about" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-about">
              {t.about}
            </a>
          </nav>

          {/* Right side */}
          <div className="flex items-center space-x-4">
            {/* Language Selector */}
            <Select value={language} onValueChange={(value: Language) => setLanguage(value)}>
              <SelectTrigger className="w-20 h-9 border-border/50 hover-elevate" data-testid="select-language">
                <div className="flex items-center space-x-1">
                  <Globe className="w-4 h-4" />
                  <SelectValue />
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ru" data-testid="option-ru">РУ</SelectItem>
                <SelectItem value="en" data-testid="option-en">EN</SelectItem>
                <SelectItem value="uz" data-testid="option-uz">УЗ</SelectItem>
              </SelectContent>
            </Select>

            {/* Auth Buttons */}
            {isAuthenticated && user ? (
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2 px-3 py-1 rounded-md starlink-border bg-card/30">
                  <User className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium">{user.fullName}</span>
                  <span className="text-xs text-muted-foreground">
                    {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(parseFloat(user.balance))}
                  </span>
                </div>
                {(user.role === 'admin' || user.role === 'moderator') && (
                  <Link href="/admin">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="starlink-border bg-blue-600/20 hover:bg-blue-600/30 border-blue-500/50"
                      data-testid="button-admin-panel"
                    >
                      <Shield className="w-4 h-4 mr-1 text-blue-400" />
                      Admin
                    </Button>
                  </Link>
                )}
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={onLogout}
                  className="starlink-border starlink-glow-strong"
                  data-testid="button-logout"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center space-x-2">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={onLogin} 
                  className="starlink-border"
                  data-testid="button-login"
                >
                  {t.login}
                </Button>
                <Button 
                  size="sm" 
                  onClick={onRegister}
                  className="starlink-glow"
                  data-testid="button-register"
                >
                  {t.register}
                </Button>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              data-testid="button-mobile-menu"
            >
              <Menu className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-border/50 py-4 space-y-4">
            <nav className="flex flex-col space-y-2">
              <a href="/products" className="text-muted-foreground hover:text-foreground transition-colors py-2">
                {t.products}
              </a>
              <a href="/reviews" className="text-muted-foreground hover:text-foreground transition-colors py-2">
                {t.reviews}
              </a>
              <a href="/about" className="text-muted-foreground hover:text-foreground transition-colors py-2">
                {t.about}
              </a>
            </nav>
            
            {isAuthenticated ? (
              <Button variant="outline" size="sm" className="w-full">
                <User className="w-4 h-4 mr-2" />
                {t.dashboard}
              </Button>
            ) : (
              <div className="flex flex-col space-y-2">
                <Button variant="ghost" size="sm" onClick={onLogin} className="w-full">
                  {t.login}
                </Button>
                <Button size="sm" onClick={onRegister} className="w-full">
                  {t.register}
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}