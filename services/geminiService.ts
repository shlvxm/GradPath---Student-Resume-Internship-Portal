
import { GoogleGenAI, Type } from "@google/genai";
import { ResumeData } from "../types";

/**
 * Polishes resume content using Gemini AI.
 */
export async function polishResumeContent(content: string, type: 'objective' | 'description'): Promise<string> {
  // Creating a new instance to ensure we use the current API key from process.env
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const instruction = type === 'objective' 
    ? "You are a professional resume writer. Rewrite the following student career objective to be more professional, impact-oriented, and ATS-friendly. Keep it to 2-3 sentences."
    : "You are a career coach. Rewrite the following project or work experience description using bullet points, strong action verbs, and quantifiable results where possible. Make it ATS-friendly.";

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: content,
    config: {
      systemInstruction: instruction,
      temperature: 0.7,
    },
  });

  return response.text || content;
}

/**
 * Performs an ATS (Applicant Tracking System) check on the resume.
 */
export async function analyzeResumeATS(resume: ResumeData): Promise<any> {
  // Creating a new instance to ensure we use the current API key from process.env
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `Analyze this resume for ATS compatibility and professional impact: ${JSON.stringify(resume)}`;
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      systemInstruction: "You are an expert recruiter. Analyze the resume and provide a JSON response with: score (0-100), feedback (array of strings), and missingKeywords (array of potential industry keywords).",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.NUMBER },
          feedback: { type: Type.ARRAY, items: { type: Type.STRING } },
          missingKeywords: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["score", "feedback", "missingKeywords"]
      }
    },
  });

  return JSON.parse(response.text || '{}');
}

/**
 * Matches a resume against a job description.
 */
export async function matchJobDescription(resume: ResumeData, jd: string): Promise<any> {
  // Creating a new instance to ensure we use the current API key from process.env
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `Resume: ${JSON.stringify(resume)}\n\nJob Description: ${jd}`;
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      systemInstruction: "Compare the resume against the job description. Provide a JSON response with: matchPercentage (0-100), keyStrengths (array), gaps (array), and tailorSuggestions (array).",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          matchPercentage: { type: Type.NUMBER },
          keyStrengths: { type: Type.ARRAY, items: { type: Type.STRING } },
          gaps: { type: Type.ARRAY, items: { type: Type.STRING } },
          tailorSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["matchPercentage", "keyStrengths", "gaps", "tailorSuggestions"]
      }
    },
  });

  return JSON.parse(response.text || '{}');
}

/**
 * Runs a generic AI tool prompt with system instructions.
 */
export async function runAITool(prompt: string, instruction: string): Promise<string> {
  // Creating a new instance to ensure we use the current API key from process.env
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      systemInstruction: instruction,
    },
  });

  return response.text || '';
}

/**
 * Enhances/Upscales an image using Gemini AI.
 * Uses gemini-3-pro-image-preview for high-quality (4K) image editing.
 */
export async function enhanceImage(base64: string, mimeType: string): Promise<string> {
  // Always create a new instance to use the current API key context
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-image-preview',
    contents: {
      parts: [
        {
          inlineData: {
            data: base64,
            mimeType: mimeType,
          },
        },
        {
          text: 'Please upscale this image to 4K quality. Enhance all details, clarity, and textures while preserving the original composition and lighting.',
        },
      ],
    },
    config: {
      imageConfig: {
        imageSize: "4K",
        aspectRatio: "1:1"
      }
    }
  });

  // Extracting the image part from the response candidates as per guidelines
  if (response.candidates?.[0]?.content?.parts) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        const base64EncodeString: string = part.inlineData.data;
        const outMimeType: string = part.inlineData.mimeType || 'image/png';
        return `data:${outMimeType};base64,${base64EncodeString}`;
      }
    }
  }

  throw new Error("No image data returned from AI enhancement module.");
}
