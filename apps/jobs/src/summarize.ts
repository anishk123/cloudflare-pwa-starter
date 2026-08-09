export function summarize(body: string): string {
  const firstSentence = body.match(/^(.{1,240}?[.!?])(?:\s|$)/)?.[1];
  return firstSentence ?? `${body.slice(0, 240)}${body.length > 240 ? '…' : ''}`;
}
