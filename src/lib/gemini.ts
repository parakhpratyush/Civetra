import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
if (!apiKey) {
  console.error("VITE_GEMINI_API_KEY is missing from .env");
}

export function getAIModel(modelName = "gemini-flash-latest", systemInstruction?: string) {
  const genAI = new GoogleGenerativeAI(apiKey);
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
- category: BE EXTREMELY SPECIFIC. Do NOT use generic terms like "Infrastructure", "Sanitation", or "General Issue". You MUST identify the exact physical problem.
- severity: "Low", "Medium", "High", or "Critical".
- title: A very short, punchy, and descriptive title.
- tags: Array of 2-3 relevant tags.

User Description: ${description || "No description provided."}`;

  let contents: any[] = [prompt];

  if (imageBase64) {
    const base64Data = imageBase64.split(",")[1] || imageBase64;
    contents.push({
      inlineData: {
        data: base64Data,
        mimeType: "image/jpeg"
      }
    });
  }

  const result = await model.generateContent(contents);
  const text = result.response.text();
  return JSON.parse(text || "{}");
}

export async function moderateContent(text: string, imageBase64?: string) {
  const model = getAIModel();
  const prompt = `You are a strict, enterprise-grade civic platform content moderator.
Analyze the following text and optional image for any of the following violations:
1. NSFW, nudity, or sexually explicit content
2. Hate speech, racism, or severe profanity
3. Extreme violence or gore
4. Spam or highly irrelevant content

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
      inlineData: {
        data: base64Data,
        mimeType: "image/jpeg"
      }
    });
  }

  try {
    const result = await model.generateContent(contents);
    const resultText = result.response.text();
    return JSON.parse(resultText || "{}");
  } catch (error) {
    return { approved: true, reason: "AI Moderation Unavailable - Failed Open" };
  }
}

export async function getIconForCategory(category: string, description: string) {
  const model = getAIModel();
  const prompt = `You are an expert at assigning the most accurate single emoji icon to a civic issue report.
Given the category and description of the issue below, return ONLY a JSON object containing a single field "icon" with the emoji.

Category: ${category}
Description: ${description || "No description provided."}
Example response: {"icon": "🕳️"}`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();
  return JSON.parse(text || "{}");
}

export async function chatWithBot(message: string, history: any[]) {
  const model = getAIModel("gemini-flash-latest", "You are CivicBot, the dedicated AI assistant for the Civetra platform.");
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

  try {
    const chatSession = model.startChat({ history: validHistory });
    const result = await chatSession.sendMessage(message || " ");
    return { reply: result.response.text() };
  } catch (error) {
    return { reply: "I am currently resting! But you can report issues directly." };
  }
}

export async function generateInsights(issuesSummary: string) {
  const model = getAIModel();
  const prompt = `You are an expert AI City Planner for the platform 'Civetra'. Given the following summary of recent civic issues, generate 2 high-level predictive insights.
Title should be bold and under 40 chars. Description under 120 chars.

Recent Issues Summary:
${issuesSummary || "No recent issues."}

Return ONLY a JSON array containing exactly 2 objects:
- title: string
- description: string
- iconType: "alert" or "zap"`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    return { insights: JSON.parse(text || "[]") };
  } catch (error) {
    return { insights: [] };
  }
}
