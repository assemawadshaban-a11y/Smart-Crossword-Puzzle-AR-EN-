
import React from 'react';
import { HelpCircle, Sparkles, CheckCircle2 } from 'lucide-react';

interface OnboardingProps {
  language: 'ar' | 'en';
  onStart: () => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ language, onStart }) => {
  const isAr = language === 'ar';
  
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-emerald-950/40 backdrop-blur-lg"></div>
      <div className="relative bg-white dark:bg-slate-950 w-full max-w-xl rounded-[32px] shadow-2xl overflow-hidden border border-emerald-500/20" dir={isAr ? 'rtl' : 'ltr'}>
        <div className="p-8 md:p-12">
          <div className="w-16 h-16 bg-emerald-600 rounded-2xl flex items-center justify-center text-white mb-8 mx-auto shadow-xl shadow-emerald-500/30">
            <Sparkles size={32} />
          </div>
          
          <h2 className="text-3xl font-black text-center mb-6">
            {isAr ? 'مرحباً بك في الكلمات المتقاطعة الذكية!' : 'Welcome to Smart Crossword!'}
          </h2>
          
          <div className="space-y-6 mb-8">
            <div className="flex gap-4">
              <div className="shrink-0 w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center text-emerald-600">
                <HelpCircle size={20} />
              </div>
              <div>
                <h4 className="font-bold">{isAr ? 'كيف تلعب؟' : 'How to play?'}</h4>
                <p className="text-sm opacity-70">
                  {isAr 
                    ? 'اختر خلية أو لغزاً، ثم ابدأ في كتابة الإجابة. استخدم زر التلميحة إذا تعثرت.' 
                    : 'Select a cell or clue, then type your answer. Use the hint button if you get stuck.'}
                </p>
              </div>
            </div>
            
            <div className="flex gap-4">
              <div className="shrink-0 w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center text-emerald-600">
                <CheckCircle2 size={20} />
              </div>
              <div>
                <h4 className="font-bold">{isAr ? 'ألعاب جاهزة وذكية' : 'Smart & Pre-loaded'}</h4>
                <p className="text-sm opacity-70">
                  {isAr 
                    ? 'نقدم لك مكتبة من الألعاب الجاهزة، ويمكنك تحديثها في أي وقت بضغطة زر.' 
                    : 'We provide a library of pre-loaded games, which you can update anytime with a single click.'}
                </p>
              </div>
            </div>
          </div>

          {/* Sponsorship Text */}
          <div className="mb-10 text-center">
            <p className="text-emerald-600 dark:text-emerald-400 font-bold text-lg">
              {isAr ? 'برعاية موقع انوس' : 'Anows'}
            </p>
          </div>
          
          <button 
            onClick={onStart}
            className="w-full py-5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black text-xl shadow-lg shadow-emerald-600/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            {isAr ? 'ابدأ اللعب الآن' : 'Start Playing Now'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
