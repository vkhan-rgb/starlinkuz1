import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Satellite, Users, Globe, Award, Shield, Zap } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Link } from 'wouter';
import Header from '@/components/Header';

export default function AboutPage() {
  const { user, isAuthenticated, logout } = useAuth();
  const { t } = useLanguage();

  const handleLogout = async () => {
    await logout();
  };

  const stats = [
    { number: "1M+", label: "Active Users" },
    { number: "50+", label: "Countries" },
    { number: "99.9%", label: "Uptime" },
    { number: "24/7", label: "Support" }
  ];

  const values = [
    {
      icon: <Globe className="w-8 h-8 text-blue-400" />,
      title: "Global Connectivity",
      description: "Breaking barriers to bring high-speed internet to every corner of the world"
    },
    {
      icon: <Shield className="w-8 h-8 text-green-400" />,
      title: "Reliability",
      description: "Advanced satellite technology ensures consistent, weather-resistant connection"
    },
    {
      icon: <Zap className="w-8 h-8 text-yellow-400" />,
      title: "Innovation",
      description: "Continuously pushing the boundaries of satellite internet technology"
    },
    {
      icon: <Users className="w-8 h-8 text-purple-400" />,
      title: "Customer Focus",
      description: "Dedicated support team committed to your connectivity needs"
    }
  ];

  const team = [
    {
      name: "Engineering Team",
      role: "Satellite Technology",
      description: "World-class engineers developing next-generation satellite internet solutions"
    },
    {
      name: "Operations Team", 
      role: "Global Network",
      description: "Managing our global constellation of satellites and ground stations"
    },
    {
      name: "Support Team",
      role: "Customer Success",
      description: "Providing 24/7 technical support and customer service worldwide"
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
            <div className="mb-8">
              <Satellite className="w-16 h-16 text-primary mx-auto mb-4" />
              <h1 className="text-4xl md:text-6xl font-bold mb-6">
                About Starlink
              </h1>
              <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
                We are pioneering the future of global internet connectivity through our 
                advanced satellite constellation, bringing high-speed internet to everywhere on Earth.
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-2xl mx-auto">
              {stats.map((stat, index) => (
                <div key={index} className="text-center">
                  <div className="text-3xl font-bold text-primary">{stat.number}</div>
                  <div className="text-muted-foreground">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Mission Section */}
        <section className="py-16 px-4 border-t border-border/50">
          <div className="container mx-auto">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-bold mb-6">Our Mission</h2>
                <p className="text-lg text-muted-foreground mb-6">
                  To provide fast, reliable internet access to everyone, everywhere. We believe 
                  that connectivity is a fundamental right, not a privilege limited by geography.
                </p>
                <p className="text-muted-foreground mb-6">
                  Through our constellation of low Earth orbit satellites, we're building a 
                  global network that delivers high-speed broadband internet with low latency 
                  to locations where access has been unreliable, expensive, or completely unavailable.
                </p>
                <Link href="/products">
                  <Button size="lg" data-testid="learn-services">
                    Learn About Our Services
                  </Button>
                </Link>
              </div>
              <div className="relative">
                <Card className="p-8">
                  <div className="text-center">
                    <Award className="w-12 h-12 text-primary mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">Industry Leader</h3>
                    <p className="text-muted-foreground">
                      Recognized globally for innovation in satellite internet technology
                    </p>
                  </div>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* Values Section */}
        <section className="py-16 px-4 border-t border-border/50">
          <div className="container mx-auto">
            <h2 className="text-3xl font-bold text-center mb-12">Our Values</h2>
            <div className="grid md:grid-cols-2 gap-8">
              {values.map((value, index) => (
                <Card key={index}>
                  <CardHeader>
                    <div className="flex items-center space-x-4">
                      {value.icon}
                      <CardTitle>{value.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{value.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Team Section */}
        <section className="py-16 px-4 border-t border-border/50">
          <div className="container mx-auto">
            <h2 className="text-3xl font-bold text-center mb-12">Our Team</h2>
            <div className="grid md:grid-cols-3 gap-8">
              {team.map((member, index) => (
                <Card key={index}>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      {member.name}
                      <Badge variant="secondary">{member.role}</Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{member.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 px-4 border-t border-border/50">
          <div className="container mx-auto text-center">
            <h2 className="text-3xl font-bold mb-6">Ready to Get Connected?</h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Join millions of users worldwide who trust our satellite internet service
              for their connectivity needs.
            </p>
            <div className="space-x-4">
              <Link href="/products">
                <Button size="lg" data-testid="view-plans">
                  View Plans
                </Button>
              </Link>
              <Link href="/reviews">
                <Button variant="outline" size="lg" data-testid="read-reviews">
                  Read Reviews
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}