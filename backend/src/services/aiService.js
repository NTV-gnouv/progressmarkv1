const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'your_api_key');

class AIService {
  async scoreTask(task, context = {}) {
    const maxRetries = parseInt(process.env.AI_MAX_RETRIES || '3');
    let attempt = 0;
    
    while (attempt < maxRetries) {
      try {
        const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
        
        const prompt = this.buildPrompt(task, context);
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        
        // Try to parse JSON
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
          throw new Error('No JSON found in response');
        }
        
        const parsed = JSON.parse(jsonMatch[0]);
        
        // Validate structure
        if (!this.validateScore(parsed)) {
          throw new Error('Invalid score format');
        }
        
        return {
          score: Math.round(parsed.score * 10) / 10, // Round to 1 decimal
          reason: parsed.reason.substring(0, 800), // Limit length
        };
      } catch (error) {
        attempt++;
        console.error(`AI scoring attempt ${attempt} failed:`, error.message);
        
        if (attempt >= maxRetries) {
          throw new Error('AI scoring failed after multiple attempts');
        }
        
        // Wait before retry
        await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
      }
    }
  }

  buildPrompt(task, context) {
    return `You are an assistant that scores a task outcome on a 0-10 scale.

Constraints:
- Return ONLY JSON with keys: score (number 0-10), reason (string, max 400 chars).
- Do not include any other keys or text outside the JSON.

Context:
- Project: ${context.projectName || 'N/A'}
- Team: ${context.teamName || 'N/A'}
- Task: ${task.title}
- Description: ${task.description || 'No description'}
- Priority: ${task.priority}
- Due Date: ${task.dueAt ? new Date(task.dueAt).toLocaleDateString() : 'Not set'}
- Member Result: ${task.resultText || 'No result provided'}

${context.recentActivity ? `- Recent Activity: ${context.recentActivity}` : ''}

Output JSON example:
{"score": 7.5, "reason": "Good progress with minor issues"}

Now evaluate this task and return ONLY the JSON:`;
  }

  validateScore(data) {
    if (typeof data !== 'object' || data === null) return false;
    if (typeof data.score !== 'number') return false;
    if (data.score < 0 || data.score > 10) return false;
    if (typeof data.reason !== 'string') return false;
    if (data.reason.length < 5 || data.reason.length > 800) return false;
    
    // Check for extra keys
    const allowedKeys = ['score', 'reason'];
    const keys = Object.keys(data);
    if (keys.some(key => !allowedKeys.includes(key))) return false;
    
    return true;
  }
}

module.exports = new AIService();
