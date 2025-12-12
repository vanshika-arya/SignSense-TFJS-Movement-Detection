import React from 'react';
import { signs } from '../data/signData';
import { Language } from '../types';

interface LearningModeProps {
  language: Language;
}

const LearningMode: React.FC<LearningModeProps> = ({ language }) => {
  const t = {
    library: language === 'en' ? 'Gesture Library' : 'संकेत पुस्तकालय',
    total: language === 'en' ? 'Total' : 'कुल',
    howTo: language === 'en' ? 'How to do it:' : 'कैसे करें:',
    category: {
      basic: language === 'en' ? 'basic' : 'बुनियादी',
      emergency: language === 'en' ? 'emergency' : 'आपातकालीन',
      social: language === 'en' ? 'social' : 'सामाजिक'
    }
  };

  return (
    <div className="h-full w-full overflow-y-auto bg-slate-900 p-6 pb-24">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl font-black text-white mb-8 border-b border-slate-700 pb-4 flex items-center justify-between">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">{t.library}</span>
          <span className="text-xs font-mono text-slate-500 bg-slate-800 px-3 py-1 rounded-full">{t.total}: {signs.length}</span>
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {signs.map((sign) => (
            <div 
              key={sign.id} 
              className="bg-slate-800 rounded-2xl overflow-hidden shadow-xl border border-slate-700 hover:border-purple-500/50 hover:shadow-purple-900/20 transition-all duration-300 group flex flex-col"
            >
              <div className="relative aspect-video bg-slate-950 overflow-hidden group-hover:bg-slate-900 transition-colors">
                <img 
                  src={sign.image} 
                  alt={sign.name}
                  className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
                />
                <div className="absolute top-3 right-3">
                   <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider border ${
                    sign.category === 'emergency' ? 'bg-red-500/20 text-red-300 border-red-500/30' :
                    sign.category === 'social' ? 'bg-blue-500/20 text-blue-300 border-blue-500/30' :
                    'bg-green-500/20 text-green-300 border-green-500/30'
                  }`}>
                    {t.category[sign.category]}
                  </span>
                </div>
              </div>
              
              <div className="p-5 flex-1 flex flex-col">
                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-purple-400 transition-colors">
                  {language === 'en' ? sign.name : sign.name_hi}
                </h3>
                <p className="text-slate-300 text-sm leading-relaxed border-t border-slate-700/50 pt-2 mt-auto">
                  <span className="text-purple-400 font-semibold text-xs uppercase block mb-1">{t.howTo}</span>
                  {language === 'en' ? sign.description : sign.description_hi}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LearningMode;