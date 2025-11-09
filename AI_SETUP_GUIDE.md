# AI Guidance & Support Setup Guide

This guide will help you set up the Personalized Guidance & Support feature using AI.

## Overview

The Personalized Guidance & Support feature analyzes recipient profiles and provides:

- **Key Insights**: Analysis of their medical situation
- **Recommendations**: Actionable advice
- **Action Items**: Specific tasks to improve their profile
- **Encouragement**: Personalized supportive messages

## Setup Options

### Option 1: OpenAI API (Recommended)

1. **Get an OpenAI API Key**:

   - Go to https://platform.openai.com/api-keys
   - Sign up or log in
   - Create a new API key
   - Copy the key (it starts with `sk-`)

2. **Configure Environment Variable**:

   - Create a `.env` file in the root directory
   - Add your API key:
     ```
     VITE_AI_API_KEY=sk-your-actual-api-key-here
     ```

3. **Restart Your Dev Server**:

   ```bash
   npm run dev
   ```

4. **Test It**:
   - Complete a recipient profile
   - Navigate to the "Guidance & Support" tab
   - The AI will analyze the profile and provide personalized guidance

**Cost**: OpenAI charges per API call. GPT-4o-mini is very affordable (~$0.15 per 1M input tokens).

### Option 2: Custom API Endpoint

If you have your own AI service or backend:

1. **Create Your API Endpoint**:

   - Your endpoint should accept POST requests
   - Expected request body:
     ```json
     {
       "profileData": {
         "name": "...",
         "requiredOrgan": "...",
         "urgencyLevel": "..."
         // ... other profile fields
       },
       "type": "recipient_guidance"
     }
     ```

2. **Expected Response Format**:

   ```json
   {
     "recommendations": ["Recommendation 1", "Recommendation 2"],
     "insights": ["Insight 1", "Insight 2"],
     "actionItems": ["Action 1", "Action 2"],
     "encouragement": "A personalized encouraging message"
   }
   ```

3. **Configure Environment Variable**:
   - Create a `.env` file:
     ```
     VITE_AI_API_ENDPOINT=https://your-api-endpoint.com/guidance
     VITE_AI_API_KEY=your_api_key_if_needed
     ```

### Option 3: Default Guidance (No Setup Required)

If you don't configure an AI API, the system will use intelligent default guidance based on:

- Urgency level
- Waiting list duration
- Profile completeness
- Medical condition
- Blood group compatibility

This works out of the box but is less personalized than AI-powered guidance.

## Environment Variables

Create a `.env` file in your project root:

```env
# For OpenAI
VITE_AI_API_KEY=sk-your-key-here

# OR for Custom API
VITE_AI_API_ENDPOINT=https://your-api.com/guidance
VITE_AI_API_KEY=your-api-key-if-needed
```

**Important**:

- Never commit your `.env` file to git (it's already in `.gitignore`)
- The `.env.example` file shows the format without real keys
- Restart your dev server after changing `.env` files

## Testing

1. **Test with Default Guidance** (no API key):

   - Just use the app - it will work with default guidance
   - Check the browser console - you'll see a message about no API being configured

2. **Test with OpenAI**:

   - Add your API key to `.env`
   - Restart the server
   - Complete a recipient profile
   - Check the "Guidance & Support" tab
   - You should see AI-generated personalized guidance

3. **Test with Custom API**:
   - Set up your endpoint
   - Add the endpoint URL to `.env`
   - Test the API with a tool like Postman first
   - Then test in the app

## Troubleshooting

### AI Guidance Not Showing

- Check browser console for errors
- Verify your API key is correct
- Ensure `.env` file is in the project root
- Restart your dev server after changing `.env`

### API Errors

- Check your API key is valid and has credits
- Verify your endpoint URL is correct
- Check network tab in browser dev tools
- The app will fallback to default guidance if API fails

### Rate Limits

- OpenAI has rate limits based on your plan
- If you hit limits, the app will use default guidance
- Consider implementing caching for frequently accessed profiles

## Security Best Practices

1. **Never expose API keys in client-side code** (they're in `.env` which is safe)
2. **Use environment variables** for all sensitive data
3. **Consider using a backend proxy** for production to hide API keys
4. **Monitor API usage** to prevent unexpected costs

## Cost Considerations

### OpenAI Pricing (as of 2024):

- GPT-4o-mini: ~$0.15 per 1M input tokens, ~$0.60 per 1M output tokens
- GPT-4: ~$2.50 per 1M input tokens, ~$10 per 1M output tokens
- Each guidance request uses ~500-1000 tokens
- Estimate: ~$0.001-0.002 per request with GPT-4o-mini

### Recommendations:

- Use GPT-4o-mini for cost-effectiveness
- Implement caching to avoid duplicate API calls
- Consider rate limiting for users

## Next Steps

1. Choose your AI provider (OpenAI recommended for ease)
2. Get your API key
3. Create `.env` file with your key
4. Restart your dev server
5. Test with a complete recipient profile
6. Monitor usage and costs

The system is designed to gracefully fallback to default guidance if the API fails, so your app will always work even without AI configured.
