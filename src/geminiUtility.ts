import { GoogleGenerativeAI } from "@google/generative-ai";

// Ensure your key is pasted here
const API_KEY = "AIzaSyDyoywl-DWcYD9AQ0JOogODUqaL0nSV8Go"; 

const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

// Notice the ": string" part below. That fixes the strict mode error.
export async function sendMessageToGemini(userMessage: string) {
  try {
    const result = await model.generateContent(userMessage);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Error:", error);
    return "Error: Check your API key or internet connection.";
  }
}