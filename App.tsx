
import React, { useState, useEffect, useCallback } from 'react';
import { TrainingStep, InvoiceState, Feedback, Evaluation } from './types';
import OdooMock from './components/OdooMock';
import { getTutorFeedback, getFinalEvaluation, getManagerBriefing } from './services/geminiService';
import { Bot, Sparkles, Send, BrainCircuit, RefreshCcw, ShieldCheck, CheckCircle, Coffee, UserCheck, MessageSquare, X, Volume2, VolumeX } from 'lucide-react';

const App: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<TrainingStep>(TrainingStep.IDLE);
  const [activeModule, setActiveModule] = useState<'sales' | 'inventory' | 'accounting' | 'none'>('none');
  const [errorCount, setErrorCount] = useState(0);
  const [evaluation, setEvaluation] = useState<Evaluation>();
  const [startTime] = useState(Date.now());
  const [showBriefing, setShowBriefing] = useState(true);
  const [managerBriefing, setManagerBriefing] = useState("");
  const [isAiPanelOpen, setIsAiPanelOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(true); 
  
  const [invoice, setInvoice] = useState<InvoiceState>({
    customer: '',
    date: new Date().toISOString().split('T')[0],
    items: [
      { id: '1', name: 'خدمات استشارية', quantity: 1, price: 500, tax: 0 }
    ],
    isConfirmed: false,
    status: 'draft'
  });
  
  const [feedback, setFeedback] = useState<Feedback>({
    text: "في انتظار توجيهات الرئيس المباشر...",
    type: 'intro',
    role: 'supervisor'
  });
  const [isLoading, setIsLoading] = useState(false);

  const speakText = (text: string) => {
    if (isMuted) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ar-SA';
    utterance.rate = 0.9;
    utterance.pitch = 1;
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    const initBriefing = async () => {
      setIsLoading(true);
      const briefing = await getManagerBriefing("إنشاء فاتورة مبيعات وتسويتها");
      setManagerBriefing(briefing);
      setFeedback({ text: briefing, type: 'manager', role: 'supervisor' });
      setIsLoading(false);
    };
    initBriefing();
  }, []);

  const startMission = () => {
    setShowBriefing(false);
    setCurrentStep(TrainingStep.NAVIGATE_TO_INVOICES);
    handleTutorResponse(TrainingStep.NAVIGATE_TO_INVOICES, "بدأنا المهمة بعد الإحاطة");
  };

  const handleTutorResponse = async (step: TrainingStep, action: string, error?: string) => {
    setIsLoading(true);
    const text = await getTutorFeedback(step, action, error);
    setFeedback({
      text,
      type: error ? 'error' : (step === TrainingStep.COMPLETED ? 'success' : 'hint'),
      role: 'tutor'
    });
    setIsLoading(false);
    if (error) setIsAiPanelOpen(true);
  };

  const onAction = useCallback(async (actionType: string, payload?: any) => {
    if (currentStep === TrainingStep.COMPLETED) return;

    if (actionType === 'NAVIGATE') {
      const target = payload as 'sales' | 'accounting' | 'inventory' | 'none';
      setActiveModule(target === 'inventory' ? 'sales' : target);
      handleTutorResponse(currentStep, `انتقلنا إلى ${target}`);
    }

    if (actionType === 'CREATE_BTN_CLICKED') {
      setCurrentStep(TrainingStep.ADD_CUSTOMER);
      handleTutorResponse(TrainingStep.ADD_CUSTOMER, "نقرنا على إنشاء فاتورة");
    }

    if (actionType === 'SELECT_CUSTOMER') {
      setInvoice(prev => ({ ...prev, customer: payload }));
      if (payload === 'شركة الابتكار') {
        setErrorCount(prev => prev + 1);
        handleTutorResponse(currentStep, "اخترنا عميلاً بدون رقم ضريبي", "خطأ في بيانات العميل");
      } else {
        handleTutorResponse(currentStep, "اخترنا عميلاً مسجلاً");
      }
    }

    if (actionType === 'SET_DATE') {
      setInvoice(prev => ({ ...prev, date: payload }));
    }

    if (actionType === 'ADD_ITEM_BTN') {
      const newItem = { id: Date.now().toString(), name: 'صنف جديد', quantity: 1, price: 0, tax: 0 };
      setInvoice(prev => ({ ...prev, items: [...prev.items, newItem] }));
      handleTutorResponse(currentStep, "أضفنا سطر فاتورة جديد");
    }

    if (actionType === 'UPDATE_PRICE') {
      const newItems = invoice.items.map(item => item.id === payload.id ? { ...item, price: payload.val } : item);
      setInvoice(prev => ({ ...prev, items: newItems }));
      
      if (payload.val === 5000) {
        handleTutorResponse(currentStep, "قمنا بتصحيح مبلغ القيد", "توازن القيد تحقق");
        setCurrentStep(TrainingStep.REVIEW_ACCOUNTING);
      } else if (payload.val < 5000) {
        setErrorCount(prev => prev + 1);
      }
    }

    if (actionType === 'UPDATE_QTY') {
      setInvoice(prev => ({
        ...prev,
        items: prev.items.map(item => item.id === payload.id ? { ...item, quantity: payload.val } : item)
      }));
    }

    if (actionType === 'TOGGLE_TAX') {
      setInvoice(prev => ({
        ...prev,
        items: prev.items.map(item => item.id === payload.id ? { ...item, tax: payload.val ? 15 : 0 } : item)
      }));
    }

    if (actionType === 'CONFIRM_BTN_CLICKED') {
      const totalPrice = invoice.items.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);
      
      if (totalPrice < 5000) {
        setErrorCount(prev => prev + 1);
        handleTutorResponse(currentStep, "حاولنا التأكيد برقم غير متوازن", errorCount === 0 ? "تنبيه التوازن الأول" : "تنبيه التوازن الثاني");
        return;
      }

      if (!invoice.customer || invoice.customer === 'شركة الابتكار') {
        setErrorCount(prev => prev + 1);
        handleTutorResponse(currentStep, "حاولنا التأكيد ببيانات ناقصة", "خطأ في بيانات العميل");
        return;
      }

      setIsLoading(true);
      const timeSpent = Math.floor((Date.now() - startTime) / 1000);
      const finalEval = await getFinalEvaluation(errorCount, timeSpent);
      
      setEvaluation(finalEval);
      setInvoice(prev => ({ ...prev, status: 'posted' }));
      setCurrentStep(TrainingStep.COMPLETED);
      setFeedback({
        text: finalEval?.summary || "أحسنت! لقد أتممت المهمة بنجاح.",
        type: 'success',
        role: 'supervisor'
      });
      setIsLoading(false);
      setIsAiPanelOpen(false);
    }
  }, [currentStep, invoice, errorCount, startTime]);

  return (
    <div className="min-h-screen flex flex-col font-sans bg-[#f8fafc] text-right" dir="rtl">
      {/* Manager Briefing Overlay */}
      {showBriefing && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col animate-in fade-in zoom-in duration-300">
            <div className="bg-[#714B67] p-6 md:p-8 text-white flex flex-col md:flex-row items-center gap-4 md:gap-6 text-center md:text-right">
              <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-md shrink-0">
                <Coffee size={32} />
              </div>
              <div>
                <h2 className="text-xl md:text-2xl font-black">الإحاطة الصباحية</h2>
                <p className="opacity-80 text-[10px] md:text-xs font-bold uppercase tracking-widest mt-1">الرئيس المباشر / فريق المحاسبة</p>
              </div>
            </div>
            <div className="p-6 md:p-8">
              <div className="bg-gray-50 rounded-2xl p-5 md:p-6 border-2 border-gray-100 mb-6 md:mb-8 leading-relaxed text-gray-700 font-medium whitespace-pre-line text-sm md:text-base max-h-[40vh] overflow-y-auto">
                {isLoading ? (
                  <div className="flex gap-2 py-4 justify-center">
                    <div className="w-2 h-2 bg-[#714B67] rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
                    <div className="w-2 h-2 bg-[#714B67] rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    <div className="w-2 h-2 bg-[#714B67] rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                  </div>
                ) : managerBriefing}
              </div>
              <button 
                onClick={startMission}
                className="w-full bg-[#714B67] text-white py-4 rounded-2xl font-black shadow-lg shadow-purple-100 hover:bg-[#5a3c52] transition-all flex items-center justify-center gap-3 active:scale-[0.98]"
              >
                <UserCheck size={20} />
                أنا جاهز للبدء يا مدير!
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="bg-white border-b px-4 md:px-6 py-3 flex items-center justify-between shadow-sm z-10 shrink-0 sticky top-0">
        <div className="flex items-center gap-3">
          <div className="bg-[#714B67] p-2 rounded-xl text-white shadow-inner">
            <BrainCircuit size={20} />
          </div>
          <div>
            <h1 className="text-lg md:text-xl font-black text-[#714B67] leading-none">تمرس</h1>
            <p className="text-[8px] md:text-[10px] text-gray-400 font-bold uppercase tracking-tight mt-1 hidden xs:block">مكتب المحاسبة الافتراضي</p>
          </div>
        </div>

        <div className="hidden md:flex flex-1 max-w-md mx-6 items-center gap-3">
          <span className="text-[10px] font-bold text-gray-400 whitespace-nowrap">التقدم</span>
          <div className="flex-1 bg-gray-100 h-1.5 rounded-full overflow-hidden flex">
            <div 
              className="bg-[#714B67] h-full transition-all duration-700 ease-out shadow-sm" 
              style={{ width: `${(Object.values(TrainingStep).indexOf(currentStep) / (Object.values(TrainingStep).length - 1)) * 100}%` }}
            ></div>
          </div>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
           <button 
             onClick={() => {
               setIsMuted(!isMuted);
               if (!isMuted) window.speechSynthesis.cancel();
             }} 
             className={`p-2 rounded-lg transition-all active:scale-90 ${isMuted ? 'text-gray-400 bg-gray-50' : 'text-[#714B67] bg-purple-50'}`}
             title={isMuted ? "تفعيل الصوت" : "كتم الصوت"}
           >
             {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
           </button>
           
           <button onClick={() => window.location.reload()} className="p-2 text-gray-400 hover:text-[#714B67] hover:bg-purple-50 rounded-lg transition-all active:scale-90">
             <RefreshCcw size={18} />
           </button>
           <div className="flex items-center text-[10px] md:text-xs font-bold text-[#714B67] bg-purple-50 px-3 md:px-4 py-1.5 md:py-2 rounded-xl border border-purple-100">
             <ShieldCheck size={14} className="ml-1.5" />
             <span className="hidden sm:inline">نظام المتابعة الإدارية</span>
             <span className="sm:hidden">إداري</span>
           </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
        <div className="flex-1 p-3 md:p-6 flex flex-col overflow-hidden bg-[#f0f0f0]">
          <OdooMock 
            currentStep={currentStep} 
            onAction={onAction} 
            invoiceState={invoice} 
            activeModule={activeModule}
            evaluation={evaluation}
          />
        </div>

        <aside className={`
          fixed inset-0 z-50 transition-transform duration-300 transform md:relative md:inset-auto md:translate-x-0
          ${isAiPanelOpen ? 'translate-x-0' : 'translate-x-full md:translate-x-0'}
          w-full md:w-80 lg:w-[400px] bg-white md:border-r shadow-2xl flex flex-col shrink-0
        `}>
          <div className="p-4 border-b flex items-center justify-between md:hidden bg-[#714B67] text-white">
            <div className="flex items-center gap-3">
              <Bot size={24} />
              <span className="font-bold">مساعد تمرس الذكي</span>
            </div>
            <button onClick={() => setIsAiPanelOpen(false)} className="p-1 hover:bg-white/20 rounded">
              <X size={24} />
            </button>
          </div>

          <div className="p-6 border-b bg-gradient-to-l from-purple-50 to-white hidden md:flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-2xl bg-[#714B67] flex items-center justify-center text-white shadow-lg relative">
                <Bot size={24} />
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></span>
              </div>
              <div>
                <h3 className="font-black text-gray-800 text-sm lg:text-lg leading-tight">الرئيس المباشر</h3>
                <span className="text-[10px] text-gray-400 font-bold uppercase block">قائد فريق المحاسبة</span>
              </div>
            </div>
            <Sparkles className="text-yellow-400 animate-pulse" size={20} />
          </div>

          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 md:space-y-8">
            <div className={`p-4 md:p-5 rounded-2xl relative transition-all duration-500 border-2 ${
              feedback.type === 'error' ? 'bg-red-50 text-red-900 border-red-200 animate-shake' : 
              feedback.type === 'success' || feedback.type === 'manager' ? 'bg-green-50 text-green-900 border-green-200' : 
              'bg-blue-50 text-blue-900 border-blue-200'
            } shadow-sm group hover:shadow-md`}>
              <div className="text-sm leading-relaxed font-medium">
                {isLoading ? (
                  <div className="flex space-x-1 items-center justify-center py-4">
                    <div className="w-2.5 h-2.5 bg-[#714B67]/40 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
                    <div className="w-2.5 h-2.5 bg-[#714B67]/60 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    <div className="w-2.5 h-2.5 bg-[#714B67] rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <span className="text-lg opacity-30">"</span>
                    <p className="whitespace-pre-line flex-1 text-sm md:text-base">{feedback.text}</p>
                    <span className="text-lg opacity-30 self-end">"</span>
                  </div>
                )}
              </div>
              {!isLoading && (
                <button 
                  onClick={() => {
                    setIsMuted(false);
                    speakText(feedback.text);
                  }}
                  className="absolute -bottom-2 -left-2 bg-white p-1.5 rounded-full shadow-md border border-gray-100 text-[#714B67] hover:scale-110 transition-transform"
                  title="استمع للتوجيه"
                >
                  <Volume2 size={14} />
                </button>
              )}
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between px-2">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">سير العمل اليومي</p>
                <span className="text-[10px] text-purple-600 font-bold">{Math.round((Object.values(TrainingStep).indexOf(currentStep) / 7) * 100)}%</span>
              </div>
              <div className="grid grid-cols-1 gap-2.5">
                {[
                  { key: TrainingStep.NAVIGATE_TO_INVOICES, label: 'فتح سجل الفواتير' },
                  { key: TrainingStep.ADD_CUSTOMER, label: 'مراجعة بيانات العميل' },
                  { key: TrainingStep.ADD_ITEMS, label: 'التدقيق في قيود اليومية' },
                  { key: TrainingStep.REVIEW_ACCOUNTING, label: 'موازنة المدين والدائن' },
                  { key: TrainingStep.POST_JOURNAL, label: 'ترحيل السجل المالي' },
                ].map((step, idx) => {
                  const isPast = Object.values(TrainingStep).indexOf(currentStep) > Object.values(TrainingStep).indexOf(step.key);
                  const isActive = currentStep === step.key;
                  return (
                    <div key={step.key} className={`flex items-center p-3 rounded-xl border-2 transition-all duration-300 ${
                      isActive ? 'bg-white border-[#714B67] shadow-lg transform translate-x-1 md:translate-x-0 md:-translate-x-1' : 
                      isPast ? 'bg-green-50 border-green-100 opacity-60' : 'bg-gray-50 border-transparent opacity-40'
                    }`}>
                      <div className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-bold shrink-0 ${
                        isActive ? 'bg-[#714B67] text-white' : 
                        isPast ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-500'
                      }`}>
                        {isPast ? <CheckCircle size={14} /> : idx + 1}
                      </div>
                      <span className={`mr-3 text-xs font-bold ${isActive ? 'text-gray-800' : 'text-gray-500'}`}>
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="p-4 md:p-6 border-t bg-gray-50 mt-auto shrink-0 pb-20 md:pb-6">
            <div className="flex items-center bg-white border-2 border-gray-100 rounded-2xl px-4 py-2 shadow-sm focus-within:border-[#714B67] transition-all">
              <input type="text" placeholder="تحدث مع مديرك..." className="flex-1 bg-transparent outline-none text-sm text-gray-700 py-2" />
              <button className="text-[#714B67] p-2 hover:bg-purple-50 rounded-xl transition-all">
                <Send size={18} />
              </button>
            </div>
          </div>
        </aside>

        <button 
          onClick={() => setIsAiPanelOpen(true)}
          className={`
            fixed bottom-6 left-6 z-40 md:hidden bg-[#714B67] text-white p-4 rounded-full shadow-2xl transition-all active:scale-90
            ${isAiPanelOpen ? 'scale-0' : 'scale-100'}
          `}
        >
          <div className="relative">
            <MessageSquare size={28} />
            {feedback.type === 'error' && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 border-2 border-white rounded-full animate-ping"></span>
            )}
          </div>
        </button>
      </main>
      
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-4px); }
          75% { transform: translateX(4px); }
        }
        .animate-shake { animation: shake 0.3s cubic-bezier(.36,.07,.19,.97) both; }
        @media (max-width: 400px) { .xs\\:block { display: none; } }
      `}</style>
    </div>
  );
};

export default App;
