/**
 * Generate a PascalCase hashtag from a string
 * Example: "Heidelberg Old Town" -> "#HeidelbergOldTown"
 */
export const generateHashtagFromName = (name) => {
  if (!name) return '';
  
  // Remove special characters, keep letters, numbers, spaces
  const cleanName = name.replace(/[^a-zA-Z0-9\s]/g, '');
  
  // Split by spaces, capitalize each word, and join
  const pascalCase = cleanName
    .split(/\s+/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join('');
    
  return pascalCase ? `#${pascalCase}` : '';
};

/**
 * Format an array of hashtags into a single copyable string
 * Ensures "#Germany 🇩🇪 🇩🇪" is present.
 */
export const formatHashtags = (hashtags = []) => {
  if (!Array.isArray(hashtags)) return '#Germany 🇩🇪 🇩🇪';
  
  // Filter out empty items
  let cleanTags = hashtags.map(t => t.trim()).filter(Boolean);
  
  // Ensure each tag starts with '#' (unless it's a flag emoji)
  cleanTags = cleanTags.map(tag => {
    if (tag.startsWith('#') || tag.includes('🇩🇪')) return tag;
    return `#${tag}`;
  });
  
  // Find if #Germany is in the list
  const hasGermany = cleanTags.some(tag => tag.toLowerCase().startsWith('#germany'));
  
  if (!hasGermany) {
    cleanTags.push('#Germany');
  }
  
  // Format tags string and append flag emojis if not already present in the string
  let result = cleanTags.join(' ');
  
  if (!result.includes('🇩🇪')) {
    result = `${result} 🇩🇪 🇩🇪`;
  }
  
  return result;
};

/**
 * Parse a hashtag string back into an array of strings
 */
export const parseHashtagString = (hashtagStr) => {
  if (!hashtagStr) return ['#Germany'];
  
  // Split by space
  return hashtagStr
    .split(/\s+/)
    .map(tag => tag.trim())
    .filter(Boolean);
};
