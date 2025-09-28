import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Star, MessageSquare, ThumbsUp, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { useLanguage } from '@/contexts/LanguageContext';

type Language = 'ru' | 'en' | 'uz';
type ReviewStatus = 'published' | 'hidden' | 'pending';

interface Review {
  id: string;
  userId: string;
  productId?: string;
  title: string;
  content: string;
  rating: number;
  status: 'pending' | 'approved' | 'rejected' | 'hidden';
  createdAt: string;
  updatedAt: string;
}

// Review form validation schema
const reviewSchema = z.object({
  rating: z.number().min(1, 'Please select a rating').max(5, 'Rating must be 5 or less'),
  title: z.string().min(5, 'Title must be at least 5 characters').max(100, 'Title must be less than 100 characters'),
  content: z.string().min(10, 'Review must be at least 10 characters').max(1000, 'Review must be less than 1000 characters'),
});

type ReviewFormData = z.infer<typeof reviewSchema>;

interface ReviewsSectionProps {
  language?: Language;
  isAuthenticated?: boolean;
  onSubmitReview?: (review: { rating: number; text: string }) => void;
}

export default function ReviewsSection({ 
  language = 'ru', 
  isAuthenticated = false,
  onSubmitReview 
}: ReviewsSectionProps) {
  const [hoveredStar, setHoveredStar] = useState(0);
  const [showOwnReviews, setShowOwnReviews] = useState(false);
  const { t } = useLanguage();
  const { toast } = useToast();

  // Form setup
  const form = useForm<ReviewFormData>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: 0,
      title: '',
      content: '',
    },
  });

  // API Queries
  const { data: publicReviewsData, isLoading: publicLoading, error: publicError } = useQuery({
    queryKey: ['/api/reviews/approved'],
    enabled: !showOwnReviews,
  });

  const { data: userReviewsData, isLoading: userLoading, error: userError } = useQuery({
    queryKey: ['/api/reviews/user'],
    enabled: showOwnReviews && isAuthenticated,
  });

  // Create review mutation
  const createReviewMutation = useMutation({
    mutationFn: async (reviewData: { title: string; content: string; rating: number; productId?: string }) => {
      const response = await apiRequest('POST', '/api/reviews', reviewData);
      return await response.json();
    },
    onSuccess: (data) => {
      // Invalidate queries to refetch data
      queryClient.invalidateQueries({ queryKey: ['/api/reviews/user'] });
      queryClient.invalidateQueries({ queryKey: ['/api/reviews/approved'] });
      
      // Reset form
      form.reset();
      
      toast({
        title: t.success,
        description: 'Review submitted successfully! It will be moderated and published if approved.',
      });
    },
    onError: (error: any) => {
      toast({
        title: t.error,
        description: error.message || 'Failed to submit review',
        variant: 'destructive',
      });
    },
  });

  const currentReviews = showOwnReviews 
    ? (userReviewsData as any)?.reviews || []
    : (publicReviewsData as any)?.reviews || [];

  const isLoading = showOwnReviews ? userLoading : publicLoading;
  const currentError = showOwnReviews ? userError : publicError;

  const handleSubmit = (data: ReviewFormData) => {
    createReviewMutation.mutate({
      title: data.title,
      content: data.content,
      rating: data.rating,
      productId: undefined, // General review, not product-specific
    });
  };

  const renderStars = (currentRating: number, interactive = false, onRatingChange?: (rating: number) => void) => {
    return Array.from({ length: 5 }, (_, i) => {
      const starValue = i + 1;
      const isActive = starValue <= (interactive ? (hoveredStar || currentRating) : currentRating);
      
      return (
        <Star
          key={i}
          className={`w-5 h-5 transition-colors ${
            interactive ? 'cursor-pointer' : ''
          } ${
            isActive ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground'
          }`}
          onClick={interactive && onRatingChange ? () => onRatingChange(starValue) : undefined}
          onMouseEnter={interactive ? () => setHoveredStar(starValue) : undefined}
          onMouseLeave={interactive ? () => setHoveredStar(0) : undefined}
          data-testid={interactive ? `star-${starValue}` : undefined}
        />
      );
    });
  };

  const getStatusBadge = (status: string) => {
    const config = {
      approved: { variant: 'default' as const, icon: <ThumbsUp className="w-3 h-3" />, text: t.published },
      hidden: { variant: 'secondary' as const, icon: <EyeOff className="w-3 h-3" />, text: t.hidden },
      pending: { variant: 'secondary' as const, icon: <Eye className="w-3 h-3" />, text: t.pending },
      rejected: { variant: 'destructive' as const, icon: <EyeOff className="w-3 h-3" />, text: 'Rejected' }
    };
    
    const { variant, icon, text } = config[status as keyof typeof config] || config.pending;
    
    return (
      <Badge variant={variant} className="gap-1">
        {icon}
        {text}
      </Badge>
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Review Form */}
      {isAuthenticated ? (
        <Card className="border-border/50 bg-card/95 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="font-space flex items-center space-x-2">
              <MessageSquare className="w-5 h-5" />
              <span>{t.writeReview}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="rating"
                  render={({ field, fieldState }) => (
                    <FormItem>
                      <FormLabel>{t.rating}</FormLabel>
                      <FormControl>
                        <div className="flex space-x-1" data-testid="rating-input">
                          {renderStars(field.value, true, field.onChange)}
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field, fieldState }) => (
                    <FormItem>
                      <FormLabel>{t.title}</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="Enter a title for your review"
                          className="border-border/50 hover-elevate"
                          data-testid="input-review-title"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="content"
                  render={({ field, fieldState }) => (
                    <FormItem>
                      <FormLabel>{t.content}</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          placeholder="Share your detailed experience..."
                          className="border-border/50 hover-elevate min-h-[100px]"
                          data-testid="textarea-review-content"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <Button 
                  type="submit" 
                  disabled={createReviewMutation.isPending || !form.formState.isValid}
                  data-testid="button-submit-review"
                >
                  {createReviewMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {t.loading || 'Loading...'}
                    </>
                  ) : (
                    t.submit
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-border/50 bg-card/95 backdrop-blur-sm">
          <CardContent className="flex items-center justify-center py-8">
            <div className="text-center space-y-4">
              <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto" />
              <p className="text-muted-foreground">{t.loginRequired}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Reviews List */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-space font-bold">{t.title}</h2>
          
          {isAuthenticated && (
            <div className="flex space-x-2">
              <Button 
                variant={!showOwnReviews ? 'default' : 'outline'} 
                size="sm" 
                onClick={() => setShowOwnReviews(false)}
                data-testid="button-all-reviews"
              >
                {t.allReviews}
              </Button>
              <Button 
                variant={showOwnReviews ? 'default' : 'outline'} 
                size="sm" 
                onClick={() => setShowOwnReviews(true)}
                data-testid="button-my-reviews"
              >
                {t.myReviews}
              </Button>
            </div>
          )}
        </div>

        {currentError ? (
          <Card className="border-border/50 bg-card/95 backdrop-blur-sm">
            <CardContent className="flex items-center justify-center py-12">
              <div className="text-center space-y-4">
                <MessageSquare className="w-12 h-12 text-red-500 mx-auto" />
                <div>
                  <p className="text-red-600 font-medium">{t.error}</p>
                  <p className="text-sm text-muted-foreground mt-2">
                    Failed to load reviews. Please try again later.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <Card key={i} className="animate-pulse border-border/50 bg-card/95 backdrop-blur-sm">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-muted rounded-full"></div>
                      <div>
                        <div className="h-4 bg-muted rounded w-24 mb-2"></div>
                        <div className="h-3 bg-muted rounded w-16"></div>
                      </div>
                    </div>
                    <div className="h-4 bg-muted rounded w-16"></div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-3 bg-muted rounded"></div>
                    <div className="h-3 bg-muted rounded w-5/6"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : currentReviews.length === 0 ? (
          <Card className="border-border/50 bg-card/95 backdrop-blur-sm">
            <CardContent className="flex items-center justify-center py-12">
              <div className="text-center space-y-2">
                <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto" />
                <p className="text-muted-foreground">{t.noReviews}</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {currentReviews.map((review: Review) => (
              <Card key={review.id} className="border-border/50 bg-card/95 backdrop-blur-sm hover-elevate">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <Avatar className="w-10 h-10">
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {review.userId.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">{review.title}</div>
                        <div className="text-sm text-muted-foreground">
                          {new Date(review.createdAt).toLocaleDateString(language === 'ru' ? 'ru-RU' : language === 'uz' ? 'uz-UZ' : 'en-US')}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {showOwnReviews && getStatusBadge(review.status)}
                      <div className="flex space-x-1">
                        {renderStars(review.rating)}
                      </div>
                    </div>
                  </div>
                  
                  <p className="text-foreground leading-relaxed">{review.content}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}