import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey || "");

function getAIModel(modelName = "gemini-flash-latest", systemInstruction?: string) {
  if (!apiKey) console.warn("VITE_GEMINI_API_KEY is missing from .env");
  
  try {
    return genAI.getGenerativeModel({ 
      model: modelName,
      systemInstruction: systemInstruction 
    });
  } catch (e) {
    console.warn(`Failed to init ${modelName}, falling back to gemini-pro`);
    return genAI.getGenerativeModel({ 
      model: "gemini-pro",
      systemInstruction: systemInstruction 
    });
  }
}

export async function categorizeIssue(description: string, imageBase64?: string) {
  const model = getAIModel();
  const prompt = `Analyze this civic issue report and extract the following in JSON format:
- category: BE EXTREMELY SPECIFIC. Do NOT use generic terms like "Infrastructure", "Sanitation", or "General Issue". You MUST identify the exact physical problem (e.g., "Landfill", "Garbage Dump", "Illegal Dumping", "Pothole", "Broken Streetlight", "Water Pipe Leakage", "Sewer Overflow", "Fallen Tree"). If it's a massive pile of waste, it is a "Landfill" or "Garbage Dump".
- severity: "Low", "Medium", "High", or "Critical".
- title: A very short, punchy, and descriptive title. Do NOT use generic words like "Issue" or "Problem" in the title (e.g., "Massive Landfill at Ghazipur" instead of "General Issue").
- tags: Array of 2-3 relevant tags.

User Description: ${description || "No description provided."}`;

  let contents: any[] = [prompt];
  if (imageBase64) {
    const base64Data = imageBase64.split(",")[1] || imageBase64;
    contents.push({
      inlineData: { data: base64Data, mimeType: "image/jpeg" }
    });
  }

  const result = await model.generateContent(contents);
  const text = await result.response.text();
  // Attempt to strip markdown formatting if any
  const cleanedText = text.replace(/```json/g, "").replace(/```/g, "").trim();
  return JSON.parse(cleanedText || "{}");
}

export async function moderateContent(text: string, imageBase64?: string) {
  const model = getAIModel();
  const prompt = `You are a strict, enterprise-grade civic platform content moderator.
Analyze the following text and optional image for any of the following violations:
1. NSFW, nudity, or sexually explicit content
2. Hate speech, racism, or severe profanity
3. Extreme violence or gore
4. Spam or highly irrelevant content (this is a civic issue reporting platform for a city)

Text to analyze: "${text || "No text provided."}"

Respond strictly with a JSON object in this format:
{
  "approved": boolean,
  "reason": "String explaining why it was rejected, or 'Approved' if safe."
}`;

  let contents: any[] = [prompt];
  if (imageBase64) {
    const base64Data = imageBase64.split(",")[1] || imageBase64;
    contents.push({
      inlineData: { data: base64Data, mimeType: "image/jpeg" }
    });
  }

  try {
    const result = await model.generateContent(contents);
    const resultText = await result.response.text();
    const cleanedText = resultText.replace(/```json/g, "").replace(/```/g, "").trim();
    return JSON.parse(cleanedText || "{}");
  } catch (error) {
    console.error("Gemini Moderation Error:", error);
    return { approved: true, reason: "AI Moderation Unavailable - Failed Open" };
  }
}

let latestInsightsCache = [
  { title: "Community Resilience Peak", description: "AI analysis indicates a 24% increase in proactive community reporting.", iconType: "zap" },
  { title: "Smart City Infrastructure", description: "Monitoring urban patterns to optimize city resource allocation in real-time.", iconType: "alert" }
];

export async function generateInsights(issuesSummary: string) {
  const model = getAIModel();
  const prompt = `You are an expert AI City Planner for the platform 'Civetra'. Given the following summary of recent civic issues, generate 2 high-level predictive insights.
If data is empty, generate 2 general but realistic civic foresight insights for a modern smart city.
Title should be bold and under 40 chars. Description under 120 chars.

Recent Issues Summary:
${issuesSummary || "No recent issues (Database is currently empty/new)."}

Return ONLY a JSON array containing exactly 2 objects:
- title: string
- description: string
- iconType: "alert" or "zap"`;

  try {
    const result = await model.generateContent(prompt);
    const text = await result.response.text();
    const cleanedText = text.replace(/```json/g, "").replace(/```/g, "").trim();
    const parsed = JSON.parse(cleanedText || "[]");
    if (Array.isArray(parsed) && parsed.length > 0) {
      latestInsightsCache = parsed.slice(0, 2);
    }
    return { insights: latestInsightsCache };
  } catch (error) {
    console.warn("Insights generation failed, using cached:", error);
    return { insights: latestInsightsCache };
  }
}

export function getLatestInsights() {
  return { insights: latestInsightsCache };
}

export async function chatWithBot(message: string, history: any[]) {
  const model = getAIModel("gemini-flash-latest", "You are CivicBot, the dedicated AI assistant for the Civetra platform. Your primary mission is to help citizens understand civic issues, report problems like potholes or waste, and learn about the community resolution process. \n\nIMPORTANT BEHAVIOR: \n1. If a user asks about politics, world leaders, or off-topic political figures, politely but firmly redirect them: 'I am here to focus on improving our local community and infrastructure. Let's keep the conversation on civic issues!' \n2. Keep your responses concise, friendly, and helpful. \n3. Format your responses with markdown.");

  let validHistory: any[] = [];
  let lastRole = null;

  for (const msg of history || []) {
    const role = msg.role === 'bot' ? 'model' : 'user';
    const text = msg.text || " ";
    if (validHistory.length === 0 && role === 'model') continue;

    if (role === lastRole) {
      validHistory[validHistory.length - 1].parts[0].text += "\n\n" + text;
    } else {
      validHistory.push({ role, parts: [{ text }] });
      lastRole = role;
    }
  }

  const chatSession = model.startChat({
    history: validHistory,
    generationConfig: { maxOutputTokens: 1000 }
  });

  const result = await chatSession.sendMessage(message || " ");
  return { reply: await result.response.text() };
}
