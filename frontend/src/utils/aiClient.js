

import { apiRequest } from './api';

export class AIClient {
  /**
   * Make API request using centralized utility
   */
  async request(endpoint, options = {}) {
    return apiRequest(endpoint, options);
  }

  /**
   * Generate test cases for code or feature
   */
  async generateTests(input, testType = 'unit', userId = null, options = {}) {
    const { module, caseCount, coverage, settings } = options;
    return this.request('/api/ai/generate-tests', {
      method: 'POST', 
      body: JSON.stringify({ 
        code: input, 
        feature: input,
        testType, 
        userId,
        module,
        caseCount,
        coverage,
        settings
      })
    });
  }

  /**
   * Analyze code
   */
  async analyzeCode(code, userId = null) {
    return this.request('/api/ai/analyze', {
      method: 'POST',
      body: JSON.stringify({ code, userId })
    });
  }

  /**
   * Generate documentation
   */
  async generateDocumentation(code) {
    return this.request('/api/ai/document', {
      method: 'POST',
      body: JSON.stringify({ code })
    });
  }

  /**
   * Generate code from requirements
   */
  async generateCode(requirement, language = 'javascript') {
    return this.request('/api/ai/generate-code', {
      method: 'POST',
      body: JSON.stringify({ requirement, language })
    });
  }

  /**
   * Optimize code
   */
  async optimizeCode(code) {
    return this.request('/api/ai/optimize', {
      method: 'POST',
      body: JSON.stringify({ code })
    });
  }

  /**
   * Chat with AI
   */
  async chat(message, code = null, userId = null) {
    return this.request('/api/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ message, code, userId })
    });
  }

  /**
   * Get analytics data
   */
  async getAnalytics(userId = null) {
    const endpoint = userId ? `/api/ai/analytics?userId=${userId}` : '/api/ai/analytics';
    return this.request(endpoint);
  }

  /**
   * Check API health
   */
  async health() {
    return this.request('/api/ai/health');
  }

  /**
   * Check server health
   */
  async serverHealth() {
    return this.request('/health');
  }
}

// Export singleton instance
export const aiClient = new AIClient();

// Also export the class for custom instances
export default AIClient;
