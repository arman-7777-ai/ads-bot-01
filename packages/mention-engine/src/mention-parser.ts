export type MentionType =
  | 'product'
  | 'campaign'
  | 'ad'
  | 'audience'
  | 'knowledge'
  | 'memory'
  | 'workspace'
  | 'connector'
  | 'command'
  | 'hashtag_campaign';

export interface IParsedMention {
  rawToken: string;
  mentionType: MentionType;
  entityId: string;
  positionIndex: number;
}

/**
 * Regex Mention Tokenizer & Parser (< 10ms target)
 */
export class MentionParser {
  private static readonly MENTION_REGEX = /(@(product|campaign|ad|audience|knowledge|memory|workspace|connector):[A-Za-z0-9_-]+|\/[A-Za-z0-9_-]+|#[A-Za-z0-9_:-]+)/g;

  public static parse(inputText: string): IParsedMention[] {
    const startTime = Date.now();
    if (!inputText) return [];

    const matches: IParsedMention[] = [];
    let match: RegExpExecArray | null;

    // Reset regex index
    this.MENTION_REGEX.lastIndex = 0;

    while ((match = this.MENTION_REGEX.exec(inputText)) !== null) {
      const rawToken = match[0];
      const index = match.index;

      if (rawToken.startsWith('/')) {
        matches.push({
          rawToken,
          mentionType: 'command',
          entityId: rawToken.substring(1),
          positionIndex: index
        });
      } else if (rawToken.startsWith('#')) {
        const parts = rawToken.substring(1).split(':');
        matches.push({
          rawToken,
          mentionType: 'hashtag_campaign',
          entityId: parts[1] || parts[0],
          positionIndex: index
        });
      } else {
        const parts = rawToken.substring(1).split(':');
        matches.push({
          rawToken,
          mentionType: parts[0] as MentionType,
          entityId: parts[1] || '',
          positionIndex: index
        });
      }
    }

    const parseLatencyMs = Date.now() - startTime;
    if (parseLatencyMs > 10) {
      console.warn(`[MentionParser] SLA Warning: Mention parse latency ${parseLatencyMs}ms > 10ms target`);
    }

    return matches;
  }
}
