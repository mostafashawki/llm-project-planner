/**
 * Extract JSON blocks from markdown-formatted text
 * Returns both the JSON data and text with placeholders
 */
export function extractJsonFromMarkdown(text: string): {
  text: string;
  jsonBlocks: Array<{ index: number; data: any; raw: string }>;
} {
  const jsonBlocks: Array<{ index: number; data: any; raw: string }> = [];
  let modifiedText = text;
  let index = 0;

  // Find all code blocks with json or no language specified
  const codeBlockRegex = /```(?:json)?\s*([\s\S]*?)```/g;
  let match;
  let offset = 0;

  while ((match = codeBlockRegex.exec(text)) !== null) {
    const fullMatch = match[0];
    const content = match[1].trim();

    // Try to parse as JSON
    try {
      const parsed = JSON.parse(content);
      const placeholder = `__JSON_BLOCK_${index}__`;
      
      jsonBlocks.push({
        index,
        data: parsed,
        raw: fullMatch,
      });

      // Replace the code block with a placeholder
      const matchStart = match.index - offset;
      modifiedText =
        modifiedText.slice(0, matchStart) +
        placeholder +
        modifiedText.slice(matchStart + fullMatch.length);
      
      offset += fullMatch.length - placeholder.length;
      index++;
    } catch (e) {
      // Not valid JSON, leave it as is
    }
  }

  return {
    text: modifiedText,
    jsonBlocks,
  };
}

/**
 * Safe JSON parse with fallback
 */
export function safeJsonParse<T = any>(text: string): T | null {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
