import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Satellite, Zap, Globe, CheckCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Link } from 'wouter';
import Header from '@/components/Header';

interface Product {
  id: string;
  name: string;
  description: string;
  price: string;
  isActive: boolean;
  createdAt: string;
}

export default function ProductsPage() {
  const { user, isAuthenticated, logout } = useAuth();
  const { t } = useLanguage();

  const { data: productsData, isLoading } = useQuery({
    queryKey: ['/api/products'],
  });

  const handleLogout = async () => {
    await logout();
  };

  const features = [
    {
      icon: <Satellite className="w-6 h-6 text-blue-400" />,
      title: "Global Coverage",
      description: "Access high-speed internet anywhere in the world"
    },
    {
      icon: <Zap className="w-6 h-6 text-yellow-400" />,
      title: "Low Latency",
      description: "Ultra-low latency for gaming and video calls"
    },
    {
      icon: <Globe className="w-6 h-6 text-green-400" />,
      title: "Easy Setup",
      description: "Quick installation and self-configuring equipment"
    }
  ];

  const plans = [
    {
      name: "Residential",
      speed: "Up to 100 Mbps",
      price: "99",
      features: ["Unlimited data", "Easy setup", "24/7 support", "Weather resistant"]
    },
    {
      name: "Business",
      speed: "Up to 220 Mbps", 
      price: "199",
      features: ["Priority support", "Static IP", "Service level agreement", "Advanced networking"]
    },
    {
      name: "Premium",
      speed: "Up to 500 Mbps",
      price: "299", 
      features: ["Maximum performance", "Dedicated support", "Custom solutions", "Enterprise grade"]
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header 
        isAuthenticated={isAuthenticated} 
        user={user} 
        onLogout={handleLogout}
      />
      
      <main>
        {/* Hero Section */}
        <section className="py-20 px-4">
          <div className="container mx-auto text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Товары Starlink
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
              Высокотехнологичное оборудование для спутникового интернета. 
              Подключайтесь к глобальной сети в любой точке мира.
            </p>
            <Link href="/payment">
              <Button size="lg" className="mr-4" data-testid="order-now">
                Заказать сейчас
              </Button>
            </Link>
            <Link href="/reviews">
              <Button variant="outline" size="lg" data-testid="view-reviews">
                Посмотреть отзывы
              </Button>
            </Link>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-16 px-4 border-t border-border/50">
          <div className="container mx-auto">
            <h2 className="text-3xl font-bold text-center mb-12">Why Choose Our Service?</h2>
            <div className="grid md:grid-cols-3 gap-8">
              {features.map((feature, index) => (
                <Card key={index} className="text-center">
                  <CardHeader>
                    <div className="mx-auto mb-4 p-3 w-fit rounded-full bg-muted">
                      {feature.icon}
                    </div>
                    <CardTitle>{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Plans Section */}
        <section className="py-16 px-4 border-t border-border/50">
          <div className="container mx-auto">
            <h2 className="text-3xl font-bold text-center mb-12">Service Plans</h2>
            <div className="grid md:grid-cols-3 gap-8">
              {plans.map((plan, index) => (
                <Card key={index} className={`relative ${index === 1 ? 'border-primary scale-105' : ''}`}>
                  {index === 1 && (
                    <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-primary">
                      Most Popular
                    </Badge>
                  )}
                  <CardHeader className="text-center">
                    <CardTitle className="text-2xl">{plan.name}</CardTitle>
                    <p className="text-muted-foreground">{plan.speed}</p>
                    <div className="text-3xl font-bold">
                      ${plan.price}<span className="text-lg font-normal">/month</span>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      {plan.features.map((feature, featureIndex) => (
                        <div key={featureIndex} className="flex items-center space-x-2">
                          <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                          <span className="text-sm">{feature}</span>
                        </div>
                      ))}
                    </div>
                    <Link href="/payment">
                      <Button className="w-full" variant={index === 1 ? 'default' : 'outline'}>
                        Get Started
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Starlink Products */}
        <section className="py-16 px-4 border-t border-border/50">
          <div className="container mx-auto">
            <h2 className="text-3xl font-bold text-center mb-12">Оборудование Starlink</h2>
            {isLoading ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardHeader>
                      <div className="h-6 bg-muted rounded w-3/4 mb-2"></div>
                      <div className="h-4 bg-muted rounded w-1/2"></div>
                    </CardHeader>
                    <CardContent>
                      <div className="h-20 bg-muted rounded mb-4"></div>
                      <div className="h-10 bg-muted rounded"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (productsData as any)?.products?.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {(productsData as any).products.map((product: Product) => (
                  <Card key={product.id} className="group hover:shadow-lg transition-all duration-300 border-border/50">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <CardTitle className="text-lg group-hover:text-primary transition-colors">
                          {product.name}
                        </CardTitle>
                        <Badge variant="secondary" className="text-lg px-3 py-1">
                          ${product.price}
                        </Badge>
                      </div>
                      <div className="w-full h-24 bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-lg flex items-center justify-center">
                        <Satellite className="w-8 h-8 text-blue-500" />
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-muted-foreground text-sm leading-relaxed">{product.description}</p>
                      <div className="flex space-x-2">
                        <Link href="/payment" className="flex-1">
                          <Button className="w-full" data-testid={`order-${product.id}`}>
                            Заказать
                          </Button>
                        </Link>
                        <Link href="/reviews">
                          <Button variant="outline" size="icon" data-testid={`review-${product.id}`}>
                            <CheckCircle className="w-4 h-4" />
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Satellite className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">Товары загружаются...</h3>
                <p className="text-muted-foreground">Подождите, мы получаем список доступного оборудования</p>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}