import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Upload, CreditCard, Clock, CheckCircle, AlertCircle, Copy } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type Language = 'ru' | 'en' | 'uz';
type PaymentStatus = 'pending' | 'processing' | 'approved' | 'rejected';

interface PaymentFormProps {
  language?: Language;
  onSubmit?: (data: { amount: number; receipt: File | null }) => void;
}

export default function PaymentForm({ language = 'ru', onSubmit }: PaymentFormProps) {
  const [amount, setAmount] = useState('');
  const [receipt, setReceipt] = useState<File | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('pending');
  const { toast } = useToast();

  const translations = {
    ru: {
      title: 'Пополнение баланса',
      description: 'Переведите средства на карту и загрузите чек',
      cardNumber: 'Номер карты',
      cardHolder: 'Держатель карты',
      amount: 'Сумма',
      uploadReceipt: 'Загрузить чек',
      submit: 'Отправить заявку',
      warning: 'Ожидание подтверждения',
      warningText: 'В течение 24 часов наши менеджеры проверят ваш платеж и подтвердят начисление средств на ваш баланс. Пожалуйста, ожидайте.',
      copyCard: 'Скопировать номер',
      copied: 'Скопировано!',
      pending: 'Ожидание',
      processing: 'Обработка',
      approved: 'Одобрено',
      rejected: 'Отклонено'
    },
    en: {
      title: 'Balance Top-up',
      description: 'Transfer funds to the card and upload receipt',
      cardNumber: 'Card Number',
      cardHolder: 'Card Holder',
      amount: 'Amount',
      uploadReceipt: 'Upload Receipt',
      submit: 'Submit Request',
      warning: 'Awaiting Confirmation',
      warningText: 'Within 24 hours, our managers will verify your payment and confirm the funds transfer to your balance. Please wait.',
      copyCard: 'Copy Number',
      copied: 'Copied!',
      pending: 'Pending',
      processing: 'Processing',
      approved: 'Approved',
      rejected: 'Rejected'
    },
    uz: {
      title: 'Balansni toʻldirish',
      description: 'Kartaga pul oʻtkazib, chekni yuklang',
      cardNumber: 'Karta raqami',
      cardHolder: 'Karta egasi',
      amount: 'Summa',
      uploadReceipt: 'Chekni yuklash',
      submit: 'Soʻrov yuborish',
      warning: 'Tasdiqlash kutilmoqda',
      warningText: '24 soat ichida menejerlarimiz toʻlovingizni tekshirib, balansga mablagʻ oʻtkazishni tasdiqlaydi. Iltimos, kuting.',
      copyCard: 'Raqamni nusxalash',
      copied: 'Nusxalandi!',
      pending: 'Kutish',
      processing: 'Jarayonda',
      approved: 'Tasdiqlangan',
      rejected: 'Rad etilgan'
    }
  };

  const t = translations[language];
  
  // TODO: Remove mock card data - replace with actual payment details
  const cardData = {
    number: '8600 1234 5678 9012',
    holder: 'STARLINK SYSTEMS LLC'
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setReceipt(file);
      console.log('Receipt uploaded:', file.name);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !receipt) return;
    
    const data = {
      amount: parseFloat(amount),
      receipt
    };
    
    console.log('Payment submission:', data);
    setPaymentStatus('processing');
    
    // TODO: Remove mock functionality - implement real payment processing
    setTimeout(() => {
      setPaymentStatus('pending');
      toast({
        title: t.warning,
        description: t.warningText,
      });
    }, 2000);
    
    onSubmit?.(data);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: t.copied,
      description: text,
    });
  };

  const getStatusBadge = (status: PaymentStatus) => {
    const variants = {
      pending: 'secondary' as const,
      processing: 'default' as const,
      approved: 'default' as const,
      rejected: 'destructive' as const
    };
    
    const icons = {
      pending: <Clock className="w-3 h-3" />,
      processing: <AlertCircle className="w-3 h-3" />,
      approved: <CheckCircle className="w-3 h-3" />,
      rejected: <AlertCircle className="w-3 h-3" />
    };

    return (
      <Badge variant={variants[status]} className="gap-1">
        {icons[status]}
        {t[status]}
      </Badge>
    );
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card className="border-border/50 bg-card/95 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="font-space flex items-center justify-between">
            {t.title}
            {getStatusBadge(paymentStatus)}
          </CardTitle>
          <CardDescription>{t.description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Card Information */}
          <div className="space-y-4">
            <div className="relative overflow-hidden rounded-lg bg-gradient-to-br from-primary to-accent p-6 text-primary-foreground">
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <CreditCard className="w-8 h-8" />
                  <div className="text-sm opacity-90">VISA</div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="font-mono text-lg tracking-wider">
                      {cardData.number}
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => copyToClipboard(cardData.number.replace(/\s/g, ''))}
                      className="text-primary-foreground hover:bg-primary-foreground/20" 
                      data-testid="button-copy-card"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="text-sm opacity-90">{cardData.holder}</div>
                </div>
              </div>
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16" />
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-12 -translate-x-12" />
            </div>
          </div>

          {/* Payment Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="amount">{t.amount} (USD)</Label>
              <Input
                id="amount"
                type="number"
                placeholder="100"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="border-border/50 hover-elevate"
                data-testid="input-amount"
                required
                min="1"
                step="0.01"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="receipt">{t.uploadReceipt}</Label>
              <div className="relative">
                <Input
                  id="receipt"
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleFileChange}
                  className="border-border/50 hover-elevate file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:bg-primary file:text-primary-foreground file:hover:bg-primary/90"
                  data-testid="input-receipt"
                  required
                />
                {receipt && (
                  <div className="mt-2 flex items-center space-x-2 text-sm text-muted-foreground">
                    <Upload className="w-4 h-4" />
                    <span>{receipt.name}</span>
                  </div>
                )}
              </div>
            </div>
            
            <Button 
              type="submit" 
              className="w-full" 
              disabled={!amount || !receipt || paymentStatus === 'processing'}
              data-testid="button-submit-payment"
            >
              {paymentStatus === 'processing' ? (
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                  <span>{t.processing}</span>
                </div>
              ) : (
                t.submit
              )}
            </Button>
          </form>

          {/* Warning Message */}
          {paymentStatus === 'pending' && (
            <div className="flex items-start space-x-3 p-4 bg-muted/50 rounded-lg border border-border/50">
              <Clock className="w-5 h-5 text-muted-foreground mt-0.5" />
              <div className="space-y-1">
                <div className="font-medium text-sm">{t.warning}</div>
                <div className="text-sm text-muted-foreground">{t.warningText}</div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}