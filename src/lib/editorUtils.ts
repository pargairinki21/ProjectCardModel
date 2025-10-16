import { Block } from "@blocknote/core";

export interface EditorData {
  editorContent: Block[];
  projectCards: Array<{
    id: string;
    title: string;
    content: Block[];
    previewImage: string;
  }>;
  lastSaved: string;
}

export async function saveEditorData(data: EditorData): Promise<boolean> {
  try {
    // Save to localStorage as primary storage
    localStorage.setItem('blocknote-editor-data', JSON.stringify(data));
    
    // Also save to server API
    const response = await fetch('/api/editor/save', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    
    const result = await response.json();
    return result.success;
  } catch (error) {
    console.error('Error saving editor data:', error);
    return false;
  }
}

export async function loadEditorData(): Promise<EditorData | null> {
  try {
    // Try localStorage first
    const localData = localStorage.getItem('blocknote-editor-data');
    if (localData) {
      return JSON.parse(localData);
    }
    
    // Fallback to server API
    const response = await fetch('/api/editor/load');
    const result = await response.json();
    
    if (result.success) {
      return result.data;
    }
    
    return null;
  } catch (error) {
    console.error('Error loading editor data:', error);
    return null;
  }
}

export function extractPreviewImage(content: Block[]): string {
  const imageBlock = content.find(
    (block) => block.type === "image" && (block.props as any)?.url
  );
  return (imageBlock?.props as any)?.url || "";
}

export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}
