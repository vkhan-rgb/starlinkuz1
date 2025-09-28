import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Star, MessageSquare, Plus, Calendar, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { apiRequest } from '@/lib/queryClient';
import { type Review, insertReviewSchema } from '@shared/schema';

type ReviewForm = z.infer<typeof insertReviewSchema>;

export default function UserReviews() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { data, isLoading } = useQuery<{ reviews: Review[] }>({
    queryKey: ['/api/reviews/user'],
  });

  const reviews = data?.reviews || [];

  const form = useForm<ReviewForm>({
    resolver: zodResolver(insertReviewSchema),
    defaultValues: {
      rating: 5,
      title: '',
      content: '',
    },
  });

  const createReviewMutation = useMutation({
    mutationFn: async (data: ReviewForm) => {
      return apiRequest('/api/reviews', {
        method: 'POST',
        body: data,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/reviews/user'] });
      queryClient.invalidateQueries({ queryKey: ['/api/reviews/approved'] });
      setIsDialogOpen(false);
      form.reset();
      toast({
        title: t.success,
        description: 'Review submitted successfully',
      });
    },
    onError: (error: any) => {
      toast({
        title: t.error,
        description: error.message || 'Failed to create review',
        variant: 'destructive',
      });
    },
  });

  const onSubmit = (data: ReviewForm) => {
    createReviewMutation.mutate(data);
  };

  const getStatusBadge = (status: Review['status']) => {
    const variants = {
      pending: 'secondary',
      approved: 'default',
      rejected: 'destructive',
      hidden: 'outline',
    } as const;

    const labels = {
      pending: t.pending,
      approved: t.approved,
      rejected: t.rejected,
      hidden: 'Скрыт',
    };

    return (
      <Badge variant={variants[status]} className="starlink-border">
        {labels[status]}
      </Badge>
    );
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-1">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`w-4 h-4 ${
              i < rating
                ? 'text-yellow-400 fill-yellow-400'
                : 'text-gray-300 dark:text-gray-600'
            }`}
          />
        ))}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(2)].map((_, i) => (
          <Card key={i} className="starlink-border bg-card/30 backdrop-blur animate-pulse">
            <CardHeader>
              <div className="h-4 bg-muted/50 rounded w-1/4"></div>
              <div className="h-3 bg-muted/30 rounded w-1/2"></div>
            </CardHeader>
            <CardContent>
              <div className="h-3 bg-muted/30 rounded w-full mb-2"></div>
              <div className="h-3 bg-muted/30 rounded w-3/4"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <MessageSquare className="w-6 h-6 text-primary" />
          <h2 className="text-2xl font-bold starlink-holographic">{t.myReviews}</h2>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="starlink-border starlink-glow" data-testid="button-write-review">
              <Plus className="w-4 h-4 mr-2" />
              {t.writeReview}
            </Button>
          </DialogTrigger>
          
          <DialogContent className="starlink-border bg-card/95 backdrop-blur">
            <DialogHeader>
              <DialogTitle className="starlink-holographic">{t.writeReview}</DialogTitle>
            </DialogHeader>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="rating"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t.rating}</FormLabel>
                      <FormControl>
                        <div className="flex items-center gap-2">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Button
                              key={star}
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="p-1 hover:bg-transparent"
                              onClick={() => field.onChange(star)}
                              data-testid={`star-${star}`}
                            >
                              <Star
                                className={`w-6 h-6 ${
                                  star <= field.value
                                    ? 'text-yellow-400 fill-yellow-400'
                                    : 'text-gray-300 dark:text-gray-600'
                                }`}
                              />
                            </Button>
                          ))}
                          <span className="ml-2 text-sm text-muted-foreground">
                            {field.value}/5
                          </span>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t.title}</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          className="starlink-border"
                          placeholder="Заголовок отзыва"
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
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t.content}</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          className="starlink-border min-h-[120px]"
                          placeholder="Поделитесь своим опытом..."
                          data-testid="textarea-review-content"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsDialogOpen(false)}
                    data-testid="button-cancel-review"
                  >
                    {t.cancel}
                  </Button>
                  <Button
                    type="submit"
                    disabled={createReviewMutation.isPending}
                    className="starlink-border starlink-glow"
                    data-testid="button-submit-review"
                  >
                    {createReviewMutation.isPending ? t.loading : t.submit}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {reviews.length === 0 ? (
        <Card className="starlink-border bg-card/30 backdrop-blur text-center py-12">
          <CardContent>
            <MessageSquare className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">Нет отзывов</h3>
            <p className="text-muted-foreground mb-4">
              Напишите первый отзыв о нашем сервисе
            </p>
            <Button
              onClick={() => setIsDialogOpen(true)}
              className="starlink-border starlink-glow"
              data-testid="button-first-review"
            >
              <Plus className="w-4 h-4 mr-2" />
              {t.writeReview}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <Card key={review.id} className="starlink-border bg-card/30 backdrop-blur starlink-stream">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      {renderStars(review.rating)}
                      {getStatusBadge(review.status)}
                    </div>
                    <CardTitle className="text-lg">{review.title}</CardTitle>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="w-4 h-4" />
                    {format(new Date(review.createdAt), 'dd.MM.yyyy')}
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-3">
                <p className="text-sm leading-relaxed">{review.content}</p>
                
                {review.moderatorNote && (
                  <div className="p-3 bg-muted/20 rounded starlink-border">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-orange-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium">Примечание модератора:</p>
                        <p className="text-sm text-muted-foreground">{review.moderatorNote}</p>
                      </div>
                    </div>
                  </div>
                )}

                {review.status === 'pending' && (
                  <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded">
                    <p className="text-sm text-blue-600 dark:text-blue-400">
                      Отзыв отправлен на модерацию
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}