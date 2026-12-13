/**
 * Splits a leading `# Heading` off a doc's Markdown body. Board docs start
 * with one so they read well on GitHub, but the site prints the page heading
 * itself, so keeping it would show the heading twice. Only an ATX level-1
 * heading before any other content counts; anything else is left alone.
 */
export function splitLeadingHeading(body: string): { heading?: string; body: string } {
  const match = /^(?:[ \t]*\r?\n)*[ ]{0,3}#[ \t]+(.+?)(?:[ \t]+#+)?[ \t]*(?:\r?\n|$)/.exec(body);
  const heading = match?.[1]?.trim();
  if (!match || !heading) return { body };
  return { heading, body: body.slice(match[0].length).replace(/^(?:[ \t]*\r?\n)+/, '') };
}
