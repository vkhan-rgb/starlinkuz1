import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Globe, Satellite, Zap, Shield, ArrowRight } from 'lucide-react';

type Language = 'ru' | 'en' | 'uz';

interface HeroSectionProps {
  language?: Language;
  onGetStarted?: () => void;
  onLearnMore?: () => void;
}

export default function HeroSection({ 
  language = 'ru', 
  onGetStarted = () => {},
  onLearnMore = () => {} 
}: HeroSectionProps) {
  const translations = {
    ru: {
      badge: 'Новейшая технология',
      title: 'Глобальная спутниковая связь',
      subtitle: 'Скоростной интернет в любой точке мира',
      description: 'Получите надежное интернет-соединение через нашу передовую спутниковую сеть. Доступно в самых отдаленных уголках планеты.',
      getStarted: 'Начать',
      learnMore: 'Узнать больше',
      globalCoverage: 'Глобальное покрытие',
      highSpeed: 'Высокая скорость',
      lowLatency: 'Низкая задержка',
      reliable: 'Надежность'
    },
    en: {
      badge: 'Latest Technology',
      title: 'Global Satellite Connectivity',
      subtitle: 'High-speed internet anywhere in the world',
      description: 'Get reliable internet connection through our advanced satellite network. Available in the most remote corners of the planet.',
      getStarted: 'Get Started',
      learnMore: 'Learn More',
      globalCoverage: 'Global Coverage',
      highSpeed: 'High Speed',
      lowLatency: 'Low Latency', 
      reliable: 'Reliable'
    },
    uz: {
      badge: 'Eng yangi texnologiya',
      title: 'Global sunʼiy yoʻldosh aloqasi',
      subtitle: 'Dunyoning istalgan nuqtasida yuqori tezlikdagi internet',
      description: 'Ilgʻor sunʼiy yoʻldosh tarmoqimiz orqali ishonchli internet ulanishiga ega boʻling. Sayyoraning eng chekka burchaklarida mavjud.',
      getStarted: 'Boshlash',
      learnMore: 'Batafsil',
      globalCoverage: 'Global qamrov',
      highSpeed: 'Yuqori tezlik',
      lowLatency: 'Past kechikish',
      reliable: 'Ishonchli'
    }
  };

  const t = translations[language];

  const features = [
    { icon: Globe, title: t.globalCoverage },
    { icon: Zap, title: t.highSpeed },
    { icon: Satellite, title: t.lowLatency },
    { icon: Shield, title: t.reliable }
  ];

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background with gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background/95 to-background/90" />
      
      {/* Animated background elements */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-20 w-64 h-64 bg-primary/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-accent/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/3 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '4s' }} />
      </div>

      <div className="container mx-auto px-4 sm:px-6 relative z-10">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          {/* Badge */}
          <div className="flex justify-center">
            <Badge variant="secondary" className="px-4 py-2 text-sm font-medium border border-border/50 bg-background/50 backdrop-blur-sm">
              <Satellite className="w-4 h-4 mr-2" />
              {t.badge}
            </Badge>
          </div>

          {/* Main heading */}
          <div className="space-y-4">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-space font-bold tracking-tight">
              <span className="bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
                {t.title}
              </span>
            </h1>
            <p className="text-xl sm:text-2xl text-muted-foreground font-medium">
              {t.subtitle}
            </p>
          </div>

          {/* Description */}
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            {t.description}
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Button 
              size="lg" 
              className="px-8 py-6 text-lg font-medium min-w-[160px]" 
              onClick={onGetStarted}
              data-testid="button-get-started"
            >
              {t.getStarted}
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
            <Button 
              variant="outline" 
              size="lg" 
              className="px-8 py-6 text-lg font-medium min-w-[160px] border-border/50 bg-background/50 backdrop-blur-sm hover-elevate" 
              onClick={onLearnMore}
              data-testid="button-learn-more"
            >
              {t.learnMore}
            </Button>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-12">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card key={index} className="border-border/50 bg-card/50 backdrop-blur-sm hover-elevate transition-all duration-300">
                  <CardContent className="p-6 text-center space-y-3">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto">
                      <Icon className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="font-medium text-sm">{feature.title}</h3>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}