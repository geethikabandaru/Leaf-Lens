export function generateFullTextForTTS(content: any): string {
  let text = '';

  // Iterate through all keys and build text dynamically
  Object.entries(content).forEach(([key, value]) => {
    if (value === null || value === undefined) return;

    // Add the key as a heading
    text += `${key}:\n`;

    if (typeof value === 'string') {
      text += `${value}\n`;
    } else if (Array.isArray(value)) {
      value.forEach((item: any, index: number) => {
        text += `${index + 1}. ${item}\n`;
      });
    } else if (typeof value === 'object') {
      // Handle nested objects
      Object.entries(value).forEach(([subKey, subValue]) => {
        text += `${subKey}: ${subValue}\n`;
      });
    } else {
      text += `${value}\n`;
    }

    text += '\n'; // Add spacing between sections
  });

  return text.trim();
}
