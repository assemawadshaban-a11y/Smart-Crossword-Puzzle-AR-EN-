
import { GoogleGenAI, Type } from "@google/genai";
import { PuzzleData, Difficulty } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const PUZZLE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "A catchy title for the crossword." },
    gridSize: { type: Type.INTEGER, description: "Size of the square grid (e.g., 8, 10, 12)." },
    words: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          word: { type: Type.STRING, description: "The word to be guessed." },
          clue: { type: Type.STRING, description: "A clever clue for the word." },
          x: { type: Type.INTEGER, description: "Starting column (0-indexed)." },
          y: { type: Type.INTEGER, description: "Starting row (0-indexed)." },
          direction: { type: Type.STRING, description: "'across' or 'down'" }
        },
        required: ["word", "clue", "x", "y", "direction"]
      }
    }
  },
  required: ["title", "gridSize", "words"]
};

export async function generateCrossword(
  difficulty: Difficulty,
  language: 'ar' | 'en'
): Promise<PuzzleData> {
  const size = difficulty === 'easy' ? 8 : difficulty === 'medium' ? 10 : 12;
  const langPrompt = language === 'ar' ? "Arabic" : "English";
  
  const prompt = `Generate a high-quality ${langPrompt} crossword puzzle for ${difficulty} difficulty. 
  The grid size should be exactly ${size}x${size}. 
  Ensure words intersect properly.
  Use common, fun, and culturally relevant ${langPrompt} vocabulary.
  Return a valid JSON structure matching the required schema.
  Make sure 'x' and 'y' are within bounds (0 to ${size - 1}).`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: PUZZLE_SCHEMA,
      },
    });

    const data = JSON.parse(response.text || "{}");
    
    // Simple validation to ensure we have words and positions
    if (!data.words || data.words.length === 0) {
      throw new Error("Invalid puzzle data received from AI");
    }

    // Assign numbers to words based on position
    const sortedWords = [...data.words].sort((a, b) => {
      if (a.y !== b.y) return a.y - b.y;
      return a.x - b.x;
    });

    let currentNum = 1;
    const numberedWords = sortedWords.map((w, idx) => {
      // Logic to assign same number if they share starting cell
      const shared = sortedWords.find((other, oIdx) => oIdx < idx && other.x === w.x && other.y === w.y);
      if (shared) {
        return { ...w, id: `${idx}`, number: shared.number };
      }
      return { ...w, id: `${idx}`, number: currentNum++ };
    });

    return { ...data, words: numberedWords };
  } catch (error) {
    console.error("Error generating crossword:", error);
    throw error;
  }
}
