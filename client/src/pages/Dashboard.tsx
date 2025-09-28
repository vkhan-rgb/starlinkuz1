import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Wallet, History, User, FileText, CreditCard, Upload, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/hooks/use-toast';
import { Link } from 'wouter';
import Header from '@/components/Header';

interface Transaction {
  id: string;
  amount: string;
  status: 'pending' | 'approved' | 'rejected';
  receiptUrl: string | null;
  adminNote: string | null;
  createdAt: string;
  processedAt: string | null;
}

interface Review {
  id: string;
  title: string;
  content: string;
  rating: number;
  status: 'pending' | 'approved' | 'rejected' | 'hidden';
  createdAt: string;
  moderatorNote: string | null;
}

export default function Dashboard() {
  const { user, isAuthenticated, logout, updateProfile } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileData, setProfileData] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    currentPassword: '',
    newPassword: '',
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false
  });

  // Fetch user transactions
  const { data: transactionsData } = useQuery({
    queryKey: ['/api/transactions/user'],
    enabled: isAuthenticated,
  });

  // Fetch user reviews
  const { data: reviewsData } = useQuery({
    queryKey: ['/api/reviews/user'],
    enabled: isAuthenticated,
  });

  // Fetch balance history
  const { data: balanceHistoryData } = useQuery({
    queryKey: ['/api/balance/history'],
    enabled: isAuthenticated,
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest('PUT', '/api/auth/profile', data);
      return await response.json();
    },
    onSuccess: () => {
      toast({ title: t.success, description: t.profileUpdated });
      setIsEditingProfile(false);
      setProfileData(prev => ({ ...prev, currentPassword: '', newPassword: '' }));
    },
    onError: (error: any) => {
      toast({ 
        title: t.error, 
        description: error.message || 'Profile update failed',
        variant: 'destructive' 
      });
    },
  });

  const handleLogout = async () => {
    try {
      await logout();
      toast({ title: t.success, description: t.loggedOutSuccess });
    } catch (error) {
      toast({ 
        title: t.error, 
        description: t.loggedOutFail, 
        variant: 'destructive' 
      });
    }
  };

  const handleProfileUpdate = () => {
    const updateData: any = {};
    if (profileData.fullName !== user?.fullName) updateData.fullName = profileData.fullName;
    if (profileData.email !== user?.email) updateData.email = profileData.email;
    if (profileData.phone !== user?.phone) updateData.phone = profileData.phone;
    if (profileData.newPassword) {
      updateData.currentPassword = profileData.currentPassword;
      updateData.password = profileData.newPassword;
    }
    
    updateProfileMutation.mutate(updateData);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary">{t.pending}</Badge>;
      case 'approved':
        return <Badge variant="default" className="bg-green-600">{t.approved}</Badge>;
      case 'rejected':
        return <Badge variant="destructive">{t.rejected}</Badge>;
      case 'hidden':
        return <Badge variant="outline" className="border-orange-500 text-orange-500">Hidden</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md mx-auto">
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-semibold mb-4">Authentication Required</h2>
            <p className="text-muted-foreground mb-4">Please log in to access your dashboard.</p>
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
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">{t.dashboard}</h1>
          <p className="text-muted-foreground">Welcome back, {user.fullName}</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-96">
            <TabsTrigger value="overview" data-testid="tab-overview">
              <Wallet className="w-4 h-4 mr-2" />
              {t.overview}
            </TabsTrigger>
            <TabsTrigger value="transactions" data-testid="tab-transactions">
              <History className="w-4 h-4 mr-2" />
              {t.transactions}
            </TabsTrigger>
            <TabsTrigger value="reviews" data-testid="tab-reviews">
              <FileText className="w-4 h-4 mr-2" />
              {t.myReviews}
            </TabsTrigger>
            <TabsTrigger value="profile" data-testid="tab-profile">
              <User className="w-4 h-4 mr-2" />
              {t.profile}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{t.currentBalance}</CardTitle>
                  <Wallet className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(parseFloat(user.balance))}</div>
                  <Link href="/payment">
                    <Button className="mt-4 w-full" data-testid="button-topup">
                      <CreditCard className="w-4 h-4 mr-2" />
                      {t.topUpBalance}
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pending Transactions</CardTitle>
                  <History className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {(transactionsData as any)?.transactions?.filter((t: Transaction) => t.status === 'pending').length || 0}
                  </div>
                  <p className="text-xs text-muted-foreground">{t.verificationWithin24h}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">My Reviews</CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {(reviewsData as any)?.reviews?.length || 0}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {(reviewsData as any)?.reviews?.filter((r: Review) => r.status === 'approved').length || 0} approved
                  </p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="transactions" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>{t.transactionHistory}</CardTitle>
              </CardHeader>
              <CardContent>
                {(transactionsData as any)?.transactions?.length ? (
                  <div className="space-y-4">
                    {(transactionsData as any).transactions.map((transaction: Transaction) => (
                      <div key={transaction.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">+{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(parseFloat(transaction.amount))}</span>
                            {getStatusBadge(transaction.status)}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {new Date(transaction.createdAt).toLocaleDateString()}
                          </p>
                          {transaction.adminNote && (
                            <p className="text-sm text-blue-600">{transaction.adminNote}</p>
                          )}
                        </div>
                        {transaction.receiptUrl && (
                          <Button variant="outline" size="sm" asChild>
                            <a href={transaction.receiptUrl} target="_blank" rel="noopener noreferrer">
                              <Eye className="w-4 h-4 mr-2" />
                              View Receipt
                            </a>
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-8">{t.noTransactions}</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reviews" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>{t.myReviews}</CardTitle>
              </CardHeader>
              <CardContent>
                {(reviewsData as any)?.reviews?.length ? (
                  <div className="space-y-4">
                    {(reviewsData as any).reviews.map((review: Review) => (
                      <div key={review.id} className="border rounded-lg p-4">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-medium">{review.title}</h3>
                          {getStatusBadge(review.status)}
                        </div>
                        <div className="flex items-center mb-2">
                          <div className="flex text-yellow-400">
                            {[...Array(5)].map((_, i) => (
                              <span key={i}>{i < review.rating ? '★' : '☆'}</span>
                            ))}
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">{review.content}</p>
                        <div className="text-xs text-muted-foreground">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </div>
                        {review.moderatorNote && (
                          <div className="mt-2 p-2 bg-muted rounded text-sm">
                            <strong>Moderator note:</strong> {review.moderatorNote}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-8">No reviews yet</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="profile" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>{t.editProfileTitle}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <Label htmlFor="fullName">{t.fullName}</Label>
                    <Input
                      id="fullName"
                      value={profileData.fullName}
                      onChange={(e) => setProfileData(prev => ({ ...prev, fullName: e.target.value }))}
                      disabled={!isEditingProfile}
                      data-testid="input-fullName"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">{t.email}</Label>
                    <Input
                      id="email"
                      type="email"
                      value={profileData.email}
                      onChange={(e) => setProfileData(prev => ({ ...prev, email: e.target.value }))}
                      disabled={!isEditingProfile}
                      data-testid="input-email"
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">{t.phone}</Label>
                    <Input
                      id="phone"
                      value={profileData.phone}
                      onChange={(e) => setProfileData(prev => ({ ...prev, phone: e.target.value }))}
                      disabled={!isEditingProfile}
                      data-testid="input-phone"
                    />
                  </div>
                </div>

                {isEditingProfile && (
                  <>
                    <Separator />
                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <Label htmlFor="currentPassword">{t.currentPassword}</Label>
                        <div className="relative">
                          <Input
                            id="currentPassword"
                            type={showPasswords.current ? "text" : "password"}
                            value={profileData.currentPassword}
                            onChange={(e) => setProfileData(prev => ({ ...prev, currentPassword: e.target.value }))}
                            placeholder="Current password (required to change password)"
                            data-testid="input-currentPassword"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute right-0 top-0 h-full px-3"
                            onClick={() => setShowPasswords(prev => ({ ...prev, current: !prev.current }))}
                          >
                            {showPasswords.current ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </Button>
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="newPassword">{t.newPassword}</Label>
                        <div className="relative">
                          <Input
                            id="newPassword"
                            type={showPasswords.new ? "text" : "password"}
                            value={profileData.newPassword}
                            onChange={(e) => setProfileData(prev => ({ ...prev, newPassword: e.target.value }))}
                            placeholder="Leave empty to keep current password"
                            data-testid="input-newPassword"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute right-0 top-0 h-full px-3"
                            onClick={() => setShowPasswords(prev => ({ ...prev, new: !prev.new }))}
                          >
                            {showPasswords.new ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                <div className="flex gap-2">
                  {isEditingProfile ? (
                    <>
                      <Button 
                        onClick={handleProfileUpdate}
                        disabled={updateProfileMutation.isPending}
                        data-testid="button-save-profile"
                      >
                        {updateProfileMutation.isPending ? t.loading : t.save}
                      </Button>
                      <Button 
                        variant="outline" 
                        onClick={() => {
                          setIsEditingProfile(false);
                          setProfileData({
                            fullName: user.fullName,
                            email: user.email,
                            phone: user.phone,
                            currentPassword: '',
                            newPassword: '',
                          });
                        }}
                        data-testid="button-cancel-edit"
                      >
                        {t.cancel}
                      </Button>
                    </>
                  ) : (
                    <Button 
                      onClick={() => setIsEditingProfile(true)}
                      data-testid="button-edit-profile"
                    >
                      {t.edit}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}