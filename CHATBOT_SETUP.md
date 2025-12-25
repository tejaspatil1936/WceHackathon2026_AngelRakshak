# 🤖 Sahayya Chatbot Setup Instructions

## Current Status: ✅ WORKING (Smart Responses)
Your chatbot is already working with intelligent responses! It can handle:
- Emergency situations
- Safety tips
- App features
- Mental health support
- Helpline information

## 🚀 To Enable AI-Powered Responses (Optional)

### Step 1: Get OpenAI API Key
1. Go to: https://platform.openai.com/api-keys
2. Sign up for a free account (if you don't have one)
3. Click "Create new secret key"
4. Copy the API key (starts with "sk-...")

### Step 2: Add API Key to Code
1. Open: `src/components/SahayyaChat.jsx`
2. Find line 10: `const OPENAI_API_KEY = "YOUR_OPENAI_API_KEY_HERE";`
3. Replace `"YOUR_OPENAI_API_KEY_HERE"` with your actual API key
4. Find line 11: `const ENABLE_AI = false;`
5. Change it to: `const ENABLE_AI = true;`

### Example:
```javascript
const OPENAI_API_KEY = "sk-your-actual-api-key-here";
const ENABLE_AI = true;
```

### Step 3: Save and Test
1. Save the file
2. Refresh your app
3. Test the chatbot - it will now use AI responses!

## 💡 Features

### Current Smart Responses (No API needed):
- Emergency help and contacts
- Safety tips and advice
- App feature explanations
- Mental health support
- Helpline numbers

### With AI Enabled:
- Natural conversation
- Personalized responses
- More detailed advice
- Context-aware help

## 🆓 Free Usage Limits
- OpenAI gives $5 free credit for new accounts
- GPT-3.5-turbo costs ~$0.002 per 1000 tokens
- This means thousands of free messages!

## 🔧 Troubleshooting

### If chatbot doesn't work:
1. Check browser console for errors (F12)
2. Verify API key is correct
3. Ensure `ENABLE_AI = true`
4. Check internet connection

### If API quota exceeded:
1. The chatbot will automatically fall back to smart responses
2. No functionality is lost!

## 📞 Support
The chatbot works perfectly without any API key! AI enhancement is optional for even better responses.