import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Progress } from '@/components/ui/progress';
import { Eye, EyeOff, Mail, Phone, User, Loader2, CheckCircle, XCircle, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';

type Language = 'ru' | 'en' | 'uz';

// Enhanced validation schemas
const loginSchema = z.object({
  emailOrPhone: z.string()
    .min(1, 'Email or phone is required')
    .refine((value) => {
      // Check if it's an email or phone number
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const phoneRegex = /^[+]?[0-9]{10,15}$/;
      return emailRegex.test(value) || phoneRegex.test(value.replace(/\s+/g, ''));
    }, 'Please enter a valid email or phone number'),
  password: z.string().min(1, 'Password is required'),
});

const registerSchema = z.object({
  fullName: z.string()
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name must be less than 50 characters')
    .regex(/^[a-zA-Zа-яёА-ЯЁўғқҳжўҒҚҲЖ\s]+$/, 'Name can only contain letters and spaces'),
  email: z.string()
    .min(1, 'Email is required')
    .email('Please enter a valid email address'),
  phone: z.string()
    .min(1, 'Phone number is required')
    .regex(/^[+]?[0-9\s()-]{10,20}$/, 'Please enter a valid phone number'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/(?=.*[a-z])/, 'Password must contain at least one lowercase letter')
    .regex(/(?=.*[A-Z])/, 'Password must contain at least one uppercase letter')
    .regex(/(?=.*\d)/, 'Password must contain at least one number')
    .regex(/(?=.*[!@#$%^&*])/, 'Password must contain at least one special character'),
  confirmPassword: z.string().min(1, 'Please confirm your password'),
  licenseAccepted: z.boolean().refine(val => val === true, 'You must accept the license agreement'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

type LoginForm = z.infer<typeof loginSchema>;
type RegisterForm = z.infer<typeof registerSchema>;

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  language?: Language;
  defaultTab?: 'login' | 'register';
  onSuccess?: () => void;
  onError?: (error: string) => void;
}

// Password strength calculator
const calculatePasswordStrength = (password: string): { score: number; feedback: string[] } => {
  let score = 0;
  const feedback: string[] = [];
  
  if (password.length >= 8) score += 20; else feedback.push('At least 8 characters');
  if (/[a-z]/.test(password)) score += 20; else feedback.push('One lowercase letter');
  if (/[A-Z]/.test(password)) score += 20; else feedback.push('One uppercase letter');
  if (/\d/.test(password)) score += 20; else feedback.push('One number');
  if (/[!@#$%^&*]/.test(password)) score += 20; else feedback.push('One special character');
  
  return { score, feedback };
};

const PasswordStrengthIndicator = ({ password, language }: { password: string; language: string }) => {
  const { score, feedback } = calculatePasswordStrength(password);
  
  const getStrengthText = () => {
    if (score <= 20) return language === 'ru' ? 'Очень слабый' : language === 'en' ? 'Very Weak' : 'Juda zaif';
    if (score <= 40) return language === 'ru' ? 'Слабый' : language === 'en' ? 'Weak' : 'Zaif';
    if (score <= 60) return language === 'ru' ? 'Средний' : language === 'en' ? 'Medium' : 'O\'rta';
    if (score <= 80) return language === 'ru' ? 'Хороший' : language === 'en' ? 'Good' : 'Yaxshi';
    return language === 'ru' ? 'Отличный' : language === 'en' ? 'Excellent' : 'Zo\'r';
  };
  
  const getStrengthColor = () => {
    if (score <= 20) return 'bg-red-500';
    if (score <= 40) return 'bg-orange-500';
    if (score <= 60) return 'bg-yellow-500';
    if (score <= 80) return 'bg-blue-500';
    return 'bg-green-500';
  };
  
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">
          {language === 'ru' ? 'Сила пароля:' : language === 'en' ? 'Password strength:' : 'Parol kuchi:'}
        </span>
        <span className={cn(
          "font-medium",
          score <= 40 ? "text-red-500" : score <= 80 ? "text-yellow-500" : "text-green-500"
        )}>
          {getStrengthText()}
        </span>
      </div>
      <Progress value={score} className="h-1" />
      {feedback.length > 0 && (
        <div className="text-xs text-muted-foreground">
          {language === 'ru' ? 'Нужно:' : language === 'en' ? 'Required:' : 'Kerak:'} {feedback.join(', ')}
        </div>
      )}
    </div>
  );
};

export default function AuthModal({ 
  isOpen, 
  onClose, 
  language = 'ru', 
  defaultTab = 'login',
  onSuccess = () => {},
  onError = () => {}
}: AuthModalProps) {
  const { login, register } = useAuth();
  const { t, language: currentLanguage } = useLanguage();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState(defaultTab);
  
  // Login form
  const loginForm = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      emailOrPhone: '',
      password: '',
    },
  });
  
  // Register form
  const registerForm = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      licenseAccepted: false,
    },
  });
  
  const watchedPassword = registerForm.watch('password', '');

  // Enhanced auth handlers with form validation
  const handleLogin = async (data: LoginForm) => {
    setIsLoading(true);
    
    try {
      await login(data.emailOrPhone, data.password);
      onSuccess();
      onClose();
      loginForm.reset();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Login failed';
      onError(errorMessage);
      // Set form-level error for better UX
      loginForm.setError('root', { message: errorMessage });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (data: RegisterForm) => {
    setIsLoading(true);
    
    try {
      await register({
        email: data.email,
        phone: data.phone,
        fullName: data.fullName,
        password: data.password,
        licenseAccepted: data.licenseAccepted
      });
      onSuccess();
      onClose();
      registerForm.reset();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Registration failed';
      onError(errorMessage);
      // Set form-level error for better UX
      registerForm.setError('root', { message: errorMessage });
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md border-border/50 bg-card/95 backdrop-blur-lg">
        <DialogHeader className="relative">
          <DialogTitle className="sr-only">
            {activeTab === 'login' ? (t.loginTitle || 'Вход в систему') : (t.registerTitle || 'Регистрация')}
          </DialogTitle>
          <DialogDescription className="sr-only">
            {activeTab === 'login' ? (t.loginDesc || 'Введите свои данные для входа') : (t.registerDesc || 'Заполните форму для регистрации')}
          </DialogDescription>
        </DialogHeader>
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'login' | 'register')} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login" data-testid="tab-login">{t.login}</TabsTrigger>
            <TabsTrigger value="register" data-testid="tab-register">{t.register}</TabsTrigger>
          </TabsList>
          
          <TabsContent value="login">
            <Card className="border-0 bg-transparent">
              <CardHeader className="space-y-1">
                <CardTitle className="text-xl font-space">{t.loginTitle}</CardTitle>
                <CardDescription>{t.loginDesc}</CardDescription>
              </CardHeader>
              <Form {...loginForm}>
                <form onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-4">
                  <CardContent className="space-y-4">
                    <FormField
                      control={loginForm.control}
                      name="emailOrPhone"
                      render={({ field, fieldState }) => (
                        <FormItem>
                          <FormLabel>{t.emailOrPhone || 'Email or Phone'}</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Mail className="absolute left-3 top-3 h-4 w-4 text-blue-400/80 z-10" />
                              <Input
                                {...field}
                                type="text"
                                placeholder="email@example.com or +1234567890"
                                className={cn(
                                  "pl-10 border-border/50 hover-elevate transition-colors bg-gray-900/50 text-white placeholder:text-gray-400",
                                  fieldState.error && "border-red-500 focus:border-red-500"
                                )}
                                data-testid="input-login-emailOrPhone"
                                disabled={isLoading}
                              />
                              {field.value && !fieldState.error && (
                                <CheckCircle className="absolute right-3 top-3 h-4 w-4 text-green-500" />
                              )}
                              {fieldState.error && (
                                <XCircle className="absolute right-3 top-3 h-4 w-4 text-red-500" />
                              )}
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={loginForm.control}
                      name="password"
                      render={({ field, fieldState }) => (
                        <FormItem>
                          <FormLabel>{t.password}</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Input
                                {...field}
                                type={showPassword ? "text" : "password"}
                                className={cn(
                                  "pr-12 border-border/50 hover-elevate transition-colors bg-gray-900/50 text-white placeholder:text-gray-400",
                                  fieldState.error && "border-red-500 focus:border-red-500"
                                )}
                                data-testid="input-login-password"
                                disabled={isLoading}
                              />
                              <button
                                type="button"
                                className="absolute inset-y-0 right-0 z-10 flex items-center px-3 hover:text-foreground"
                                onClick={() => setShowPassword(!showPassword)}
                                data-testid="button-toggle-password"
                              >
                                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                              </button>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    {loginForm.formState.errors.root && (
                      <div className="text-sm text-red-500 text-center">
                        {loginForm.formState.errors.root.message}
                      </div>
                    )}
                  </CardContent>
                  <CardFooter className="flex flex-col space-y-4">
                    <Button 
                      type="submit" 
                      className="w-full" 
                      data-testid="button-login-submit" 
                      disabled={isLoading || !loginForm.formState.isValid}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          {t.loading || 'Loading...'}
                        </>
                      ) : (
                        t.login || 'Login'
                      )}
                    </Button>
                    <p className="text-sm text-muted-foreground text-center">
                      {t.noAccount}{' '}
                      <button
                        type="button"
                        className="text-primary hover:underline"
                        onClick={() => setActiveTab('register')}
                        data-testid="link-to-register"
                      >
                        {t.signUp}
                      </button>
                    </p>
                  </CardFooter>
                </form>
              </Form>
            </Card>
          </TabsContent>
          
          <TabsContent value="register">
            <Card className="border-0 bg-transparent">
              <CardHeader className="space-y-1">
                <CardTitle className="text-xl font-space">{t.registerTitle}</CardTitle>
                <CardDescription>{t.registerDesc}</CardDescription>
              </CardHeader>
              <Form {...registerForm}>
                <form onSubmit={registerForm.handleSubmit(handleRegister)} className="space-y-4">
                  <CardContent className="space-y-4">
                    <FormField
                      control={registerForm.control}
                      name="fullName"
                      render={({ field, fieldState }) => (
                        <FormItem>
                          <FormLabel>{t.fullName}</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <User className="absolute left-3 top-3 h-4 w-4 text-blue-400/80 z-10" />
                              <Input
                                {...field}
                                placeholder="Иван Петров"
                                className={cn(
                                  "pl-10 border-border/50 hover-elevate transition-colors bg-gray-900/50 text-white placeholder:text-gray-400",
                                  fieldState.error && "border-red-500 focus:border-red-500"
                                )}
                                data-testid="input-register-name"
                                disabled={isLoading}
                              />
                              {field.value && !fieldState.error && (
                                <CheckCircle className="absolute right-3 top-3 h-4 w-4 text-green-500" />
                              )}
                              {fieldState.error && (
                                <XCircle className="absolute right-3 top-3 h-4 w-4 text-red-500" />
                              )}
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={registerForm.control}
                      name="email"
                      render={({ field, fieldState }) => (
                        <FormItem>
                          <FormLabel>{t.email}</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Mail className="absolute left-3 top-3 h-4 w-4 text-blue-400/80 z-10" />
                              <Input
                                {...field}
                                type="email"
                                placeholder="example@email.com"
                                className={cn(
                                  "pl-10 border-border/50 hover-elevate transition-colors bg-gray-900/50 text-white placeholder:text-gray-400",
                                  fieldState.error && "border-red-500 focus:border-red-500"
                                )}
                                data-testid="input-register-email"
                                disabled={isLoading}
                              />
                              {field.value && !fieldState.error && (
                                <CheckCircle className="absolute right-3 top-3 h-4 w-4 text-green-500" />
                              )}
                              {fieldState.error && (
                                <XCircle className="absolute right-3 top-3 h-4 w-4 text-red-500" />
                              )}
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={registerForm.control}
                      name="phone"
                      render={({ field, fieldState }) => (
                        <FormItem>
                          <FormLabel>{t.phone}</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Phone className="absolute left-3 top-3 h-4 w-4 text-blue-400/80 z-10" />
                              <Input
                                {...field}
                                type="tel"
                                placeholder="+998 90 123 45 67"
                                className={cn(
                                  "pl-10 border-border/50 hover-elevate transition-colors bg-gray-900/50 text-white placeholder:text-gray-400",
                                  fieldState.error && "border-red-500 focus:border-red-500"
                                )}
                                data-testid="input-register-phone"
                                disabled={isLoading}
                              />
                              {field.value && !fieldState.error && (
                                <CheckCircle className="absolute right-3 top-3 h-4 w-4 text-green-500" />
                              )}
                              {fieldState.error && (
                                <XCircle className="absolute right-3 top-3 h-4 w-4 text-red-500" />
                              )}
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={registerForm.control}
                      name="password"
                      render={({ field, fieldState }) => (
                        <FormItem>
                          <FormLabel>{t.password}</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Input
                                {...field}
                                type={showPassword ? "text" : "password"}
                                className={cn(
                                  "pr-12 border-border/50 hover-elevate transition-colors bg-gray-900/50 text-white placeholder:text-gray-400",
                                  fieldState.error && "border-red-500 focus:border-red-500"
                                )}
                                data-testid="input-register-password"
                                disabled={isLoading}
                              />
                              <button
                                type="button"
                                className="absolute inset-y-0 right-0 z-10 flex items-center px-3 hover:text-foreground"
                                onClick={() => setShowPassword(!showPassword)}
                                data-testid="button-toggle-register-password"
                              >
                                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                              </button>
                            </div>
                          </FormControl>
                          {field.value && (
                            <PasswordStrengthIndicator password={field.value} language={currentLanguage} />
                          )}
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={registerForm.control}
                      name="confirmPassword"
                      render={({ field, fieldState }) => (
                        <FormItem>
                          <FormLabel>{t.confirmPassword}</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Input
                                {...field}
                                type={showConfirmPassword ? "text" : "password"}
                                className={cn(
                                  "pr-16 border-border/50 hover-elevate transition-colors bg-gray-900/50 text-white placeholder:text-gray-400",
                                  fieldState.error && "border-red-500 focus:border-red-500"
                                )}
                                data-testid="input-register-confirm-password"
                                disabled={isLoading}
                              />
                              <button
                                type="button"
                                className="absolute inset-y-0 right-0 z-10 flex items-center px-3 hover:text-foreground"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                data-testid="button-toggle-confirm-password"
                              >
                                {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                              </button>
                              {field.value && field.value === watchedPassword && (
                                <CheckCircle className="absolute right-12 top-1/2 -translate-y-1/2 h-4 w-4 text-green-500" />
                              )}
                              {field.value && field.value !== watchedPassword && (
                                <XCircle className="absolute right-12 top-1/2 -translate-y-1/2 h-4 w-4 text-red-500" />
                              )}
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={registerForm.control}
                      name="licenseAccepted"
                      render={({ field, fieldState }) => (
                        <FormItem>
                          <div className="flex items-center space-x-2">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                data-testid="checkbox-license"
                                disabled={isLoading}
                                className={cn(
                                  fieldState.error && "border-red-500"
                                )}
                              />
                            </FormControl>
                            <FormLabel className="text-sm text-muted-foreground">
                              {t.agreeToLicense}
                            </FormLabel>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    {registerForm.formState.errors.root && (
                      <div className="text-sm text-red-500 text-center">
                        {registerForm.formState.errors.root.message}
                      </div>
                    )}
                  </CardContent>
                  <CardFooter className="flex flex-col space-y-4">
                    <Button 
                      type="submit" 
                      className="w-full" 
                      data-testid="button-register-submit" 
                      disabled={isLoading || !registerForm.formState.isValid}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          {t.loading}
                        </>
                      ) : (
                        t.register
                      )}
                    </Button>
                    <p className="text-sm text-muted-foreground text-center">
                      {t.hasAccount}{' '}
                      <button
                        type="button"
                        className="text-primary hover:underline"
                        onClick={() => setActiveTab('login')}
                        data-testid="link-to-login"
                      >
                        {t.signIn}
                      </button>
                    </p>
                  </CardFooter>
                </form>
              </Form>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}