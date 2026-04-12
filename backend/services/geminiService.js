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
  "gemini-2.5-flash",
  "gemini-2.0-flash",
  "gemini-2.0-flash-001",
  "gemini-flash-latest",
  "gemini-2.0-flash-lite",
  "gemini-2.0-flash-lite-001"
].filter((modelName, index, arr) => modelName && arr.indexOf(modelName) === index);

const isModelNotFoundError = (error) => {
  const message = String(error?.message || "").toLowerCase();
  return message.includes("404") || message.includes("not found") || message.includes("models/");
};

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
            contents: [
              {
                parts: [{ text: prompt }]
              }
            ]
          })
        }
      );

      if (!response.ok) {
        const errorText = await response.text();

        if (response.status === 404) {
          throw new Error(`Model ${modelName} not found: ${errorText}`);
        }

        if (response.status === 429 || response.status === 503) {
          throw new Error(
            `Retryable Gemini error on ${modelName} (HTTP ${response.status}): ${errorText}`
          );
        }

        throw new Error(`Gemini API error ${response.status}: ${errorText}`);
      }

      const result = await response.json();
      return { result, modelName };
    } catch (error) {
      lastError = error;
      const message = String(error?.message || "");
      const isRetryable = message.includes("Retryable Gemini error");

      if (isModelNotFoundError(error) || isRetryable) {
        console.warn(`Gemini model unavailable: ${modelName}. Trying next model.`);
        continue;
      }
      throw error;
    }
  }

  throw new Error(
    `No supported Gemini model found. Checked: ${MODEL_CANDIDATES.join(", ")}. Last error: ${lastError?.message || "Unknown error"}`
  );
};

const getResponseText = (aiResult) => {
  if (!aiResult) return null;
  const response = aiResult.response || aiResult;
  if (typeof response.text === "function") {
    try {
      return response.text();
    } catch (error) {
      console.warn("Could not call response.text(), falling back", error);
    }
  }

  if (response.candidates && response.candidates.length > 0) {
    return response.candidates
      .map((candidate) =>
        candidate.content?.parts?.map((part) => part.text || "").join("")
      )
      .join("\n");
  }

  return JSON.stringify(response);
};

const parseLooseJsonObject = (text) => {
  const cleanedText = String(text || "")
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  const start = cleanedText.indexOf("{");
  const end = cleanedText.lastIndexOf("}");
  if (start === -1 || end === -1) {
    throw new Error("No JSON object found in AI response");
  }

  const jsonLike = cleanedText.substring(start, end + 1);

  try {
    return JSON.parse(jsonLike);
  } catch {
    // Gemini can return JS-style object literals (Number.*, NaN, Infinity, undefined).
    // Evaluate in a sandboxed context to coerce into a plain object.
    return vm.runInNewContext(`(${jsonLike})`, {}, { timeout: 1000 });
  }
};

/**
 * Generate test cases using Gemini AI
 * @param {string} input - The code snippet or feature description to generate tests for
 * @param {string} testType - Type of tests (unit, integration, edge-case)
 * @param {Object} options - Additional options (module, caseCount, coverage, settings)
 * @returns {Promise<Object>} Generated test cases
 */
export const generateTestCases = async (input, testType = "unit", options = {}) => {
  try {
    const { module, caseCount, coverage, settings } = options;
    
    const prompt = `
You are an expert software testing engineer and repository analyzer. Generate advanced, professional ${testType} test cases and repository insights for the following input.

Input: ${input}
Module: ${module || 'General'}
Test Type: ${testType}
Number of cases: ${caseCount || '10'}
Coverage: ${coverage || 'Standard'}
Settings: ${JSON.stringify(settings || {})}

REQUIREMENTS FOR TEST GENERATION:
1. VALIDATION TESTS: Include tests for missing fields, empty input, and invalid formats (e.g., email).
2. ERROR TESTS: Include tests for dependency failures (e.g., database, email service) and missing environment variables.
3. EDGE CASES: Include tests for empty request bodies, large payloads, and boundary values.
4. SECURITY TESTS: Include tests for script injection (XSS), SQL injection, and malformed input.
5. CODE QUALITY:
   - Use 'beforeEach' and 'afterEach' for setup and teardown.
   - Create reusable mock helpers and utility functions.
   - Ensure clean, consistent, and well-documented code.
   - Remove duplicate setup logic.
6. FRAMEWORK: Use Jest with Supertest for integration tests if applicable.

REQUIREMENTS FOR REPOSITORY ANALYSIS (if input is code/repo):
1. PROJECT STRUCTURE: Identify the likely project layout and key directories.
2. ENTRY POINTS: Determine the main entry points (e.g., server.js, app.js).
3. API ENDPOINTS: List identified or suggested API endpoints with their methods.
4. DATA FLOW: Describe the flow from request -> handler -> service -> response.
5. DEPENDENCIES: List key dependencies and required environment variables.

REQUIREMENTS FOR CODE REVIEW & METRICS:
1. INSIGHTS: Detect missing validation, tight coupling, and suggest architecture improvements (e.g., service separation).
2. METRICS: Provide a coverage estimate (%) and highlight untested or risky areas.
3. SECURITY IMPROVEMENTS: Suggest rate limiting, input sanitization, and other security best practices.

IMPORTANT: Return ONLY a valid JSON object with NO additional text, markdown, or explanations.

JSON Structure:
{
  "testCases": [
    {
      "id": "TC_001",
      "title": "Title",
      "description": "Description",
      "category": "validation|error|edge|security|positive|negative",
      "priority": "high|medium|low",
      "preconditions": ["Prerequisites"],
      "testSteps": ["Step 1", "Step 2"],
      "input": { "parameters": "Data", "environment": "Env" },
      "expectedResult": { "output": "Output", "assertions": ["Assertions"] },
      "testCode": "describe('...', () => { beforeEach(() => { ... }); it('...', () => { ... }); });",
      "severity": "critical|high|medium|low"
    }
  ],
  "analysis": {
    "structure": "Project structure description",
    "entryPoints": ["list of entry points"],
    "apiEndpoints": [{"path": "/api/...", "method": "POST", "description": "..."}],
    "dataFlow": "request -> handler -> service -> response",
    "dependencies": ["list"],
    "envVars": ["list"]
  },
  "insights": {
    "missingValidation": ["list"],
    "tightCoupling": ["list"],
    "suggestions": ["list"]
  },
  "metrics": {
    "coverageEstimate": "85%",
    "riskyAreas": ["list of files or modules"]
  },
  "extras": {
    "integrationSuggestions": ["Supertest usage", "DB mocking"],
    "securityImprovements": ["Rate limiting", "Helmet.js", "Joi validation"]
  },
  "summary": {
    "totalTests": 10,
    "coverage": "Detailed coverage info",
    "framework": "Jest",
    "estimatedExecutionTime": "2-3 minutes"
  }
}
`;

    const { result, modelName } = await generateWithModelFallback(prompt);
    const text = getResponseText(result);
    
    if (!text) {
      return {
        success: false,
        error: "Empty response from Gemini model.",
        rawResponse: result,
        timestamp: new Date().toISOString()
      };
    }

    try {
      const parsedData = parseLooseJsonObject(text);
      return {
        success: true,
        model: modelName,
        data: parsedData,
        timestamp: new Date().toISOString()
      };
    } catch (parseError) {
      console.error("JSON Parse Error:", parseError, "Raw Text:", text);
      return {
        success: false,
        error: "Failed to parse AI response as JSON: " + parseError.message,
        rawText: text,
        timestamp: new Date().toISOString()
      };
    }
  } catch (error) {
    console.error("Error generating test cases:", error);
    return {
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
};

/**
 * Generate code documentation using Gemini AI
 * @param {string} code - Code to document
 * @returns {Promise<Object>} Generated documentation
 */
export const generateDocumentation = async (code) => {
  try {
    const prompt = `
You are a technical documentation expert. Generate clear and comprehensive documentation for the following code:

\`\`\`
${code}
\`\`\`

Please provide:
1. Function/Class description
2. Parameters and return types
3. Usage examples
4. Edge cases and limitations
5. Related functions (if any)

Format the response as JSON with keys: description, parameters, examples, edgeCases, notes
`;

    const { result, modelName } = await generateWithModelFallback(prompt);
    const text = getResponseText(result);

    if (!text) {
      return {
        success: false,
        error: "Empty response from Gemini model.",
        rawResponse: result,
        timestamp: new Date().toISOString()
      };
    }

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const docData = jsonMatch ? JSON.parse(jsonMatch[0]) : { raw: text };
    
    return {
      success: true,
      model: modelName,
      data: docData,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error("Error generating documentation:", error);
    return {
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
};

/**
 * Analyze code for potential issues
 * @param {string} code - Code to analyze
 * @returns {Promise<Object>} Analysis results
 */
export const analyzeCode = async (code) => {
  try {
    const prompt = `
You are a code quality expert. Analyze the following code for:
1. Potential bugs or issues
2. Performance problems
3. Security vulnerabilities
4. Best practices violations
5. Refactoring suggestions

Code to analyze:
\`\`\`
${code}
\`\`\`

Return JSON with keys: issues, performance, security, bestPractices, suggestions, overallScore (1-10)
`;

    const { result, modelName } = await generateWithModelFallback(prompt);
    const text = getResponseText(result);
    
    if (!text) {
      return {
        success: false,
        error: "Empty response from Gemini model.",
        rawResponse: result,
        timestamp: new Date().toISOString()
      };
    }

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const analysisData = jsonMatch ? JSON.parse(jsonMatch[0]) : { raw: text };
    
    return {
      success: true,
      model: modelName,
      data: analysisData,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error("Error analyzing code:", error);
    return {
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
};

/**
 * Generate code based on requirements
 * @param {string} requirement - Description of what to generate
 * @param {string} language - Programming language
 * @returns {Promise<Object>} Generated code
 */
export const generateCode = async (requirement, language = "javascript") => {
  try {
    const prompt = `
You are an expert ${language} developer. Generate clean, well-documented code based on the following requirement:

Requirement: ${requirement}

Please provide:
1. Complete, working code
2. Comments explaining key parts
3. Example usage
4. 2-3 basic test cases

Format response as JSON with keys: code, usage, tests, notes
`;

    const { result, modelName } = await generateWithModelFallback(prompt);
    const text = getResponseText(result);

    if (!text) {
      return {
        success: false,
        error: "Empty response from Gemini model.",
        rawResponse: result,
        timestamp: new Date().toISOString()
      };
    }

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const codeData = jsonMatch ? JSON.parse(jsonMatch[0]) : { raw: text };
    
    return {
      success: true,
      language,
      model: modelName,
      data: codeData,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error("Error generating code:", error);
    return {
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
};

/**
 * Generate performance optimization suggestions
 * @param {string} code - Code to optimize
 * @returns {Promise<Object>} Optimization suggestions
 */
export const optimizeCode = async (code) => {
  try {
    const prompt = `
You are a performance optimization expert. Analyze the following code and suggest optimizations:

\`\`\`
${code}
\`\`\`

Provide:
1. Time complexity analysis (before and after)
2. Space complexity analysis
3. Specific optimization techniques
4. Optimized code version
5. Expected performance improvement percentage

Return JSON with keys: timeComplexity, spaceComplexity, suggestions, optimizedCode, improvementPercentage
`;

    const { result, modelName } = await generateWithModelFallback(prompt);
    const text = getResponseText(result);

    if (!text) {
      return {
        success: false,
        error: "Empty response from Gemini model.",
        rawResponse: result,
        timestamp: new Date().toISOString()
      };
    }

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const optimizationData = jsonMatch ? JSON.parse(jsonMatch[0]) : { raw: text };
    
    return {
      success: true,
      model: modelName,
      data: optimizationData,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error("Error optimizing code:", error);
    return {
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
};

/**
 * Deeply analyze a codebase for structure, entry points, and patterns
 * @param {string} codebaseContext - Combined code files context
 * @returns {Promise<Object>} Structured analysis
 */
export const analyzeCodebase = async (codebaseContext) => {
  try {
    const prompt = `
You are a senior software architect. Analyze the following repository context and provide a structured breakdown:

CONTEXT:
${codebaseContext}

Please analyze and return EXACTLY a JSON object with these keys:
1. structure: A high-level description of the project organization.
2. entryPoints: Array of main files/functions where execution begins.
3. apiEndpoints: Array of objects { method, path, description } found in the code.
4. dataFlow: A string description using '->' (e.g. "UI -> Controller -> Service -> DB").
5. dependencies: Array of core libraries or frameworks used.
6. envVars: Array of required environment variables identified.
7. complexity: A string (Low/Medium/High) with a brief reason.
8. issues: Array of potential bugs or code quality issues found in the codebase context.
9. security: Array of security vulnerabilities found in the codebase context.
10. performance: Array of performance bottlenecks or issues.
11. complexityScore: A number (1-10) representing the codebase complexity.

Ensure the response is valid JSON.
`;

    const { result, modelName } = await generateWithModelFallback(prompt);
    const text = getResponseText(result);

    if (!text) {
      throw new Error("Empty response from Gemini model.");
    }

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const analysisData = jsonMatch ? JSON.parse(jsonMatch[0]) : { raw: text };
    
    return {
      success: true,
      model: modelName,
      data: analysisData,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error("Error analyzing codebase:", error);
    return {
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
};

/**
 * Chat with AI about code
 * @param {string} message - User message
 * @param {string} context - Code context (optional)
 * @returns {Promise<Object>} AI response
 */
export const chatWithAI = async (message, context = "") => {
  try {
    const prompt = context 
      ? `Code Context:\n\`\`\`\n${context}\n\`\`\`\n\nUser Question: ${message}`
      : message;

    const { result, modelName } = await generateWithModelFallback(prompt);
    const text = getResponseText(result);

    if (!text) {
      return {
        success: false,
        error: "Empty response from Gemini model.",
        rawResponse: result,
        timestamp: new Date().toISOString()
      };
    }

    return {
      success: true,
      model: modelName,
      response: text,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error("Error in chat:", error);
    return {
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
};

export default {
  generateTestCases,
  generateDocumentation,
  analyzeCode,
  generateCode,
  optimizeCode,
  chatWithAI
};
