import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  ReactNode,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  User,
  Artisan,
  Product,
  Order,
  WorkingHourEntry,
  EarningRecord,
  Material,
  MaterialRequest,
  Survey,
  SurveyResponse,
  Language,
} from '../types';
import {
  initialArtisans,
  initialProducts,
  initialOrders,
  initialHours,
  initialEarnings,
  initialMaterials,
  initialMaterialRequests,
  initialSurveys,
  initialSurveyResponses,
  demoUsers,
} from '../data/mockData';
import { translations } from '../i18n/translations';

const STORAGE_KEY = '@karigari_app_state_v1';

interface PersistedState {
  language: Language;
  currentUserId: string;
  hasPassedWelcome: boolean;
  artisans: Artisan[];
  orders: Order[];
  workingHours: WorkingHourEntry[];
  earnings: EarningRecord[];
  materialRequests: MaterialRequest[];
  surveyResponses: SurveyResponse[];
}

interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface AppContextType {
  isHydrated: boolean;
  currentUser: User;
  setCurrentUser: (user: User) => void;
  availableUsers: User[];
  language: Language;
  setLanguage: (lang: Language) => void;
  t: typeof translations.en;
  hasPassedWelcome: boolean;
  setHasPassedWelcome: (val: boolean) => void;
  currentTab: 'home' | 'orders' | 'earnings' | 'hours' | 'materials' | 'surveys' | 'profile' | 'impact';
  setCurrentTab: (tab: 'home' | 'orders' | 'earnings' | 'hours' | 'materials' | 'surveys' | 'profile' | 'impact') => void;

  artisans: Artisan[];
  products: Product[];
  orders: Order[];
  workingHours: WorkingHourEntry[];
  earnings: EarningRecord[];
  materials: Material[];
  materialRequests: MaterialRequest[];
  surveys: Survey[];
  surveyResponses: SurveyResponse[];

  cityFilter: string;
  setCityFilter: (city: string) => void;
  ngoFilter: string;
  setNgoFilter: (ngo: string) => void;

  updateOrderProgress: (orderId: string, completedQty: number, proofNotes?: string, proofUrl?: string) => boolean;
  updateOrderStatus: (orderId: string, status: Order['status']) => boolean;
  logWorkingHours: (entry: Omit<WorkingHourEntry, 'id' | 'submittedAt' | 'status'>) => { success: boolean; error?: string };
  createMaterialRequest: (materialId: string, requestedQty: number, reason?: string) => boolean;
  submitSurveyAnswers: (surveyId: string, answers: Record<string, any>) => boolean;
  resetAppData: () => Promise<void>;

  toast: ToastMessage | null;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isHydrated, setIsHydrated] = useState<boolean>(false);
  const [language, setLanguage] = useState<Language>('hi');
  const [currentUser, setCurrentUser] = useState<User>(demoUsers[0]);
  const [hasPassedWelcome, setHasPassedWelcome] = useState<boolean>(false);
  const [currentTab, setCurrentTab] = useState<'home' | 'orders' | 'earnings' | 'hours' | 'materials' | 'surveys' | 'profile' | 'impact'>('home');

  const [artisans, setArtisans] = useState<Artisan[]>(initialArtisans);
  const [products] = useState<Product[]>(initialProducts);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [workingHours, setWorkingHours] = useState<WorkingHourEntry[]>(initialHours);
  const [earnings, setEarnings] = useState<EarningRecord[]>(initialEarnings);
  const [materials] = useState<Material[]>(initialMaterials);
  const [materialRequests, setMaterialRequests] = useState<MaterialRequest[]>(initialMaterialRequests);
  const [surveys] = useState<Survey[]>(initialSurveys);
  const [surveyResponses, setSurveyResponses] = useState<SurveyResponse[]>(initialSurveyResponses);

  const [cityFilter, setCityFilter] = useState<string>('all');
  const [ngoFilter, setNgoFilter] = useState<string>('all');
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const t = translations[language] || translations.hi;

  // Hydrate persisted state from AsyncStorage on launch
  useEffect(() => {
    let active = true;
    const loadState = async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!raw || !active) return;
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        if (parsed.language === 'en' || parsed.language === 'hi') {
          setLanguage(parsed.language);
        }
        if (typeof parsed.hasPassedWelcome === 'boolean') {
          setHasPassedWelcome(parsed.hasPassedWelcome);
        }
        if (parsed.currentUserId) {
          const foundUser = demoUsers.find((u) => u.id === parsed.currentUserId);
          if (foundUser) setCurrentUser(foundUser);
        }
        if (Array.isArray(parsed.artisans) && parsed.artisans.length > 0) {
          setArtisans(parsed.artisans);
        }
        if (Array.isArray(parsed.orders)) {
          setOrders(parsed.orders);
        }
        if (Array.isArray(parsed.workingHours)) {
          setWorkingHours(parsed.workingHours);
        }
        if (Array.isArray(parsed.earnings)) {
          setEarnings(parsed.earnings);
        }
        if (Array.isArray(parsed.materialRequests)) {
          setMaterialRequests(parsed.materialRequests);
        }
        if (Array.isArray(parsed.surveyResponses)) {
          setSurveyResponses(parsed.surveyResponses);
        }
      } catch {
        // Fall back safely to initial seed data if storage is unavailable or corrupted
      } finally {
        if (active) setIsHydrated(true);
      }
    };
    loadState();
    return () => {
      active = false;
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Persist user changes locally whenever state updates after hydration
  useEffect(() => {
    if (!isHydrated) return;
    const payload: PersistedState = {
      language,
      currentUserId: currentUser.id,
      hasPassedWelcome,
      artisans,
      orders,
      workingHours,
      earnings,
      materialRequests,
      surveyResponses,
    };
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload)).catch(() => {
      // Ignore write failures silently to keep UI responsive
    });
  }, [
    isHydrated,
    language,
    currentUser.id,
    hasPassedWelcome,
    artisans,
    orders,
    workingHours,
    earnings,
    materialRequests,
    surveyResponses,
  ]);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Date.now().toString();
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ id, message, type });
    toastTimerRef.current = setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3500);
  };

  const syncCompletionEarning = (
    order: Order,
    willBeCompleted: boolean
  ): { allowed: boolean } => {
    const existingForOrder = earnings.filter((e) => e.orderId === order.id);

    if (willBeCompleted && order.status !== 'completed') {
      // Guard against duplicate earning records for the same order
      if (existingForOrder.length === 0) {
        const earnedAmount = order.assignedQty * order.pieceRate;
        const newEarning: EarningRecord = {
          id: `earn-${Date.now()}`,
          artisanId: order.artisanId,
          artisanName: order.artisanName,
          orderId: order.id,
          orderNumber: order.orderNumber,
          type: 'piece_rate',
          amount: earnedAmount,
          status: 'calculated',
          description: `${order.assignedQty} × ${order.productName} (Piece-rate @ ₹${order.pieceRate})`,
          hindiDescription: `${order.assignedQty} × ${order.productHindiName} (प्रति नग ₹${order.pieceRate})`,
          date: new Date().toISOString().split('T')[0],
        };
        setEarnings((prev) => [newEarning, ...prev]);

        setArtisans((prev) =>
          prev.map((a) =>
            a.id === order.artisanId
              ? { ...a, totalCompletedOrders: a.totalCompletedOrders + 1 }
              : a
          )
        );
      }
      return { allowed: true };
    }

    if (!willBeCompleted && order.status === 'completed') {
      // Paid orders cannot be reverted
      const hasPaid = existingForOrder.some((e) => e.status === 'paid');
      if (hasPaid) {
        showToast(
          language === 'hi'
            ? 'भुगतान किया गया ऑर्डर बदला नहीं जा सकता'
            : 'Paid orders cannot be reverted',
          'error'
        );
        return { allowed: false };
      }
      // Remove unpaid auto-calculated earning so re-completing won't duplicate it
      if (existingForOrder.length > 0) {
        setEarnings((prev) => prev.filter((e) => e.orderId !== order.id));
        setArtisans((prev) =>
          prev.map((a) =>
            a.id === order.artisanId
              ? { ...a, totalCompletedOrders: Math.max(0, a.totalCompletedOrders - 1) }
              : a
          )
        );
      }
    }

    return { allowed: true };
  };

  const updateOrderProgress = (
    orderId: string,
    completedQty: number,
    proofNotes?: string,
    proofUrl?: string
  ): boolean => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return false;

    if (!Number.isFinite(completedQty) || completedQty < 0 || completedQty > order.assignedQty) {
      showToast(language === 'hi' ? 'संख्या मान्य नहीं है' : 'Invalid quantity', 'error');
      return false;
    }

    const isFullyCompleted = completedQty === order.assignedQty;
    const newStatus: Order['status'] = isFullyCompleted
      ? 'completed'
      : completedQty > 0
      ? 'in_progress'
      : 'not_started';

    const sync = syncCompletionEarning(order, isFullyCompleted);
    if (!sync.allowed) return false;

    setOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          return {
            ...o,
            completedQty,
            status: newStatus,
            proofNotes: proofNotes !== undefined ? proofNotes : o.proofNotes,
            proofUrl: proofUrl !== undefined ? proofUrl : o.proofUrl,
            completedAt: isFullyCompleted ? new Date().toISOString().split('T')[0] : undefined,
          };
        }
        return o;
      })
    );

    showToast(
      isFullyCompleted
        ? language === 'hi' ? 'ऑर्डर पूरा हुआ! बधाई।' : 'Order marked complete!'
        : language === 'hi' ? 'प्रगति अपडेट की गई' : 'Progress updated',
      'success'
    );
    return true;
  };

  const updateOrderStatus = (orderId: string, newStatus: Order['status']): boolean => {
    const order = orders.find((o) => o.id === orderId);
    if (!order || order.status === newStatus) return true;

    const sync = syncCompletionEarning(order, newStatus === 'completed');
    if (!sync.allowed) return false;

    let targetQty = order.completedQty;
    if (newStatus === 'completed') {
      targetQty = order.assignedQty;
    } else if (newStatus === 'not_started') {
      targetQty = 0;
    } else if (newStatus === 'in_progress') {
      if (targetQty === 0) targetQty = 1;
      else if (targetQty >= order.assignedQty) targetQty = Math.max(1, order.assignedQty - 1);
    }

    setOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          return {
            ...o,
            status: newStatus,
            completedQty: targetQty,
            completedAt: newStatus === 'completed' ? new Date().toISOString().split('T')[0] : undefined,
          };
        }
        return o;
      })
    );

    const messages = {
      not_started: language === 'hi' ? 'ऑर्डर "शुरू नहीं हुआ" चिह्नित किया गया' : 'Order marked as Not Started',
      in_progress: language === 'hi' ? 'ऑर्डर "प्रगति पर" चिह्नित किया गया' : 'Order marked as In Progress',
      completed: language === 'hi' ? 'ऑर्डर पूरा हुआ! बधाई।' : 'Order completed!',
    };
    showToast(messages[newStatus], 'success');
    return true;
  };

  const logWorkingHours = (entry: Omit<WorkingHourEntry, 'id' | 'submittedAt' | 'status'>) => {
    if (!Number.isFinite(entry.durationHours) || entry.durationHours <= 0 || entry.durationHours > 24) {
      const error =
        language === 'hi'
          ? 'समय 0 से 24 घंटे के बीच होना चाहिए'
          : 'Hours must be between 0 and 24';
      showToast(error, 'error');
      return { success: false, error };
    }

    const newEntry: WorkingHourEntry = {
      ...entry,
      id: `hr-${Date.now()}`,
      submittedAt: new Date().toISOString(),
      status: 'submitted',
    };

    setWorkingHours((prev) => [newEntry, ...prev]);

    setArtisans((prev) =>
      prev.map((a) =>
        a.id === entry.artisanId
          ? { ...a, recordedHours: a.recordedHours + entry.durationHours }
          : a
      )
    );

    showToast(
      language === 'hi'
        ? `${entry.durationHours} घंटे का कार्य दर्ज हुआ`
        : `Logged ${entry.durationHours} hours (pending review)`,
      'success'
    );
    return { success: true };
  };

  const createMaterialRequest = (
    materialId: string,
    requestedQty: number,
    reason?: string
  ): boolean => {
    const mat = materials.find((m) => m.id === materialId);
    if (!mat) {
      showToast(
        language === 'hi' ? 'कृपया सामग्री चुनें' : 'Please select a material',
        'error'
      );
      return false;
    }

    if (!Number.isFinite(requestedQty) || requestedQty <= 0) {
      showToast(
        language === 'hi'
          ? 'मात्रा 0 से अधिक होनी चाहिए'
          : 'Requested quantity must be greater than 0',
        'error'
      );
      return false;
    }

    const newReq: MaterialRequest = {
      id: `req-${Date.now()}`,
      artisanId: currentUser.artisanId || 'art-1',
      artisanName: currentUser.name,
      materialId: mat.id,
      materialName: mat.name,
      requestedQty,
      unit: mat.unit,
      reason: reason?.trim() || 'Required for handicraft order batch',
      status: 'pending',
      requestDate: new Date().toISOString().split('T')[0],
    };

    setMaterialRequests((prev) => [newReq, ...prev]);
    showToast(
      language === 'hi'
        ? `सामग्री मांग दर्ज हुई: ${requestedQty} ${mat.unit}`
        : `Requested ${requestedQty} ${mat.unit} of ${mat.name}`,
      'success'
    );
    return true;
  };

  const submitSurveyAnswers = (surveyId: string, answers: Record<string, any>): boolean => {
    const survey = surveys.find((s) => s.id === surveyId);
    if (!survey) return false;

    const missingCount = survey.questions.filter((q) => {
      if (!q.required) return false;
      const val = answers[q.id];
      return val === undefined || val === null || val === '';
    }).length;

    if (missingCount > 0) {
      showToast(
        language === 'hi'
          ? `कृपया सभी आवश्यक प्रश्नों के उत्तर दें (${missingCount} शेष)`
          : `Please answer all required questions (${missingCount} remaining)`,
        'error'
      );
      return false;
    }

    const newResponse: SurveyResponse = {
      id: `resp-${Date.now()}`,
      surveyId,
      artisanId: currentUser.artisanId || 'art-1',
      artisanName: currentUser.name,
      answers,
      submittedAt: new Date().toISOString(),
    };

    setSurveyResponses((prev) => [newResponse, ...prev]);
    showToast(
      language === 'hi' ? 'सर्वेक्षण सफलतापूर्वक जमा हुआ! धन्यवाद।' : 'Survey submitted! Thank you.',
      'success'
    );
    return true;
  };

  const resetAppData = async () => {
    setArtisans(initialArtisans);
    setOrders(initialOrders);
    setWorkingHours(initialHours);
    setEarnings(initialEarnings);
    setMaterialRequests(initialMaterialRequests);
    setSurveyResponses(initialSurveyResponses);
    setCityFilter('all');
    setNgoFilter('all');
    setCurrentTab('home');
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore cleanup error
    }
    showToast(
      language === 'hi' ? 'डेटा सफलतापूर्वक रीसेट किया गया' : 'Saved app data reset to defaults',
      'info'
    );
  };

  return (
    <AppContext.Provider
      value={{
        isHydrated,
        currentUser,
        setCurrentUser,
        availableUsers: demoUsers,
        language,
        setLanguage,
        t,
        hasPassedWelcome,
        setHasPassedWelcome,
        currentTab,
        setCurrentTab,
        artisans,
        products,
        orders,
        workingHours,
        earnings,
        materials,
        materialRequests,
        surveys,
        surveyResponses,
        cityFilter,
        setCityFilter,
        ngoFilter,
        setNgoFilter,
        updateOrderProgress,
        updateOrderStatus,
        logWorkingHours,
        createMaterialRequest,
        submitSurveyAnswers,
        resetAppData,
        toast,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
