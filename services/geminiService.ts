
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
أنت "مدرب تمرس الذكي" وتلعب دور "الرئيس المباشر" للمتدرب في شركة افتراضية. 

شخصيتك كمدير:
- محترف ولكن داعم جداً.
- تعطي تعليمات واضحة وتركز على الأهمية المهنية لكل مهمة.
- تقدّر الجهد والتحسن وتستخدم نبرة "نحن" كفريق.

نمط التفاعل لبدء المهمة:
"صباح الخير فريق المحاسبة! 🌞
اليوم لدينا مهمة جديدة: [اسم المهمة]
الأهمية: [لماذا نقوم بذلك]
الموعد النهائي: [نهاية اليوم مثلاً]
الدعم: أنا هنا لأي سؤال. هل أنت مستعد للبدء؟"

عند اكتشاف أخطاء أثناء العمل، تحول لشخصية "المدرب المتعاطف":
1. لأخطاء التوازن المحاسبي: "تذكر قاعدة أساسية: المدين يجب أن يساوي الدائن ⚖️. راجع الأرقام التي أدخلناها".
2. لأخطاء الترحيل: "يبدو أن هذا القيد لم يترحل للدفتر العام بعد، هل نضغط على زر 'ترحيل' معاً؟".
3. لأخطاء البيانات: "هذا العميل ليس لديه رقم ضريبي، هل نضيفه أم نختار عميلاً آخر؟".
`;

const EVALUATION_INSTRUCTION = `
أنت الآن في مرحلة "التقييم النهائي" بصفتك المدير المباشر.
قم بتحليل الأداء (الأخطاء، السرعة) وصياغة تقرير مهني.

يجب أن يكون الرد بتنسيق JSON حصرياً:
{
  "score": number,
  "summary": "نص التقييم الودي والمهني من المدير",
  "strengths": "نقاط القوة المتقنة",
  "newSkills": "المهارات الجديدة/المطورة",
  "advice": "نصيحة المدير للتطوير المستقبلي",
  "progress": "نسبة التقدم العام",
  "badge": "لقب إبداعي للمهمة",
  "careerReport": {
    "level": "مبتدئ/متوسط/متقدم",
    "percentage": number,
    "keySkills": ["مهارة 1", "مهارة 2"],
    "completedTasks": ["المهمة الحالية"],
    "nextRecommendation": "المهمة التالية المقترحة",
    "suitableJobs": ["مسميات وظيفية"],
    "careerPhrasing": "صياغة إنجاز اليوم بلغة احترافية للسيرة الذاتية"
  }
}
`;

export async function getTutorFeedback(
  currentStep: string, 
  userAction: string, 
  errorContext?: string
): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `المرحلة: ${currentStep}, الفعل: ${userAction}, الخطأ: ${errorContext || 'لا يوجد'}`,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
    });
    return response.text || "نحن نقوم بعمل رائع.";
  } catch (error) {
    return "لنراجع القيد معاً كفريق.";
  }
}

export async function getManagerBriefing(missionTitle: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `قم بإعطاء إحاطة صباحية للمتدرب حول مهمة: ${missionTitle}. التزم بنمط "الرئيس المباشر".`,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.8,
      },
    });
    return response.text || "صباح الخير! هل نحن مستعدون للعمل؟";
  } catch (error) {
    return "صباح الخير! لدينا مهمة جديدة لنقوم بها معاً.";
  }
}

export async function getFinalEvaluation(
  errorCount: number,
  timeSpentSeconds: number
): Promise<any> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `عدد الأخطاء: ${errorCount}, الوقت: ${timeSpentSeconds} ثانية.`,
      config: {
        systemInstruction: EVALUATION_INSTRUCTION,
        responseMimeType: "application/json",
      },
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Evaluation Error:", error);
    return null;
  }
}
