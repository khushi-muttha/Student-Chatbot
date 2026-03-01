import { useState, useEffect, useRef, useCallback } from 'react';

export default function useVoiceInput({ onTranscript, silenceTimeout = 2000 } = {}) {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isSupported, setIsSupported] = useState(false);
  const recognitionRef = useRef(null);
  const silenceTimerRef = useRef(null);
  const onTranscriptRef = useRef(onTranscript);

  onTranscriptRef.current = onTranscript;

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    setIsSupported(!!SpeechRecognition);

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event) => {
        let finalTranscript = '';
        let interimTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          if (result.isFinal) {
            finalTranscript += result[0].transcript;
          } else {
            interimTranscript += result[0].transcript;
          }
        }

        const currentTranscript = finalTranscript || interimTranscript;
        setTranscript(currentTranscript);

        clearTimeout(silenceTimerRef.current);
        if (finalTranscript) {
          const text = finalTranscript.trim();
          silenceTimerRef.current = setTimeout(() => {
            recognition.stop();
            setListening(false);
            if (text) {
              onTranscriptRef.current?.(text);
            }
          }, silenceTimeout);
        }
      };

      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setListening(false);
      };

      recognition.onend = () => {
        setListening(false);
      };

      recognitionRef.current = recognition;
    }

    return () => {
      clearTimeout(silenceTimerRef.current);
      recognitionRef.current?.stop();
    };
  }, [silenceTimeout]);

  const startListening = useCallback(() => {
    if (recognitionRef.current && !listening) {
      setTranscript('');
      recognitionRef.current.start();
      setListening(true);
    }
  }, [listening]);

  const stopListening = useCallback(() => {
    clearTimeout(silenceTimerRef.current);
    if (recognitionRef.current && listening) {
      recognitionRef.current.stop();
      setListening(false);
      if (transcript.trim()) {
        onTranscriptRef.current?.(transcript.trim());
      }
    }
  }, [listening, transcript]);

  const resetTranscript = useCallback(() => {
    setTranscript('');
  }, []);

  return {
    transcript,
    listening,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
  };
}
