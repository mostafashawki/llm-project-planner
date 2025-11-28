/**
 * Defensive Coding - Don't trust AI responses
 * 
 * Safely parse JSON from LLM responses that may be:
 * 1. Valid JSON
 * 2. JSON wrapped in markdown code blocks (```json ... ```)
 * 3. Malformed JSON
 * 
 * Returns null if parsing fails
 */
export function safeJsonParse<T = any>(text: string): T | null {
  try {
    // 1. Try direct parse
    return JSON.parse(text);
  } catch (e) {
    // 2. Try to extract JSON content between ```json and ```
    const jsonBlockMatch = text.match(/```json\s*([\s\S]*?)```/);
    if (jsonBlockMatch && jsonBlockMatch[1]) {
      try {
        return JSON.parse(jsonBlockMatch[1].trim());
      } catch (err) {
        // Failed to parse extracted content
      }
    }

    // 3. Try to extract JSON content between ``` and ``` (no language specified)
    const codeBlockMatch = text.match(/```\s*([\s\S]*?)```/);
    if (codeBlockMatch && codeBlockMatch[1]) {
      try {
        const content = codeBlockMatch[1].trim();
        // Only try if it looks like JSON (starts with { or [)
        if (content.startsWith('{') || content.startsWith('[')) {
          return JSON.parse(content);
        }
      } catch (err) {
        // Failed to parse extracted content
      }
    }

    // 4. Try to find JSON object anywhere in the text
    const objectMatch = text.match(/\{[\s\S]*\}/);
    if (objectMatch) {
      try {
        return JSON.parse(objectMatch[0]);
      } catch (err) {
        // Failed to parse
      }
    }

    return null;
  }
}

/**
 * Extract all JSON blocks from text
 * Useful when response might contain multiple JSON objects
 */
export function extractJsonBlocks(text: string): any[] {
  const results: any[] = [];
  
  // Extract from markdown code blocks
  const codeBlockRegex = /```(?:json)?\s*([\s\S]*?)```/g;
  let match;
  
  while ((match = codeBlockRegex.exec(text)) !== null) {
    const parsed = safeJsonParse(match[1]);
    if (parsed !== null) {
      results.push(parsed);
    }
  }
  
  return results;
}
