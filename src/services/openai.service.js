import axios from 'axios';

const OPENAI_API_BASE = 'https://api.openai.com/v1';

/**
 * Analyze PR diff using OpenAI
 */
export async function analyzePR(diff) {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error('OpenAI API key not configured');
  }

  // Truncate diff if too long (OpenAI has token limits)
  const maxDiffLength = 15000; // Leave room for prompt
  const truncatedDiff = diff.length > maxDiffLength 
    ? diff.substring(0, maxDiffLength) + '\n... (truncated)'
    : diff;

  const prompt = `Analyze the following GitHub pull request diff and provide a structured review focusing on:
1. Code quality issues (best practices, code smells, maintainability)
2. Security risks (vulnerabilities, unsafe patterns, data exposure)
3. Performance problems (inefficient algorithms, memory leaks, optimization opportunities)
4. Overall risk score (1-100, where 1 is very safe and 100 is very risky)

Return your analysis in the following JSON format:
{
  "quality": ["issue 1", "issue 2", ...],
  "security": ["risk 1", "risk 2", ...],
  "performance": ["problem 1", "problem 2", ...],
  "riskScore": 42
}

Diff:
${truncatedDiff}

Provide only valid JSON, no markdown formatting or additional text.`;

  try {
    const response = await axios.post(
      `${OPENAI_API_BASE}/chat/completions`,
      {
        model: 'gpt-4o-mini', // Using cost-effective model, can be changed to gpt-4 for better analysis
        messages: [
          {
            role: 'system',
            content: 'You are an expert code reviewer. Analyze code changes and provide structured feedback in JSON format only.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 2000
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const content = response.data.choices[0].message.content.trim();
    
    // Try to parse JSON from response
    let analysis;
    try {
      // Remove markdown code blocks if present
      const jsonContent = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      analysis = JSON.parse(jsonContent);
    } catch (parseError) {
      // Fallback if JSON parsing fails
      console.error('Failed to parse OpenAI response as JSON:', content);
      analysis = {
        quality: ['Unable to parse AI response'],
        security: [],
        performance: [],
        riskScore: 50
      };
    }

    // Ensure all required fields exist
    return {
      quality: analysis.quality || [],
      security: analysis.security || [],
      performance: analysis.performance || [],
      riskScore: analysis.riskScore || 50
    };
  } catch (error) {
    if (error.response) {
      throw new Error(`OpenAI API error: ${error.response.data?.error?.message || error.response.statusText}`);
    }
    throw error;
  }
}
