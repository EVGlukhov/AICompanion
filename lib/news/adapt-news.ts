export function adaptNewsInterests(
  currentInterests: string[],
  selectedInterests: string[],
): string[] {
  const result = new Set(currentInterests);
  for (const interest of selectedInterests) {
    result.add(interest);
  }
  return [...result];
}
