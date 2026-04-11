import dotenv from "dotenv";
import vm from "node:vm";

dotenv.config();

if (!process.env.GEMINI_API_KEY) {
  throw new Error("Missing GEMINI_API_KEY environment variable.");
}

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-1.5-flash";
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta";

const MODEL_CANDIDATES = [
  GEMINI_MODEL,
  "gemini-2.0-flash",
  "gemini-1.5-flash-002",
  "gemini-1.5-flash",
  "gemini-flash-latest"
].filter((modelName, index, arr) => modelName && arr.indexOf(modelName) === index);

const isModelNotFoundError = (error) => {
  const message = String(error?.message || "").toLowerCase();
  return message.includes("404") || message.includes("not found") || message.includes("models/");
};

/**
 * Core function to handle API calls with fallback logic
 */
const generateWithModelFallback = async (prompt) => {
  let lastError;

  for (const modelName of MODEL_CANDIDATES) {
    try {
      const response = await fetch(
        `${GEMINI_API_BASE}/models/${modelName}:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              response_mime_type: "application/json"
            }
          })
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        if (response.status === 404) throw new Error(`Model ${modelName} not found`);
        if (response.status === 429 || response.status === 503) throw new Error(`Retryable error`);
        throw new Error(`Gemini API error ${response.status}: ${errorText}`);
      }

      const result = await response.json();
      return { result, modelName };
    } catch (error) {
      lastError = error;
      if (isModelNotFoundError(error) || error.message.includes("Retryable")) {
        console.warn(`Retrying with next model after error on ${modelName}`);
        continue;
      }
      throw error;
    }
  }
  throw lastError;
};

const getResponseText = (aiResult) => {
  if (!aiResult) return null;
  const candidates = aiResult.candidates || aiResult.result?.candidates;
  if (candidates && candidates.length > 0) {
    return candidates[0].content?.parts?.map((part) => part.text || "").join("") || "";
  }
  return typeof aiResult === "string" ? aiResult : JSON.stringify(aiResult);
};

const parseLooseJsonObject = (text) => {
  const cleanedText = String(text || "").replace(/```json/gi, "").replace(/```/g, "").trim();
  try {
    return JSON.parse(cleanedText);
  } catch {
    const start = cleanedText.indexOf("{");
    const end = cleanedText.lastIndexOf("}");
    if (start === -1 || end === -1) return {};
    const jsonLike = cleanedText.substring(start, end + 1);
    return vm.runInNewContext(`(${jsonLike})`, {}, { timeout: 1000 });
  }
};

/**
 * Optimized Parallel Test Case Generation
 */
export const generateTestCases = async (input, testType = "unit", options = {}) => {
  try {
    const { module, caseCount, coverage } = options;

    // Split into 3 specialized prompts for parallel execution
    const testCasesPrompt = `Generate exactly ${caseCount || 10} professional ${testType} test cases for this code/feature: ${input}. 
    Return ONLY JSON: { "testCases": [ { "id", "title", "description", "category", "priority", "testSteps", "input", "expectedResult", "testCode", "severity" } ] }`;

    const analysisPrompt = `Analyze the repository structure and data flow for this input: ${input}. 
    Return ONLY JSON: { "analysis": { "structure", "entryPoints", "apiEndpoints", "dataFlow", "dependencies", "envVars" } }`;

    const metricsPrompt = `Provide code quality insights, coverage metrics (%), and security improvements for: ${input}. 
    Return ONLY JSON: { "insights": {}, "metrics": {}, "extras": {}, "summary": {} }`;

    console.log("🚀 Starting parallel AI generation...");
    
    // Fire all 3 requests simultaneously
    const [testRes, analysisRes, metricsRes] = await Promise.all([
      generateWithModelFallback(testCasesPrompt),
      generateWithModelFallback(analysisPrompt),
      generateWithModelFallback(metricsPrompt)
    ]);

    const testData = parseLooseJsonObject(getResponseText(testRes.result));
    const analysisData = parseLooseJsonObject(getResponseText(analysisRes.result));
    const metricsData = parseLooseJsonObject(getResponseText(metricsRes.result));

    return {
      success: true,
      model: testRes.modelName,
      data: {
        testCases: testData.testCases || [],
        analysis: analysisData.analysis || {},
        insights: metricsData.insights || {},
        metrics: metricsData.metrics || {},
        extras: metricsData.extras || {},
        summary: metricsData.summary || {}
      },
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error("Parallel Generation Error:", error);
    return { success: false, error: error.message };
  }
};

/**
 * Standard AI utility functions
 */
export const analyzeCode = async (code) => {
  const prompt = `Analyze this code for bugs, performance, and security: \n${code}\nReturn JSON with: issues, performance, security, bestPractices, suggestions, overallScore`;
  const { result, modelName } = await generateWithModelFallback(prompt);
  return { success: true, model: modelName, data: parseLooseJsonObject(getResponseText(result)) };
};

export const chatWithAI = async (message, context = "") => {
  const prompt = context ? `Context: ${context}\n\nQuestion: ${message}` : message;
  const { result, modelName } = await generateWithModelFallback(prompt);
  return { success: true, model: modelName, response: getResponseText(result) };
};

export const generateDocumentation = async (code) => {
  const prompt = `Document this code: \n${code}\nReturn JSON with: description, parameters, examples, edgeCases, notes`;
  const { result, modelName } = await generateWithModelFallback(prompt);
  return { success: true, model: modelName, data: parseLooseJsonObject(getResponseText(result)) };
};

export const generateCode = async (requirement, language = "javascript") => {
  const prompt = `Generate ${language} code for: ${requirement}. Return JSON with: code, usage, tests, notes`;
  const { result, modelName } = await generateWithModelFallback(prompt);
  return { success: true, model: modelName, data: parseLooseJsonObject(getResponseText(result)) };
};

export const optimizeCode = async (code) => {
  const prompt = `Optimize this code: \n${code}\nReturn JSON with: timeComplexity, spaceComplexity, suggestions, optimizedCode, improvementPercentage`;
  const { result, modelName } = await generateWithModelFallback(prompt);
  return { success: true, model: modelName, data: parseLooseJsonObject(getResponseText(result)) };
};

export default {
  generateTestCases,
  generateDocumentation,
  analyzeCode,
  generateCode,
  optimizeCode,
  chatWithAI
};