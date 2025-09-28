import React, { createContext, useContext, useState, ReactNode } from 'react';

export type Language = 'ru' | 'en' | 'uz';

interface Translations {
  // Navigation
  home: string;
  products: string;
  about: string;
  payment: string;
  reviews: string;
  dashboard: string;
  admin: string;
  login: string;
  register: string;
  logout: string;
  profile: string;
  
  // Auth
  email: string;
  phone: string;
  emailOrPhone: string;
  fullName: string;
  password: string;
  confirmPassword: string;
  licenseAgreement: string;
  agreeToLicense: string;
  alreadyHaveAccount: string;
  dontHaveAccount: string;
  loginTitle: string;
  loginDesc: string;
  registerTitle: string;
  registerDesc: string;
  signUp: string;
  signIn: string;
  noAccount: string;
  hasAccount: string;
  
  // Common
  submit: string;
  cancel: string;
  save: string;
  edit: string;
  delete: string;
  loading: string;
  error: string;
  success: string;
  
  // Payment
  topUpBalance: string;
  currentBalance: string;
  amount: string;
  uploadReceipt: string;
  bankCard: string;
  paymentInstructions: string;
  paymentStatus: string;
  pending: string;
  approved: string;
  rejected: string;
  
  // Reviews
  writeReview: string;
  rating: string;
  title: string;
  content: string;
  myReviews: string;
  publicReviews: string;
  moderationStatus: string;
  
  // Footer
  documents: string;
  licenseAgreementFooter: string;
  trustDocuments: string;
  contact: string;
  copyright: string;
  
  // Hero
  heroTitle: string;
  heroSubtitle: string;
  getStarted: string;
  learnMore: string;
  
  // Status messages
  pendingVerification: string;
  verificationWithin24h: string;
  
  // Dashboard tabs
  overview: string;
  transactions: string;
  editProfile: string;
  
  // Transaction history
  transactionHistory: string;
  transactionType: string;
  date: string;
  receiptUrl: string;
  adminNote: string;
  noTransactions: string;
  
  // Profile editing
  editProfileTitle: string;
  currentPassword: string;
  newPassword: string;
  profileUpdated: string;
  
  // Toast messages
  loggedOutSuccess: string;
  loggedOutFail: string;
  authSuccess: string;
  checkTransactions: string;
}

const translations: Record<Language, Translations> = {
  ru: {
    // Navigation
    home: 'Главная',
    products: 'Товары',
    about: 'О нас',
    payment: 'Пополнение',
    reviews: 'Отзывы',
    dashboard: 'Панель',
    admin: 'Админ',
    login: 'Войти',
    register: 'Регистрация',
    logout: 'Выйти',
    profile: 'Профиль',
    
    // Auth
    email: 'Email',
    phone: 'Телефон',
    emailOrPhone: 'Email или телефон',
    fullName: 'Полное имя',
    password: 'Пароль',
    confirmPassword: 'Подтвердите пароль',
    licenseAgreement: 'Лицензионное соглашение',
    agreeToLicense: 'Я согласен с лицензионным соглашением',
    alreadyHaveAccount: 'Уже есть аккаунт?',
    dontHaveAccount: 'Нет аккаунта?',
    loginTitle: 'Вход в систему',
    loginDesc: 'Введите свои данные для входа',
    registerTitle: 'Создание аккаунта',
    registerDesc: 'Заполните форму для регистрации',
    signUp: 'Зарегистрироваться',
    signIn: 'Войти',
    noAccount: 'Нет аккаунта?',
    hasAccount: 'Уже есть аккаунт?',
    
    // Common
    submit: 'Отправить',
    cancel: 'Отмена',
    save: 'Сохранить',
    edit: 'Редактировать',
    delete: 'Удалить',
    loading: 'Загрузка...',
    error: 'Ошибка',
    success: 'Успешно',
    
    // Payment
    topUpBalance: 'Пополнить баланс',
    currentBalance: 'Текущий баланс',
    amount: 'Сумма',
    uploadReceipt: 'Загрузить чек',
    bankCard: 'Банковская карта',
    paymentInstructions: 'Переведите указанную сумму на карту и загрузите чек об оплате',
    paymentStatus: 'Статус платежа',
    pending: 'В обработке',
    approved: 'Одобрено',
    rejected: 'Отклонено',
    
    // Reviews
    writeReview: 'Написать отзыв',
    rating: 'Оценка',
    title: 'Заголовок',
    content: 'Содержание',
    myReviews: 'Мои отзывы',
    publicReviews: 'Публичные отзывы',
    moderationStatus: 'Статус модерации',
    
    // Footer
    documents: 'Документы',
    licenseAgreementFooter: 'Лицензионное соглашение',
    trustDocuments: 'Документы о честности',
    contact: 'Контакты',
    copyright: '© 2024 Starlink Platform. Все права защищены.',
    
    // Hero
    heroTitle: 'Подключение к будущему',
    heroSubtitle: 'Передовые спутниковые технологии для глобального подключения',
    getStarted: 'Начать',
    learnMore: 'Узнать больше',
    
    // Status messages
    pendingVerification: 'Ожидает проверки',
    verificationWithin24h: 'Проверка в течение 24 часов',
    
    // Dashboard tabs
    overview: 'Обзор',
    transactions: 'Транзакции',
    editProfile: 'Редактировать профиль',
    
    // Transaction history
    transactionHistory: 'История транзакций',
    transactionType: 'Тип транзакции',
    date: 'Дата',
    receiptUrl: 'Чек',
    adminNote: 'Примечание админа',
    noTransactions: 'Нет транзакций',
    
    // Profile editing
    editProfileTitle: 'Редактирование профиля',
    currentPassword: 'Текущий пароль',
    newPassword: 'Новый пароль',
    profileUpdated: 'Профиль обновлен',
    
    // Toast messages
    loggedOutSuccess: 'Выход выполнен успешно',
    loggedOutFail: 'Ошибка при выходе',
    authSuccess: 'Авторизация прошла успешно',
    checkTransactions: 'Проверить транзакции',
  },
  
  en: {
    // Navigation
    home: 'Home',
    products: 'Products',
    about: 'About',
    payment: 'Top-up',
    reviews: 'Reviews',
    dashboard: 'Dashboard',
    admin: 'Admin',
    login: 'Login',
    register: 'Register',
    logout: 'Logout',
    profile: 'Profile',
    
    // Auth
    email: 'Email',
    phone: 'Phone',
    emailOrPhone: 'Email or Phone',
    fullName: 'Full Name',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    licenseAgreement: 'License Agreement',
    agreeToLicense: 'I agree to the license agreement',
    alreadyHaveAccount: 'Already have an account?',
    dontHaveAccount: "Don't have an account?",
    loginTitle: 'Sign in to your account',
    loginDesc: 'Enter your credentials to access your account',
    registerTitle: 'Create an account',
    registerDesc: 'Fill out the form to register',
    signUp: 'Sign up',
    signIn: 'Sign in',
    noAccount: "Don't have an account?",
    hasAccount: 'Already have an account?',
    
    // Common
    submit: 'Submit',
    cancel: 'Cancel',
    save: 'Save',
    edit: 'Edit',
    delete: 'Delete',
    loading: 'Loading...',
    error: 'Error',
    success: 'Success',
    
    // Payment
    topUpBalance: 'Top Up Balance',
    currentBalance: 'Current Balance',
    amount: 'Amount',
    uploadReceipt: 'Upload Receipt',
    bankCard: 'Bank Card',
    paymentInstructions: 'Transfer the specified amount to the card and upload payment receipt',
    paymentStatus: 'Payment Status',
    pending: 'Pending',
    approved: 'Approved',
    rejected: 'Rejected',
    
    // Reviews
    writeReview: 'Write Review',
    rating: 'Rating',
    title: 'Title',
    content: 'Content',
    myReviews: 'My Reviews',
    publicReviews: 'Public Reviews',
    moderationStatus: 'Moderation Status',
    
    // Footer
    documents: 'Documents',
    licenseAgreementFooter: 'License Agreement',
    trustDocuments: 'Trust Documents',
    contact: 'Contact',
    copyright: '© 2024 Starlink Platform. All rights reserved.',
    
    // Hero
    heroTitle: 'Connect to the Future',
    heroSubtitle: 'Advanced satellite technology for global connectivity',
    getStarted: 'Get Started',
    learnMore: 'Learn More',
    
    // Status messages
    pendingVerification: 'Pending Verification',
    verificationWithin24h: 'Verification within 24 hours',
    
    // Dashboard tabs
    overview: 'Overview',
    transactions: 'Transactions',
    editProfile: 'Edit Profile',
    
    // Transaction history
    transactionHistory: 'Transaction History',
    transactionType: 'Transaction Type',
    date: 'Date',
    receiptUrl: 'Receipt',
    adminNote: 'Admin Note',
    noTransactions: 'No transactions',
    
    // Profile editing
    editProfileTitle: 'Edit Profile',
    currentPassword: 'Current Password',
    newPassword: 'New Password',
    profileUpdated: 'Profile updated',
    
    // Toast messages
    loggedOutSuccess: 'Successfully logged out',
    loggedOutFail: 'Logout failed',
    authSuccess: 'Successfully authenticated',
    checkTransactions: 'Check transactions',
  },
  
  uz: {
    // Navigation
    home: 'Bosh sahifa',
    products: 'Mahsulotlar',
    about: 'Biz haqimizda',
    payment: 'Toʻldirish',
    reviews: 'Sharhlar',
    dashboard: 'Panel',
    admin: 'Admin',
    login: 'Kirish',
    register: 'Roʻyxatdan oʻtish',
    logout: 'Chiqish',
    profile: 'Profil',
    
    // Auth
    email: 'Email',
    phone: 'Telefon',
    emailOrPhone: 'Email yoki telefon',
    fullName: 'Toʻliq ism',
    password: 'Parol',
    confirmPassword: 'Parolni tasdiqlang',
    licenseAgreement: 'Litsenziya shartnomasi',
    agreeToLicense: 'Litsenziya shartnomasiga roziman',
    alreadyHaveAccount: 'Hisobingiz bormi?',
    dontHaveAccount: 'Hisobingiz yoʻqmi?',
    loginTitle: 'Hisobingizga kirish',
    loginDesc: 'Hisobingizga kirish uchun maʻlumotlaringizni kiriting',
    registerTitle: 'Hisob yaratish',
    registerDesc: 'Roʻyxatdan oʻtish uchun formani toʻldiring',
    signUp: 'Roʻyxatdan oʻtish',
    signIn: 'Kirish',
    noAccount: 'Hisobingiz yoʻqmi?',
    hasAccount: 'Hisobingiz bormi?',
    
    // Common
    submit: 'Joʻnatish',
    cancel: 'Bekor qilish',
    save: 'Saqlash',
    edit: 'Tahrirlash',
    delete: 'Oʻchirish',
    loading: 'Yuklanmoqda...',
    error: 'Xato',
    success: 'Muvaffaqiyat',
    
    // Payment
    topUpBalance: 'Balansni toʻldirish',
    currentBalance: 'Joriy balans',
    amount: 'Miqdor',
    uploadReceipt: 'Kvitansiya yuklash',
    bankCard: 'Bank kartasi',
    paymentInstructions: 'Belgilangan summani kartaga oʻtkazing va toʻlov kvitansiyasini yuklang',
    paymentStatus: 'Toʻlov holati',
    pending: 'Kutilmoqda',
    approved: 'Tasdiqlangan',
    rejected: 'Rad etilgan',
    
    // Reviews
    writeReview: 'Sharh yozish',
    rating: 'Baho',
    title: 'Sarlavha',
    content: 'Mazmun',
    myReviews: 'Mening sharhlarim',
    publicReviews: 'Ommaviy sharhlar',
    moderationStatus: 'Moderatsiya holati',
    
    // Footer
    documents: 'Hujjatlar',
    licenseAgreementFooter: 'Litsenziya shartnomasi',
    trustDocuments: 'Ishonch hujjatlari',
    contact: 'Aloqa',
    copyright: '© 2024 Starlink Platform. Barcha huquqlar himoyalangan.',
    
    // Hero
    heroTitle: 'Kelajakka ulanish',
    heroSubtitle: 'Global ulanish uchun ilgʻor sunʼiy yoʻldosh texnologiyalari',
    getStarted: 'Boshlash',
    learnMore: 'Koʻproq bilish',
    
    // Status messages
    pendingVerification: 'Tekshirish kutilmoqda',
    verificationWithin24h: '24 soat ichida tekshirish',
    
    // Dashboard tabs
    overview: 'Umumiy koʻrinish',
    transactions: 'Tranzaksiyalar',
    editProfile: 'Profilni tahrirlash',
    
    // Transaction history
    transactionHistory: 'Tranzaksiyalar tarixi',
    transactionType: 'Tranzaksiya turi',
    date: 'Sana',
    receiptUrl: 'Kvitansiya',
    adminNote: 'Admin eslatmasi',
    noTransactions: 'Tranzaksiyalar yoʻq',
    
    // Profile editing
    editProfileTitle: 'Profilni tahrirlash',
    currentPassword: 'Joriy parol',
    newPassword: 'Yangi parol',
    profileUpdated: 'Profil yangilandi',
    
    // Toast messages
    loggedOutSuccess: 'Tizimdan muvaffaqiyatli chiqildi',
    loggedOutFail: 'Chiqishda xato',
    authSuccess: 'Autentifikatsiya muvaffaqiyatli',
    checkTransactions: 'Tranzaksiyalarni tekshirish',
  },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (language: Language) => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}

interface LanguageProviderProps {
  children: ReactNode;
}

export function LanguageProvider({ children }: LanguageProviderProps) {
  const [language, setLanguage] = useState<Language>('ru');

  const t = translations[language];

  const value: LanguageContextType = {
    language,
    setLanguage,
    t,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}