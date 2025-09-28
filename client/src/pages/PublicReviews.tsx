import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Star } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Link } from 'wouter';
import Header from '@/components/Header';

interface Review {
  id: string;
  title: string;
  content: string;
  rating: number;
  createdAt: string;
  userId: string;
}

export default function PublicReviews() {
  const { user, isAuthenticated, logout } = useAuth();
  const { t } = useLanguage();

  const { data: reviewsData, isLoading } = useQuery({
    queryKey: ['/api/reviews/approved'],
  });

  const handleLogout = async () => {
    await logout();
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center space-x-1">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`w-4 h-4 ${i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <Header 
        isAuthenticated={isAuthenticated} 
        user={user} 
        onLogout={handleLogout}
      />
      
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-4">{t.publicReviews}</h1>
          <p className="text-muted-foreground mb-6">
            Read what our customers say about our satellite internet service
          </p>
          
          {isAuthenticated && (
            <Link href="/dashboard">
              <Button data-testid="button-write-review">
                {t.writeReview}
              </Button>
            </Link>
          )}
        </div>

        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-muted rounded w-1/2"></div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="h-3 bg-muted rounded"></div>
                    <div className="h-3 bg-muted rounded w-5/6"></div>
                    <div className="h-3 bg-muted rounded w-4/6"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (reviewsData as any)?.reviews?.length ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {(reviewsData as any).reviews.map((review: Review) => (
              <Card key={review.id} className="h-full flex flex-col">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg line-clamp-2">{review.title}</CardTitle>
                    <Badge variant="secondary" className="ml-2">
                      Verified
                    </Badge>
                  </div>
                  {renderStars(review.rating)}
                </CardHeader>
                <CardContent className="flex-1">
                  <p className="text-muted-foreground text-sm line-clamp-4 mb-4">
                    {review.content}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(review.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="text-center py-12">
            <CardContent>
              <p className="text-muted-foreground mb-4">No reviews available yet</p>
              {isAuthenticated ? (
                <Link href="/dashboard">
                  <Button>Be the first to write a review</Button>
                </Link>
              ) : (
                <p className="text-sm text-muted-foreground">Sign in to write a review</p>
              )}
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}