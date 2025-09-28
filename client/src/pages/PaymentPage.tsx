import { useState, useRef } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { CreditCard, Upload, AlertCircle, CheckCircle, Copy, Wallet, X, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/hooks/use-toast';
import { Link } from 'wouter';
import Header from '@/components/Header';

// Currency formatting utility
const formatCurrency = (amount: string | number): string => {
  const numericAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(numericAmount);
};

// Payment form validation schema
const paymentSchema = z.object({
  amount: z.string()
    .min(1, 'Amount is required')
    .refine((val) => {
      const num = parseFloat(val);
      return !isNaN(num) && num > 0;
    }, 'Amount must be a positive number'),
  receiptFile: z.any().optional(),
  receiptUrl: z.string().url('Please enter a valid URL').optional().or(z.literal('')),
}).refine((data) => {
  return data.receiptFile || data.receiptUrl;
}, {
  message: 'Please provide either a receipt file or receipt URL',
  path: ['receiptFile'],
});

type PaymentFormData = z.infer<typeof paymentSchema>;

export default function PaymentPage() {
  const { user, isAuthenticated, logout } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Local state variables
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptUrl, setReceiptUrl] = useState('');
  const [amount, setAmount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form setup
  const form = useForm<PaymentFormData>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      amount: '',
      receiptFile: undefined,
      receiptUrl: '',
    },
  });

  const bankCardInfo = {
    number: "5536 9137 8765 4321",
    holder: "STARLINK SERVICES LLC",
    bank: "Sberbank Russia"
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copied", description: "Card number copied to clipboard" });
  };

  const uploadReceiptMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('receipt', file);
      const response = await fetch('/api/upload/receipt', {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Upload failed' }));
        throw new Error(errorData.message || 'File upload failed');
      }
      const result = await response.json();
      if (!result.url) {
        throw new Error('Upload succeeded but no URL returned');
      }
      return result;
    },
  });

  const createTransactionMutation = useMutation({
    mutationFn: async (data: { amount: string; receiptUrl?: string }) => {
      const response = await apiRequest('POST', '/api/transactions', data);
      return await response.json();
    },
    onSuccess: () => {
      toast({ 
        title: t.success, 
        description: "Transaction submitted successfully. It will be verified within 24 hours." 
      });
      form.reset();
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      queryClient.invalidateQueries({ queryKey: ['/api/transactions/user'] });
    },
    onError: (error: any) => {
      toast({ 
        title: t.error, 
        description: error.message || 'Transaction submission failed',
        variant: 'destructive' 
      });
    },
  });

  const handleLogout = async () => {
    await logout();
  };

  const handleSubmit = async (data: PaymentFormData) => {
    try {
      let finalReceiptUrl = data.receiptUrl;
      
      // Upload file if provided
      if (data.receiptFile) {
        const uploadResult = await uploadReceiptMutation.mutateAsync(data.receiptFile);
        finalReceiptUrl = uploadResult.url;
      }
      
      // Create transaction
      await createTransactionMutation.mutateAsync({ 
        amount: data.amount, 
        receiptUrl: finalReceiptUrl 
      });
    } catch (error: any) {
      toast({ 
        title: t.error, 
        description: error.message || 'Transaction submission failed',
        variant: 'destructive' 
      });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: t.error,
          description: "File size must be less than 5MB",
          variant: 'destructive'
        });
        return;
      }
      
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast({
          title: t.error,
          description: "Only image files are allowed",
          variant: 'destructive'
        });
        return;
      }
      
      setReceiptFile(file);
      setReceiptUrl(''); // Clear URL input when file is selected
    }
  };

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md mx-auto">
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-semibold mb-4">Authentication Required</h2>
            <p className="text-muted-foreground mb-4">Please log in to access the payment page.</p>
            <Link href="/">
              <Button>Go Home</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header 
        isAuthenticated={isAuthenticated} 
        user={user} 
        onLogout={handleLogout}
      />
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">{t.topUpBalance}</h1>
            <p className="text-muted-foreground">Add funds to your account to purchase our services</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Current Balance */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Wallet className="w-5 h-5 mr-2" />
                  {t.currentBalance}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">{formatCurrency(user.balance)}</div>
              </CardContent>
            </Card>

            {/* Bank Card Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <CreditCard className="w-5 h-5 mr-2" />
                  {t.bankCard}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <Label className="text-xs text-muted-foreground">Card Number</Label>
                  <div className="flex items-center space-x-2">
                    <code className="text-sm font-mono bg-muted px-2 py-1 rounded">
                      {bankCardInfo.number}
                    </code>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => copyToClipboard(bankCardInfo.number.replace(/\s/g, ''))}
                      data-testid="copy-card-number"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Cardholder</Label>
                  <p className="text-sm font-medium">{bankCardInfo.holder}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Bank</Label>
                  <p className="text-sm">{bankCardInfo.bank}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Alert className="my-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {t.paymentInstructions}
            </AlertDescription>
          </Alert>

          <Card>
            <CardHeader>
              <CardTitle>Submit Top-up Request</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                <div>
                  <Label htmlFor="amount">{t.amount} ($)</Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    min="1"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Enter amount in dollars"
                    required
                    data-testid="input-amount"
                  />
                </div>

                <div>
                  <Label htmlFor="receiptFile">{t.uploadReceipt} (optional)</Label>
                  <Input
                    ref={fileInputRef}
                    id="receiptFile"
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    data-testid="input-receipt-file"
                  />
                  {receiptFile && (
                    <p className="text-sm text-green-600 mt-1">
                      Selected: {receiptFile.name} ({(receiptFile.size / 1024 / 1024).toFixed(2)} MB)
                    </p>
                  )}
                  <p className="text-sm text-muted-foreground mt-1">
                    Upload an image of your payment receipt (JPG, PNG, etc. Max 5MB)
                  </p>
                </div>

                <div className="text-center text-muted-foreground text-sm">
                  — OR —
                </div>

                <div>
                  <Label htmlFor="receiptUrl">Receipt URL (optional)</Label>
                  <Input
                    id="receiptUrl"
                    type="url"
                    value={receiptUrl}
                    onChange={(e) => {
                      setReceiptUrl(e.target.value);
                      if (e.target.value && receiptFile) {
                        setReceiptFile(null);
                        if (fileInputRef.current) {
                          fileInputRef.current.value = '';
                        }
                      }
                    }}
                    placeholder="https://example.com/receipt.jpg"
                    data-testid="input-receipt-url"
                    disabled={!!receiptFile}
                  />
                  <p className="text-sm text-muted-foreground mt-1">
                    Or paste a URL to your receipt if hosted elsewhere
                  </p>
                </div>

                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertDescription>
                    {t.verificationWithin24h}
                  </AlertDescription>
                </Alert>

                <div className="flex gap-3">
                  <Button 
                    type="submit" 
                    disabled={isSubmitting || uploadReceiptMutation.isPending || createTransactionMutation.isPending || !amount}
                    className="flex-1"
                    data-testid="submit-transaction"
                  >
                    {(isSubmitting || uploadReceiptMutation.isPending || createTransactionMutation.isPending) ? (
                      <>
                        <Upload className="w-4 h-4 mr-2 animate-spin" />
                        {uploadReceiptMutation.isPending ? 'Uploading receipt...' : 'Submitting...'}
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 mr-2" />
                        Submit Request
                      </>
                    )}
                  </Button>
                  <Link href="/dashboard">
                    <Button variant="outline" data-testid="view-history">
                      View History
                    </Button>
                  </Link>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}