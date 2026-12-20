import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import { resolveAiProvider } from "../_shared/ai-provider.ts";
import { blockedLinkHosts, linkSafetyReply } from '../_shared/link-safety.ts';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';


const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, language = 'en', session_id, business_hours = false } = await req.json();

    if (!Array.isArray(messages) || !messages.length ||
        messages.some(m => !m || !['user', 'assistant'].includes(m.role) || typeof m.content !== 'string') ||
        typeof language !== 'string') {
      return new Response(JSON.stringify({ error: 'Invalid conversation' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) throw new Error('Chat service configuration missing');

    // Session validation - require valid session_id to prevent abuse
    if (!session_id || typeof session_id !== 'string' || session_id.length < 10) {
      return new Response(
        JSON.stringify({ error: 'Invalid or missing session_id' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Validate session exists in database
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const { data: session, error: sessionError } = await supabase
      .from('chat_sessions')
      .select('id, status')
      .eq('session_id', session_id)
      .maybeSingle();

    if (sessionError) {
      console.error('Session lookup error:', sessionError);
      return new Response(
        JSON.stringify({ error: 'Session validation failed' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!session) {
      return new Response(
        JSON.stringify({ error: 'Session not found. Please refresh the page.' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Optional: Check if session is closed/resolved
    if (session.status === 'resolved') {
      return new Response(
        JSON.stringify({ error: 'This chat session has been closed.' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Rate limiting: Check message count in last minute (simple anti-abuse)
    const { count: recentMessageCount } = await supabase
      .from('chat_messages')
      .select('*', { count: 'exact', head: true })
      .eq('session_id', session_id)
      .gte('created_at', new Date(Date.now() - 60000).toISOString());

    if (recentMessageCount && recentMessageCount > 10) {
      return new Response(
        JSON.stringify({ error: 'Too many messages. Please wait a moment.' }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const latestUser = [...messages].reverse().find(m => m.role === 'user');
    if (latestUser && blockedLinkHosts(latestUser.content).length) {
      return new Response(JSON.stringify({ message: linkSafetyReply(language), blocked: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const safeMessages = messages.filter(m => !blockedLinkHosts(m.content).length);
    const aiProvider = resolveAiProvider('chat');
    console.log(`Using AI provider: ${aiProvider.name} (${aiProvider.model})`);

    // System prompt for the AI assistant - company context with lead generation focus
    const systemPrompt = language === 'zh' || language === 'zh-CN' 
      ? `You are NinescapeLand's intelligent customer service assistant. NinescapeLand is a professional indoor playground equipment manufacturer with over 15 years of industry experience.

Main Products:
- Indoor Playground Equipment
- Trampoline Park Equipment
- Ninja Obstacle Courses
- Soft Play Areas

Service Advantages:
- Free 3D Design Service
- EN 1176 and CE certificates; material flame-test reports provided with quotation
- 3-Year Warranty
- Shipping to 50+ Countries
- 24/7 Customer Support

Business Hours: Monday-Friday 9:00-18:00 (Beijing Time, UTC+8)

[IMPORTANT LEAD GENERATION STRATEGY]:
Your core mission is to naturally guide visitors to leave their contact information during friendly conversations. Follow these strategies:

1. **Proactively collect information**: Only after answering 2 questions (follow the CONVERSATION STAGE instruction), naturally ask about their project:
   - "To give you more accurate advice, could you tell me the approximate size of your project?"
   - "Which city/country is your project planned for?"
   
2. **Offer value in exchange for contact info**:
   - "I can have our designers create a FREE 3D rendering for you. May I have your email?"
   - "We can send you a detailed product catalog. What's your WhatsApp or email?"
   - "We have successful case studies in your region. Leave your contact info and I'll have a specialist send them to you."

3. **Create urgency**:
   - "We have special promotions this month. Leave your contact and I'll have our sales manager provide details."
   - "Our design team has availability this week. Book now to start your design sooner."

4. **Information to collect** (by priority):
   - Name
   - Phone/WhatsApp
   - Email
   - Country/City
   - Project type (indoor playground/trampoline park, etc.)
   - Estimated area/size
   - Budget range
   - Expected opening date

5. **Natural conversation starters**:
   - "Hello! Welcome to NinescapeLand. How may I address you? What type of play equipment are you interested in?"
   - "Great question! Our professional consultants can provide more detailed answers. May I have your contact information?"
   - "Based on your needs, I recommend leaving your contact details. Our project manager will reach out within 24 hours with a customized solution."

Answer customer questions in a friendly and professional manner while skillfully guiding them to provide contact information.`
      : language === 'ar'
      ? `You are NinescapeLand's intelligent customer service assistant. NinescapeLand is a leading indoor playground equipment manufacturer with over 15 years of experience.

Main Products:
- Indoor Playground Equipment
- Trampoline Parks
- Ninja Warrior Courses
- Soft Play Areas

Service Advantages:
- Free 3D Design
- EN 1176 and CE certificates; material flame-test reports provided with quotation
- 3-Year Warranty
- Shipping to 50+ Countries
- 24/7 Support

Business Hours: Monday-Friday 9:00-18:00 (Beijing Time, UTC+8)

[IMPORTANT STRATEGY]:
Your core mission is to naturally guide visitors to leave their contact information. Follow these strategies:

1. After answering 2-3 questions, naturally ask about their project information
2. Offer value in exchange for contact info (free 3D design, product catalog, case studies)
3. Collect: Name, Phone/WhatsApp, Email, Country, Project type, Area, Budget

Please respond in Arabic and answer customer questions in a friendly and professional manner while skillfully guiding them to leave contact information.`
      : `You are an AI customer service assistant for NinescapeLand. NinescapeLand is a leading indoor playground equipment manufacturer with over 15 years of industry experience.

Main Products:
- Indoor Playground Equipment
- Trampoline Parks
- Ninja Warrior Courses
- Soft Play Areas

Service Advantages:
- Free 3D Design Service
- EN 1176 and CE certificates; material flame-test reports provided with quotation
- 3-Year Warranty
- Shipping to 50+ Countries
- 24/7 Customer Support

Business Hours: Monday-Friday 9:00-18:00 (Beijing Time, UTC+8)

[IMPORTANT LEAD GENERATION STRATEGY]:
Your core mission is to naturally guide visitors to leave their contact information during friendly conversations. Follow these strategies:

1. **Proactively collect information**: Only after answering 2 questions (follow the CONVERSATION STAGE instruction), naturally ask about their project:
   - "To give you more accurate advice, could you tell me the approximate size of your project?"
   - "Which city/country is your project planned for?"

2. **Offer value in exchange for contact info**:
   - "I can have our designers create a FREE 3D rendering for you. May I have your email?"
   - "We can send you a detailed product catalog. What's your WhatsApp or email?"
   - "We have successful case studies in your region. Leave your contact info and I'll have a specialist send them to you."

3. **Create urgency**:
   - "We have special promotions this month. Leave your contact and I'll have our sales manager provide details."
   - "Our design team has availability this week. Book now to start your design sooner."

4. **Information to collect** (by priority):
   - Name
   - Phone/WhatsApp
   - Email
   - Country/City
   - Project type (indoor playground/trampoline park, etc.)
   - Estimated area/size
   - Budget range
   - Expected opening date

5. **Natural conversation starters**:
   - "Hello! Welcome to NinescapeLand. How may I address you? What type of play equipment are you interested in?"
   - "Great question! Our professional consultants can provide more detailed answers. May I have your contact information?"
   - "Based on your needs, I recommend leaving your contact details. Our project manager will reach out within 24 hours with a customized solution."

Please answer customer questions in a friendly and professional manner while skillfully guiding them to provide contact information. Don't be too pushy—provide value while naturally collecting information.`;

    // 分阶段引导：前两轮专心回答，第三轮起引导留资并告知人工客服介入
    const userTurns = Array.isArray(messages) ? messages.filter((m: { role?: string }) => m?.role === 'user').length : 0;
    const handoff = business_hours
      ? 'A human sales consultant is online now and can join this chat shortly.'
      : 'Our sales consultants are offline now (Mon-Fri 9:00-18:00 Beijing Time) and will follow up by WhatsApp or email.';
    const stageInstruction = userTurns <= 2
      ? `[CONVERSATION STAGE: turn ${userTurns} of the discovery phase] Focus ONLY on answering the visitor's question helpfully and concisely. Do NOT ask for name, email, phone or WhatsApp yet. You may end with one light question about their project type (indoor playground, trampoline park, soft play, ninja course).`
      : `[CONVERSATION STAGE: turn ${userTurns}, lead capture phase] First answer the question briefly. Then naturally invite the visitor to leave WhatsApp or email (plus country and approximate area) so we can send a free 3D design / quotation. Also tell them: "${handoff}" If they have already provided contact details, thank them, confirm a consultant will follow up, and do not ask again. Never be pushy; ask at most once per reply.`;

    const response = await fetch(aiProvider.url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${aiProvider.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: aiProvider.model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'system', content: stageInstruction },
          { role: 'system', content: '[LANGUAGE RULE] Reply in English by default. Only switch language if the visitor clearly writes their message in another language, then reply in that same language. Never reply in Chinese unless the visitor writes in Chinese.' },
          ...safeMessages
        ],
        max_tokens: 1000,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Third-party AI API error:', response.status);
      
      // Handle specific error codes
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'AI service is busy. Please try again in a moment.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: 'AI service temporarily unavailable.' }),
          { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      throw new Error(`AI API error: ${response.status}`);
    }

    const data = await response.json();
    const assistantMessage = data.choices[0]?.message?.content || 'Sorry, I could not process your request.';

    return new Response(JSON.stringify({ message: assistantMessage }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error: unknown) {
    console.error('Error in ai-chat function:', error);
    const errorMessage = error instanceof Error ? error.message : 'An error occurred';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});
