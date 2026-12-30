/**
 * Initials that skip decorative characters (彡, 乂, 么…) when a name also has
 * Latin/Cyrillic/Greek words: "彡 Decae 彡" → "D", "乂ANUBIS乂" → "A",
 * "SULTAN ALi KhaN" → "SA". Purely CJK/Hangul names use their first character.
 */
export function initialsOf(name: string): string {
  const words = name.match(/[\p{Script=Latin}\p{Script=Cyrillic}\p{Script=Greek}\p{N}]+/gu);
  if (words?.length) return words.slice(0, 2).map((w) => [...w][0]).join("").toUpperCase();
  const first = name.match(/\p{L}/u);
  return first ? first[0] : "?";
}
