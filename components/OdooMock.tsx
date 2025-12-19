
import React from 'react';
import { LayoutGrid, ShoppingCart, Users, Settings, FileText, Plus, CheckCircle, AlertTriangle, ArrowRightLeft, Trophy, Target, Lightbulb, TrendingUp, Briefcase, Award, Star } from 'lucide-react';
import { TrainingStep, InvoiceState, Evaluation } from '../types';

interface OdooMockProps {
  currentStep: TrainingStep;
  onAction: (actionType: string, payload?: any) => void;
  invoiceState: InvoiceState;
  activeModule: 'sales' | 'inventory' | 'accounting' | 'none';
  evaluation?: Evaluation;
}

const OdooMock: React.FC<OdooMockProps> = ({ currentStep, onAction, invoiceState, activeModule, evaluation }) => {
  const isDraft = invoiceState.status === 'draft';

  return (
    <div className="flex h-full bg-[#f0f0f0] overflow-hidden rounded-xl md:rounded-2xl shadow-xl border border-gray-200 flex-col md:flex-row">
      <div className="order-2 md:order-1 w-full md:w-16 lg:w-56 bg-[#714B67] flex md:flex-col items-center justify-around md:justify-start py-2 md:py-6 text-white shrink-0">
        <div className="mb-0 md:mb-8 p-2 bg-white/10 rounded-lg hidden md:block">
          <LayoutGrid size={24} />
        </div>
        
        <nav className="flex md:flex-col w-full px-2 space-x-1 md:space-x-0 md:space-y-2 justify-around md:justify-start">
          {[
            { id: 'sales', label: 'المبيعات', icon: ShoppingCart },
            { id: 'accounting', label: 'المحاسبة', icon: FileText },
            { id: 'customers', label: 'العملاء', icon: Users }
          ].map((item) => (
            <button 
              key={item.id}
              onClick={() => item.id !== 'customers' && onAction('NAVIGATE', item.id)}
              className={`flex items-center md:space-x-3 p-3 rounded-xl transition-all md:w-full group ${activeModule === item.id ? 'bg-white/20' : 'hover:bg-white/10'}`}
            >
              <item.icon size={22} className="md:ml-2" />
              <span className="hidden lg:block text-sm font-medium">{item.label}</span>
              <span className="hidden md:group-hover:block lg:group-hover:hidden absolute right-16 bg-gray-800 text-white text-[10px] py-1 px-2 rounded z-50 whitespace-nowrap">
                {item.label}
              </span>
            </button>
          ))}
        </nav>
      </div>

      <div className="order-1 md:order-2 flex-1 flex flex-col overflow-hidden bg-white">
        <div className="h-10 md:h-12 bg-white border-b flex items-center justify-between px-4 md:px-6 shrink-0">
          <div className="flex items-center text-[10px] md:text-sm">
             <span className="font-bold text-[#714B67]">Odoo</span>
             <span className="text-gray-300 mx-2">/</span>
             <span className="text-gray-600 font-medium">الفواتير</span>
             {invoiceState.status && (
               <span className={`mr-2 md:mr-4 px-2 py-0.5 rounded text-[8px] md:text-[10px] font-bold uppercase ${invoiceState.status === 'draft' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                 {invoiceState.status === 'draft' ? 'مسودة' : 'مرحلة'}
               </span>
             )}
          </div>
          <div className="flex items-center gap-3">
            <Settings size={16} className="text-gray-400 hidden sm:block" />
            <div className="w-7 h-7 rounded-full bg-purple-100 border border-purple-200 flex items-center justify-center text-[10px] font-bold text-[#714B67]">MT</div>
          </div>
        </div>

        <div className="flex-1 p-4 md:p-6 overflow-y-auto">
          {activeModule === 'none' && (
            <div className="h-full flex flex-col items-center justify-center">
              <div className="grid grid-cols-2 gap-4 md:gap-8 w-full max-w-2xl">
                {[
                  { id: 'sales', name: 'المبيعات', icon: ShoppingCart, color: 'bg-blue-500' },
                  { id: 'accounting', name: 'المحاسبة', icon: FileText, color: 'bg-purple-500' },
                ].map((mod) => (
                  <button 
                    key={mod.id}
                    onClick={() => onAction('NAVIGATE', mod.id)}
                    className="flex flex-col items-center p-6 md:p-10 bg-gray-50 rounded-2xl md:rounded-3xl shadow-sm hover:shadow-md transition-all border-2 border-transparent hover:border-[#714B67]/20 group"
                  >
                    <div className={`${mod.color} p-4 md:p-6 rounded-2xl text-white mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
                      <mod.icon size={32} />
                    </div>
                    <span className="text-gray-700 font-bold md:text-lg">{mod.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeModule === 'sales' && currentStep === TrainingStep.NAVIGATE_TO_INVOICES && (
             <div className="bg-white rounded-xl">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                  <h1 className="text-xl md:text-2xl font-black text-gray-800">فواتير العملاء</h1>
                  <button 
                    onClick={() => onAction('CREATE_BTN_CLICKED')}
                    className="w-full sm:w-auto bg-[#714B67] hover:bg-[#5a3c52] text-white px-6 py-3 rounded-xl flex items-center justify-center font-bold shadow-lg transition-all active:scale-95"
                  >
                    <Plus size={20} className="ml-2" />
                    إنشاء فاتورة جديدة
                  </button>
                </div>
                <div className="border-2 border-dashed border-gray-200 rounded-2xl py-12 text-center">
                   <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                      <FileText className="text-gray-300" size={32} />
                   </div>
                   <p className="text-gray-400 font-medium">لا توجد فواتير حالية. ابدأ رحلتنا المهنية الآن!</p>
                </div>
             </div>
          )}

          {activeModule === 'sales' && currentStep !== TrainingStep.NAVIGATE_TO_INVOICES && currentStep !== TrainingStep.COMPLETED && (
            <div className="bg-white rounded-xl max-w-4xl mx-auto">
               <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 border-b pb-6">
                  <div>
                    <h2 className="text-xl md:text-2xl font-black text-gray-800 leading-none">تفاصيل الفاتورة</h2>
                    <span className="text-[10px] md:text-xs text-gray-400 font-bold mt-2 block tracking-widest">INV/2024/0001</span>
                  </div>
                  <div className="flex gap-2 w-full md:w-auto">
                    {isDraft ? (
                      <button 
                        onClick={() => onAction('CONFIRM_BTN_CLICKED')}
                        className="flex-1 md:flex-none bg-[#714B67] text-white px-6 py-3 rounded-xl font-black shadow-lg hover:bg-[#5a3c52] transition-all flex items-center justify-center"
                      >
                        <ArrowRightLeft size={18} className="ml-2" />
                        تأكيد وترحيل
                      </button>
                    ) : (
                      <div className="flex-1 md:flex-none bg-green-50 text-green-600 px-6 py-3 rounded-xl font-black flex items-center justify-center border border-green-200">
                        <CheckCircle size={18} className="ml-2" />
                        تم الترحيل
                      </div>
                    )}
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  <div className="space-y-4">
                    <div className="relative group">
                      <label className="block text-xs font-black text-gray-400 uppercase mb-1 mr-1">العميل</label>
                      <select 
                        className={`w-full p-3 border-2 rounded-xl bg-gray-50 outline-none focus:border-[#714B67] transition-all appearance-none font-bold text-gray-700 ${!invoiceState.customer && currentStep === TrainingStep.REVIEW_ACCOUNTING ? 'border-red-300 animate-pulse' : 'border-gray-100'}`}
                        value={invoiceState.customer}
                        onChange={(e) => onAction('SELECT_CUSTOMER', e.target.value)}
                      >
                        <option value="">اختر عميلاً للبدء...</option>
                        <option value="شركة الابتكار">شركة الابتكار (نقص بيانات)</option>
                        <option value="مؤسسة التقنية">مؤسسة التقنية (بيانات مكتملة)</option>
                      </select>
                    </div>
                    <div className="relative">
                      <label className="block text-xs font-black text-gray-400 uppercase mb-1 mr-1">تاريخ العملية</label>
                      <input 
                        type="date" 
                        className="w-full p-3 border-2 border-gray-100 rounded-xl bg-gray-50 font-bold text-gray-700 outline-none focus:border-[#714B67]"
                        value={invoiceState.date}
                        onChange={(e) => onAction('SET_DATE', e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="bg-[#714B67]/5 p-5 rounded-2xl border border-[#714B67]/10">
                     <h4 className="text-[10px] font-black text-[#714B67] mb-3 uppercase tracking-widest">توجيه الدفتر العام</h4>
                     <div className="space-y-3">
                        <div className="flex justify-between items-center text-xs">
                           <span className="text-gray-500 font-medium">حساب المبيعات:</span>
                           <span className="text-[#714B67] font-bold">400000 المنتجات</span>
                        </div>
                        <div className="flex justify-between items-center text-xs">
                           <span className="text-gray-500 font-medium">حساب العملاء:</span>
                           <span className="text-[#714B67] font-bold">121000 المدينين</span>
                        </div>
                     </div>
                  </div>
               </div>

               <div className="mb-8 overflow-hidden rounded-2xl border border-gray-100 shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full text-right min-w-[600px]">
                      <thead>
                        <tr className="bg-gray-50 border-b border-gray-100">
                          <th className="p-4 text-xs font-black text-gray-400 uppercase">الصنف</th>
                          <th className="p-4 text-xs font-black text-gray-400 uppercase text-center w-24">الكمية</th>
                          <th className="p-4 text-xs font-black text-gray-400 uppercase text-center w-32">السعر</th>
                          <th className="p-4 text-xs font-black text-gray-400 uppercase text-center w-20">الضريبة</th>
                          <th className="p-4 text-xs font-black text-gray-400 uppercase text-left">المجموع</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {invoiceState.items.map((item) => (
                          <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                            <td className="p-4 font-bold text-gray-700">{item.name}</td>
                            <td className="p-4">
                              <input 
                                type="number" 
                                className="w-full p-2 border border-gray-200 rounded-lg text-center font-bold focus:border-[#714B67] outline-none" 
                                value={item.quantity}
                                onChange={(e) => onAction('UPDATE_QTY', { id: item.id, val: parseFloat(e.target.value) || 0 })}
                              />
                            </td>
                            <td className="p-4">
                              <div className="flex items-center gap-2">
                                <input 
                                  type="number" 
                                  step="0.01"
                                  className="w-full p-2 border border-gray-200 rounded-lg text-center font-bold focus:border-[#714B67] outline-none" 
                                  value={item.price}
                                  onChange={(e) => onAction('UPDATE_PRICE', { id: item.id, val: parseFloat(e.target.value) || 0 })}
                                />
                                <span className="text-[10px] text-gray-400 font-bold shrink-0">ر.س</span>
                              </div>
                            </td>
                            <td className="p-4 text-center">
                              <input 
                                type="checkbox" 
                                className="w-5 h-5 accent-[#714B67] cursor-pointer"
                                checked={item.tax > 0}
                                onChange={(e) => onAction('TOGGLE_TAX', { id: item.id, val: e.target.checked })}
                              />
                            </td>
                            <td className="p-4 font-black text-gray-800 text-left">
                              {(item.quantity * item.price * (1 + (item.tax / 100))).toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="p-4 bg-white border-t border-gray-50">
                    <button 
                      onClick={() => onAction('ADD_ITEM_BTN')}
                      className="text-[#714B67] hover:text-[#5a3c52] font-black text-sm flex items-center gap-2 transition-colors"
                    >
                      <Plus size={16} /> إضافة سطر محاسبي جديد
                    </button>
                  </div>
               </div>

               <div className="flex flex-col sm:flex-row justify-end gap-4 border-t pt-8">
                  <div className="w-full sm:w-80 bg-gray-50 p-6 rounded-2xl space-y-4">
                    <div className="flex justify-between items-center text-sm font-bold text-gray-500">
                      <span>إجمالي المدين:</span>
                      <span className="font-mono text-gray-700">{(invoiceState.items.reduce((acc, curr) => acc + (curr.quantity * curr.price * (1 + (curr.tax / 100))), 0)).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm font-bold text-gray-500">
                      <span>إجمالي الدائن:</span>
                      <span className="font-mono text-gray-700">{(invoiceState.items.reduce((acc, curr) => acc + (curr.quantity * curr.price), 0)).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center text-2xl font-black text-[#714B67] border-t-2 border-[#714B67]/10 pt-4">
                      <span>الصافي:</span>
                      <div className="text-left">
                        <span>{(invoiceState.items.reduce((acc, curr) => acc + (curr.quantity * curr.price * (1 + (curr.tax / 100))), 0)).toFixed(2)}</span>
                        <span className="text-xs mr-2">ر.س</span>
                      </div>
                    </div>
                  </div>
               </div>
            </div>
          )}

          {currentStep === TrainingStep.COMPLETED && (
             <div className="max-w-5xl mx-auto py-4 md:py-10">
                <div className="bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-gray-100 flex flex-col lg:flex-row">
                  <div className="bg-[#714B67] text-white p-8 md:p-12 flex flex-col items-center justify-center text-center lg:w-1/3 shrink-0">
                    <div className="w-24 h-24 bg-white/20 rounded-3xl flex items-center justify-center mb-8 backdrop-blur-md shadow-inner rotate-3">
                      <Trophy size={56} className="text-yellow-400 -rotate-3" />
                    </div>
                    <div className="text-5xl font-black mb-2 leading-none">{evaluation?.score || 100}%</div>
                    <div className="text-[10px] font-black opacity-60 uppercase tracking-widest mb-8">درجة الإتقان المهني</div>
                    
                    <div className="bg-white/10 px-6 py-3 rounded-2xl border border-white/20 text-sm font-black flex items-center gap-3 mb-6 shadow-lg">
                       <Award size={20} className="text-yellow-300" />
                       {evaluation?.badge || "نجم الصاعد"}
                    </div>
                    
                    <p className="text-sm opacity-80 leading-relaxed font-medium italic px-4">
                      "{evaluation?.advice || 'عمل رائع جداً!'}"
                    </p>
                  </div>

                  <div className="flex-1 p-8 md:p-12 bg-white">
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-6 mb-10">
                       <div>
                         <h2 className="text-2xl md:text-3xl font-black text-gray-800 flex items-center gap-3">
                           <Briefcase className="text-[#714B67]" /> تقرير التطور المهني
                         </h2>
                         <p className="text-xs md:text-sm text-gray-400 font-bold mt-2 uppercase tracking-widest">تحديث: {new Date().toLocaleDateString('ar-EG')}</p>
                       </div>
                       <div className="bg-purple-50 px-6 py-4 rounded-3xl border border-purple-100 text-center sm:text-right min-w-[140px]">
                         <span className="text-[10px] font-black text-purple-400 uppercase block mb-1">المستوى الحالي</span>
                         <span className="text-lg font-black text-[#714B67]">{evaluation?.careerReport?.level || "متوسط"}</span>
                       </div>
                    </div>
                    
                    <div className="space-y-6">
                      <div className="p-6 md:p-8 rounded-[2rem] bg-gradient-to-br from-[#714B67]/5 to-blue-50/50 border-2 border-dashed border-[#714B67]/20 relative overflow-hidden group">
                         <div className="absolute top-0 left-0 w-2 h-full bg-[#714B67]"></div>
                         <h4 className="text-[10px] font-black text-[#714B67] uppercase mb-3 flex items-center gap-2">
                           <Star size={14} /> خلاصة الإنجاز (للسيرة الذاتية)
                         </h4>
                         <p className="text-base md:text-xl font-black text-gray-800 leading-relaxed italic pr-4">
                           "{evaluation?.careerReport?.careerPhrasing || "أتقنت معالجة دورة المبيعات الكاملة مع التدقيق المحاسبي المتقدم."}"
                         </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="p-6 rounded-3xl bg-gray-50 border border-gray-100 flex flex-col">
                          <h4 className="text-[10px] font-black text-gray-400 uppercase mb-4 flex items-center gap-2">
                             <Target size={14} className="text-[#714B67]" /> المهارات الموثقة
                          </h4>
                          <div className="flex flex-wrap gap-2">
                             {(evaluation?.careerReport?.keySkills || ['إدارة الفواتير', 'الضريبة المضافة', 'أودو']).map((skill, i) => (
                               <span key={i} className="bg-white px-4 py-2 rounded-xl border border-gray-200 text-[10px] md:text-xs font-black text-gray-700 shadow-sm hover:border-[#714B67] transition-all">
                                 {skill}
                               </span>
                             ))}
                          </div>
                        </div>

                        <div className="p-6 rounded-3xl bg-gray-50 border border-gray-100">
                          <h4 className="text-[10px] font-black text-gray-400 uppercase mb-4 flex items-center gap-2">
                             <Award size={14} className="text-green-500" /> وظائف مرشحة
                          </h4>
                          <div className="space-y-3">
                             {(evaluation?.careerReport?.suitableJobs || ['محاسب مبيعات', 'مدخل بيانات']).map((job, i) => (
                               <div key={i} className="flex items-center gap-3 text-xs md:text-sm font-black text-gray-700">
                                 <div className="w-2 h-2 rounded-full bg-green-500"></div>
                                 {job}
                               </div>
                             ))}
                          </div>
                        </div>
                      </div>

                      <div className="p-6 md:p-8 rounded-3xl bg-[#714B67] text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl shadow-purple-100">
                         <div className="flex items-center gap-6 text-center sm:text-right">
                           <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-sm hidden sm:block">
                             <Lightbulb size={32} />
                           </div>
                           <div>
                             <h4 className="text-[10px] font-black opacity-60 uppercase mb-1">الخطوة القادمة في مسارك</h4>
                             <p className="text-base md:text-lg font-bold">{evaluation?.careerReport?.nextRecommendation || "استعد لدورة التحليل المالي المتقدم."}</p>
                           </div>
                         </div>
                         <button 
                          onClick={() => window.location.reload()}
                          className="w-full sm:w-auto bg-white text-[#714B67] px-8 py-4 rounded-2xl font-black text-sm shadow-lg hover:bg-gray-50 transition-all active:scale-95"
                        >
                          بدء مهمة جديدة
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OdooMock;
