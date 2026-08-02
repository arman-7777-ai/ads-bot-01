/**
 * Automatic AI Chat Title Generator
 */
export class TitleGenerator {
  public static generateTitle(prompt: string): string {
    if (!prompt) return 'New Conversation';
    
    const cleanPrompt = prompt.trim();
    if (cleanPrompt.length <= 30) {
      return cleanPrompt.charAt(0).toUpperCase() + cleanPrompt.slice(1);
    }

    // Capitalize first 4 words for concise ChatGPT-style title
    const words = cleanPrompt.split(/\s+/).slice(0, 5);
    return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  }
}
