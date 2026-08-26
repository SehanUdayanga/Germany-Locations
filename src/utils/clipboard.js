/**
 * Copy text to the browser clipboard using the modern Clipboard API
 */
export const copyToClipboard = async (text) => {
  if (!navigator.clipboard) {
    // Fallback for older browsers or insecure contexts
    try {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";  // Avoid scrolling to bottom
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);
      return successful;
    } catch (err) {
      console.error('Fallback clipboard copy failed:', err);
      return false;
    }
  }

  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Modern clipboard copy failed:', err);
    return false;
  }
};
