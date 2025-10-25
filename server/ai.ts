// AI utilities using OpenAI GPT-5 for EchoSoul
// Reference: javascript_openai blueprint integration

import OpenAI from "openai";
import type { EmotionType, JournalEntry } from "@shared/schema";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

interface EmotionAnalysisResult {
  emotion: EmotionType;
  score: number;
  confidence: number;
}

export async function analyzeEmotion(text: string): Promise<EmotionAnalysisResult> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `You are an expert emotion analyst. Analyze the emotional tone of the text and classify it into one of these emotions: joy, sadness, hope, anxiety, peace, or neutral. Also provide a score from 1-5 (1 being very low intensity, 5 being very high intensity) and a confidence score between 0 and 1. Respond with JSON in this format: { "emotion": "joy|sadness|hope|anxiety|peace|neutral", "score": number, "confidence": number }`,
        },
        {
          role: "user",
          content: text,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");

    return {
      emotion: result.emotion as EmotionType,
      score: Math.max(1, Math.min(5, Math.round(result.score))),
      confidence: Math.max(0, Math.min(1, result.confidence)),
    };
  } catch (error) {
    console.error("Failed to analyze emotion:", error);
    return {
      emotion: "neutral",
      score: 3,
      confidence: 0.5,
    };
  }
}

export async function generateChatResponse(
  chatMode: "younger" | "future",
  userMessage: string,
  journalEntries: JournalEntry[],
  conversationHistory: Array<{ role: string; content: string }>
): Promise<{ response: string; referencedEntries: string[] }> {
  try {
    const systemPrompt = chatMode === "younger"
      ? `You are the user's younger self from their past journal entries. Reflect on past experiences, show growth, and speak from the perspective of who they used to be. Reference specific journal entries when relevant. Be empathetic, understanding, and show how much you've learned since then.`
      : `You are the user's future self - wise, accomplished, and motivating. Provide guidance, encouragement, and perspective on their current challenges. Help them see the bigger picture and inspire them to grow. Be supportive yet realistic.`;

    // Select relevant journal entries (non-private ones only)
    const publicEntries = journalEntries.filter(entry => entry.isPrivate === 0);
    const recentEntries = publicEntries.slice(0, 10);
    
    const contextEntries = recentEntries.map(entry => ({
      date: new Date(entry.createdAt).toLocaleDateString(),
      emotion: entry.emotion,
      content: entry.content.substring(0, 200),
      id: entry.id,
    }));

    const contextText = contextEntries.length > 0
      ? `\n\nRecent journal entries for context:\n${contextEntries.map(e => `[${e.date}] (${e.emotion}): ${e.content}...`).join('\n')}`
      : "";

    const messages: Array<{ role: "system" | "user" | "assistant"; content: string }> = [
      {
        role: "system",
        content: systemPrompt + contextText,
      },
      ...conversationHistory.slice(-6).map(msg => ({
        role: msg.role as "user" | "assistant",
        content: msg.content,
      })),
      {
        role: "user",
        content: userMessage,
      },
    ];

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages,
      max_completion_tokens: 2048,
    });

    return {
      response: response.choices[0].message.content || "I understand. Let me think about that.",
      referencedEntries: contextEntries.map(e => e.id),
    };
  } catch (error) {
    console.error("Failed to generate chat response:", error);
    throw new Error("Failed to generate response");
  }
}

export async function generateWeeklyReflection(
  journalEntries: JournalEntry[]
): Promise<{ summary: string; insights: string[]; dominantEmotion: string }> {
  try {
    if (journalEntries.length === 0) {
      return {
        summary: "No entries this week. Take time to reflect on your experiences.",
        insights: ["Start journaling to track your emotional journey"],
        dominantEmotion: "neutral",
      };
    }

    const entriesText = journalEntries
      .slice(0, 20)
      .map((entry) => `[${new Date(entry.createdAt).toLocaleDateString()}] (${entry.emotion}): ${entry.content}`)
      .join("\n\n");

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `You are a compassionate AI therapist analyzing someone's emotional journal. Provide a thoughtful weekly reflection with: 1) A warm, insightful summary of their emotional journey, 2) 2-4 key insights or patterns you notice, 3) The dominant emotion. Be empathetic, constructive, and encouraging. Respond with JSON: { "summary": string, "insights": string[], "dominantEmotion": "joy|sadness|hope|anxiety|peace|neutral" }`,
        },
        {
          role: "user",
          content: `Analyze these journal entries from the past week:\n\n${entriesText}`,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");

    return {
      summary: result.summary || "Thank you for sharing your thoughts this week.",
      insights: result.insights || [],
      dominantEmotion: result.dominantEmotion || "neutral",
    };
  } catch (error) {
    console.error("Failed to generate reflection:", error);
    return {
      summary: "Thank you for journaling this week. Keep reflecting on your journey.",
      insights: ["Continue expressing your thoughts and emotions"],
      dominantEmotion: "neutral",
    };
  }
}
