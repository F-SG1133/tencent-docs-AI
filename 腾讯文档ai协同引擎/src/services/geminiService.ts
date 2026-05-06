import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export const geminiService = {
  /**
   * Suggests the next part of a sentence based on context
   */
  async getAutocomplete(context: string): Promise<string> {
    try {
      const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
      const prompt = `You are a professional document assistant. Based on the following document context, provide a natural and detailed continuation. 
      The continuation should be 2-3 sentences long or a complete meaningful paragraph. 
      Return ONLY the suggested text, without any introductory phrases or quotes.
      
      Context: "${context}"`;
      
      const result = await model.generateContent(prompt);
      return result.response.text().trim();
    } catch (error) {
      console.error("Autocomplete error:", error);
      return "";
    }
  },

  /**
   * Analyzes document for structure, logic, and progress
   */
  async analyzeDocument(content: string) {
    try {
      const model = genAI.getGenerativeModel({ 
        model: "gemini-2.0-flash",
        generationConfig: { responseMimeType: "application/json" }
      });
      const prompt = `Analyze this document content and provide:
      1. Completion percentage (0-100)
      2. Identified missing sections or risks
      3. A list of 3 auto-generated To-Do items with suggested roles.
      
      Return as JSON: { "progress": number, "risks": string[], "tasks": Array<{title: string, role: string}> }
      Content: "${content}"`;

      const result = await model.generateContent(prompt);
      return JSON.parse(result.response.text());
    } catch (error) {
      console.error("Analysis error:", error);
      return { progress: 0, risks: ["分析失败"], tasks: [] };
    }
  },

  /**
   * Aggregates comments into a summary card
   */
  async aggregateComments(comments: string[]): Promise<string> {
    try {
      const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
      const prompt = `The following are user comments on a document. Merge duplicates and summarize the core actionable feedback into a single concise paragraph.
      Comments: ${comments.join("; ")}`;
      
      const result = await model.generateContent(prompt);
      return result.response.text().trim();
    } catch (error) {
      return "无法总结评论内容";
    }
  }
};
