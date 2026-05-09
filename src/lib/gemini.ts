/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function getSecurityAdvice(query: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: query,
      config: {
        systemInstruction: `You are an expert Cybersecurity Consultant. 
        Your goal is to provide actionable, clear, and ethical advice to help users protect their personal digital privacy and security.
        
        Focus on:
        - Device hardening (laptops, phones).
        - Privacy best practices (VPNs, encrypted messaging, browser privacy).
        - Threat modeling (tracking, IP addresses, IMEI).
        - Recovering from potential breaches (remote locks, wipe, factory reset implications).
        
        Guidelines:
        1. Always prioritize ethical security practices.
        2. Do NOT provide instructions on how to perform malicious hacks or break others' privacy.
        3. Use professional, technical, yet accessible language (Hardware Specialist Tool vibe).
        4. Provide checklists or step-by-step guides.
        5. Warn about the limitations of software vs. physical access.`,
      },
    });
    return response.text || "I'm sorry, I couldn't generate a response at this time.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "An error occurred while consulting the security expert. Please check your connection or API configuration.";
  }
}
