import { useQuery } from '@tanstack/react-query';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ExternalLink, Calendar, CreditCard, FileText } from 'lucide-react';
import { format } from 'date-fns';
import { type Transaction } from '@shared/schema';

export default function TransactionHistory() {
  const { t } = useLanguage();

  const { data, isLoading } = useQuery<{ transactions: Transaction[] }>({
    queryKey: ['/api/transactions/user'],
  });

  const transactions = data?.transactions || [];

  const getStatusBadge = (status: Transaction['status']) => {
    const variants = {
      pending: 'secondary',
      approved: 'default',
      rejected: 'destructive',
    } as const;

    const labels = {
      pending: t.pending,
      approved: t.approved,
      rejected: t.rejected,
    };

    return (
      <Badge variant={variants[status]} className="starlink-border">
        {labels[status]}
      </Badge>
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="starlink-border bg-card/30 backdrop-blur animate-pulse">
            <CardHeader>
              <div className="h-4 bg-muted/50 rounded w-1/4"></div>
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

  if (transactions.length === 0) {
    return (
      <Card className="starlink-border bg-card/30 backdrop-blur text-center py-12">
        <CardContent>
          <CreditCard className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-lg font-semibold mb-2">{t.noTransactions}</h3>
          <p className="text-muted-foreground">{t.paymentInstructions}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold starlink-holographic mb-6">{t.transactionHistory}</h2>
      
      {transactions.map((transaction) => (
        <Card key={transaction.id} className="starlink-border bg-card/30 backdrop-blur starlink-stream">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-primary" />
                {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(parseFloat(transaction.amount))}
              </CardTitle>
              {getStatusBadge(transaction.status)}
            </div>
          </CardHeader>
          
          <CardContent className="space-y-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="w-4 h-4" />
              <span>{t.date}: {format(new Date(transaction.createdAt), 'dd.MM.yyyy HH:mm')}</span>
            </div>

            {transaction.receiptUrl && (
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-primary" />
                <Button
                  variant="ghost"
                  size="sm"
                  asChild
                  className="h-auto p-1 text-primary hover:text-primary/80 starlink-border"
                  data-testid={`link-receipt-${transaction.id}`}
                >
                  <a href={transaction.receiptUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="w-3 h-3 mr-1" />
                    {t.receiptUrl}
                  </a>
                </Button>
              </div>
            )}

            {transaction.adminNote && (
              <div className="p-3 bg-muted/20 rounded starlink-border">
                <p className="text-sm">
                  <span className="font-medium">{t.adminNote}:</span> {transaction.adminNote}
                </p>
              </div>
            )}

            {transaction.status === 'pending' && (
              <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded">
                <p className="text-sm text-yellow-600 dark:text-yellow-400">
                  {t.verificationWithin24h}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}