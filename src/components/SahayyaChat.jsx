import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Bot, User } from "lucide-react";

// ========================================
// API CONFIGURATION
// ========================================
// STEP 1: Get your OpenAI API key from: https://platform.openai.com/api-keys
// STEP 2: Replace "YOUR_OPENAI_API_KEY_HERE" with your actual API key
// STEP 3: Set ENABLE_AI to true

const OPENAI_API_KEY = "YOUR_OPENAI_API_KEY_HERE";
const ENABLE_AI = false; // Set to true after adding your API key

const SahayyaChat = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hi! I'm Angel Rakshak AI Assistant. I'm here to help you with safety tips, emergency guidance, and answer any questions you have. How can I assist you today?",
      isBot: true,
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // OpenAI API Integration
  const sendMessageToOpenAI = async (message) => {
    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: "gpt-3.5-turbo",
          messages: [
            {
              role: "system",
              content: `You are Angel Rakshak AI Assistant, a helpful chatbot for a women's safety app called "Angel Rakshak". Your role is to:

1. Provide safety tips and advice for women
2. Help with emergency situations and guidance  
3. Offer support and information about personal safety
4. Answer questions about the app features
5. Provide mental health support when needed
6. Give information about helplines and resources

Keep responses helpful, supportive, and focused on safety. Be empathetic and understanding. If someone is in immediate danger, advise them to call emergency services immediately.`
            },
            {
              role: "user",
              content: message
            }
          ],
          max_tokens: 500,
          temperature: 0.7
        })
      });

      if (response.ok) {
        const data = await response.json();
        return data.choices[0].message.content;
      } else {
        console.error("OpenAI API Error:", response.status);
        return getSmartResponse(message);
      }
    } catch (error) {
      console.error("Error calling OpenAI API:", error);
      return getSmartResponse(message);
    }
  };

  // Smart fallback responses (works without API)
  const getSmartResponse = (message) => {
    const lowerMessage = message.toLowerCase();

    // Emergency responses
    if (lowerMessage.includes('emergency') || lowerMessage.includes('help') || lowerMessage.includes('danger') || lowerMessage.includes('sos')) {
      return "🚨 **EMERGENCY HELP** 🚨\n\nIf you're in immediate danger:\n• Call 911 (US) or 112 (India) immediately\n• Use the SOS button in the app\n• Share your location with trusted contacts\n\nFor non-emergency support:\n• Women's Helpline: 1091 (India)\n• National Domestic Violence Hotline: 1-800-799-7233 (US)\n\nStay safe! 💜";
    }

    // Safety tips
    if (lowerMessage.includes('safety') || lowerMessage.includes('tip') || lowerMessage.includes('secure')) {
      return "🛡️ **Safety Tips** 🛡️\n\n• Share your location with trusted contacts\n• Stay in well-lit, populated areas\n• Trust your instincts - if something feels wrong, leave\n• Keep emergency contacts easily accessible\n• Use the Angel Rakshak app's SOS feature\n• Avoid isolated areas, especially at night\n• Let someone know your plans and expected return time\n\nYour safety is our priority! 💜";
    }

    // App features
    if (lowerMessage.includes('app') || lowerMessage.includes('feature') || lowerMessage.includes('sahayya')) {
      return "📱 **Angel Rakshak App Features** 📱\n\n• **SOS Button**: Double-tap for emergency alerts\n• **Location Sharing**: Real-time location with trusted contacts\n• **Emergency Contacts**: Quick access to help\n• **Helpline Access**: Direct calling to support services\n• **Safety Tips**: Regular safety guidance\n• **AI Assistant**: That's me! Always here to help\n\nExplore all features to stay protected! 💜";
    }

    // Contacts and helplines
    if (lowerMessage.includes('contact') || lowerMessage.includes('helpline') || lowerMessage.includes('number')) {
      return "📞 **Emergency Contacts** 📞\n\n**India:**\n• Emergency Services: 112\n• Women's Helpline: 1091\n• Police: 100\n• Medical Emergency: 108\n\n**US:**\n• Emergency Services: 911\n• Domestic Violence: 1-800-799-7233\n\n**UK:**\n• Emergency Services: 999\n• Women's Aid: 0808 2000 247\n\nAdd your local emergency numbers to the app! 💜";
    }

    // Mental health support
    if (lowerMessage.includes('stress') || lowerMessage.includes('anxiety') || lowerMessage.includes('mental') || lowerMessage.includes('scared')) {
      return "🤗 **Mental Health Support** 🤗\n\n• Take deep breaths - you're not alone\n• Reach out to trusted friends or family\n• Consider professional counseling\n• Use relaxation techniques like meditation\n• Remember: seeking help is a sign of strength\n\n**Crisis Support:**\n• Crisis Text Line: Text HOME to 741741\n• National Suicide Prevention: 988\n\nYou matter, and help is available! 💜";
    }

    // Greetings
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
      return "Hello! 👋 I'm your Angel Rakshak AI Assistant. I'm here to help with:\n\n• Safety tips and advice\n• Emergency guidance\n• App feature explanations\n• Mental health support\n• Helpline information\n\nWhat would you like to know about? 💜";
    }

    // Default response
    return "I'm here to help with safety advice, emergency guidance, and app support. You can ask me about:\n\n• Safety tips for different situations\n• How to use Angel Rakshak app features\n• Emergency contacts and helplines\n• Mental health resources\n• Personal safety strategies\n\nWhat specific help do you need today? 💜";
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      text: inputMessage,
      isBot: false,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage("");
    setIsLoading(true);

    try {
      let botResponse;

      if (ENABLE_AI && OPENAI_API_KEY !== "YOUR_OPENAI_API_KEY_HERE") {
        botResponse = await sendMessageToOpenAI(inputMessage);
      } else {
        // Use smart responses if API is not configured
        botResponse = getSmartResponse(inputMessage);
      }

      const botMessage = {
        id: Date.now() + 1,
        text: botResponse,
        isBot: true,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      const errorMessage = {
        id: Date.now() + 1,
        text: "I'm sorry, I encountered an error. Please try again.",
        isBot: true,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <>
      {/* Chat Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bg-[#6C3CE1] hover:bg-[#5B31C7] text-white p-3.5 rounded-full shadow-lg transition-colors z-40"
          style={{
            bottom: window.innerWidth <= 640 ? '80px' : '100px',
            right: window.innerWidth <= 640 ? '12px' : '20px'
          }}
        >
          <MessageCircle className="w-6 h-6" />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div
          className="fixed bg-white rounded-2xl shadow-xl border border-[#E2E8F0] z-40 flex flex-col"
          style={{
            bottom: window.innerWidth <= 640 ? '80px' : '100px',
            right: window.innerWidth <= 640 ? '12px' : '20px',
            width: window.innerWidth <= 640 ? '320px' : '380px',
            height: window.innerWidth <= 640 ? '400px' : '500px'
          }}
        >
          {/* Header */}
          <div className="bg-[#6C3CE1] text-white p-4 rounded-t-2xl flex justify-between items-center flex-shrink-0">
            <div className="flex items-center space-x-2">
              <Bot className="w-5 h-5" />
              <span className="font-semibold text-sm">Angel Rakshak AI</span>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white/80 hover:text-white p-1 rounded transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F8FAFC]">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.isBot ? 'justify-start' : 'justify-end'}`}
              >
                <div
                  className={`max-w-[80%] p-3 text-sm leading-relaxed ${message.isBot
                    ? 'bg-white border border-[#E2E8F0] rounded-2xl rounded-tl-sm text-[#1E293B]'
                    : 'bg-[#6C3CE1] text-white rounded-2xl rounded-tr-sm'
                    }`}
                >
                  <div className="whitespace-pre-line">{message.text}</div>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white border border-[#E2E8F0] text-[#1E293B] p-3 rounded-2xl rounded-tl-sm max-w-[80%]">
                  <div className="flex items-center space-x-2">
                    <Bot className="w-4 h-4 text-[#94A3B8]" />
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-[#94A3B8] rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-[#94A3B8] rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-[#94A3B8] rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="bg-white border-t border-[#E2E8F0] p-3 flex gap-2 rounded-b-2xl flex-shrink-0">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your message..."
              className="flex-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-3 py-2.5 text-sm text-[#1E293B] placeholder-[#94A3B8] focus:border-[#6C3CE1] focus:ring-2 focus:ring-[#6C3CE1]/20 outline-none"
              disabled={isLoading}
            />
            <button
              onClick={handleSendMessage}
              disabled={!inputMessage.trim() || isLoading}
              className="bg-[#6C3CE1] hover:bg-[#5B31C7] text-white p-2.5 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default SahayyaChat;