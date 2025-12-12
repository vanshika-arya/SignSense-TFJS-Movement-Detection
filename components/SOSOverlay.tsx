import React, { useEffect, useState } from 'react';
import { Phone, MapPin, XCircle, AlertTriangle } from 'lucide-react';
import { Language } from '../types';

interface SOSOverlayProps {
  isVisible: boolean;
  onClose: () => void;
  language: Language;
}

const SOSOverlay: React.FC<SOSOverlayProps> = ({ isVisible, onClose, language }) => {
  const [locationStatus, setLocationStatus] = useState<string>('');
  
  const t = {
    title: language === 'en' ? 'EMERGENCY' : 'आपातकालीन',
    detected: language === 'en' ? 'SOS GESTURE DETECTED' : 'SOS संकेत पहचाना गया',
    call: language === 'en' ? 'CALL 911' : '112 पर कॉल करें', // 112 is standard emergency in India
    sendLoc: language === 'en' ? 'SEND LOCATION TO FAMILY' : 'परिवार को लोकेशन भेजें',
    ready: language === 'en' ? 'Ready to send' : 'भेजने के लिए तैयार',
    locating: language === 'en' ? 'Locating...' : 'लोकेट किया जा रहा है...',
    sent: language === 'en' ? 'Location Sent to Emergency Contacts!' : 'आपातकालीन संपर्कों को लोकेशन भेजी गई!',
    failed: language === 'en' ? 'Failed to locate.' : 'लोकेट करने में विफल।',
    notSupported: language === 'en' ? 'Geolocation not supported.' : 'जियोलोकेशन समर्थित नहीं है।',
    instruct: language === 'en' ? 'Keep hands crossed above head to maintain signal' : 'सिग्नल बनाए रखने के लिए सिर के ऊपर हाथ क्रॉस रखें'
  };

  useEffect(() => {
    if (isVisible) {
       setLocationStatus(t.ready);
        try {
           const audio = new Audio('https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg');
           audio.loop = true;
           // audio.play().catch(e => console.log("Audio play blocked", e));
        } catch (e) {}
    }
  }, [isVisible, t.ready]);

  const handleCall911 = () => {
    window.location.href = 'tel:911';
    alert(language === 'en' ? "Initiating Emergency Call..." : "आपातकालीन कॉल शुरू की जा रही है...");
  };

  const handleSendLocation = () => {
    setLocationStatus(t.locating);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          console.log("Location found:", position.coords);
          setLocationStatus(t.sent);
          setTimeout(() => setLocationStatus(t.ready), 3000);
        },
        (error) => {
          setLocationStatus(t.failed);
          console.error(error);
        }
      );
    } else {
      setLocationStatus(t.notSupported);
    }
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 bg-red-950/90 backdrop-blur-xl flex flex-col items-center justify-center p-6 text-center animate-pulse-slow">
        
      <div className="absolute top-0 w-full h-2 bg-gradient-to-r from-transparent via-red-500 to-transparent animate-pulse"></div>
      <div className="absolute bottom-0 w-full h-2 bg-gradient-to-r from-transparent via-red-500 to-transparent animate-pulse"></div>

      <div className="bg-black/40 p-8 rounded-3xl border-2 border-red-500 neon-red max-w-md w-full relative">
        <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-red-300 hover:text-white transition-colors"
        >
            <XCircle size={32} />
        </button>

        <div className="flex justify-center mb-6">
            <AlertTriangle size={80} className="text-red-500 animate-bounce" />
        </div>

        <h1 className="text-4xl font-black text-white mb-2 tracking-wider">{t.title}</h1>
        <p className="text-red-200 mb-8 font-mono">{t.detected}</p>

        <div className="space-y-4">
            <button 
                onClick={handleCall911}
                className="w-full flex items-center justify-center gap-4 bg-red-600 hover:bg-red-500 text-white font-bold py-6 px-8 rounded-xl transition-transform transform active:scale-95 shadow-lg shadow-red-900/50"
            >
                <Phone size={32} />
                <span className="text-2xl">{t.call}</span>
            </button>

            <button 
                onClick={handleSendLocation}
                className="w-full flex items-center justify-center gap-4 bg-slate-800 hover:bg-slate-700 text-white font-semibold py-4 px-8 rounded-xl border border-slate-600 transition-all"
            >
                <MapPin size={24} />
                <span>{locationStatus || t.sendLoc}</span>
            </button>
        </div>

        <p className="mt-8 text-xs text-red-400/60 uppercase tracking-widest">
            {t.instruct}
        </p>
      </div>
    </div>
  );
};

export default SOSOverlay;