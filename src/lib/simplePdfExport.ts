import { Block } from "@blocknote/core";

interface ProjectCard {
  id: string;
  title: string;
  content: Block[];
  previewImage: string;
}

export async function exportToSimplePDF(
  editorContent: Block[],
  projectCards: ProjectCard[]
): Promise<void> {
  try {
    // Validate and sanitize data
    const sanitizedEditorContent = Array.isArray(editorContent) ? editorContent.filter(block => 
      block && typeof block === 'object' && block.type
    ) : [];
    
    const sanitizedProjectCards = Array.isArray(projectCards) ? projectCards.filter(card => 
      card && typeof card === 'object' && card.id && card.title
    ).map(card => ({
      ...card,
      content: Array.isArray(card.content) ? card.content.filter(block => 
        block && typeof block === 'object' && block.type
      ) : []
    })) : [];
    
    console.log('Simple PDF export - sanitized data:', { sanitizedEditorContent, sanitizedProjectCards });
    
    // Create a simple HTML representation
    const htmlContent = generateHTMLContent(sanitizedEditorContent, sanitizedProjectCards);
    
    // Create a new window for printing
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      throw new Error('Could not open print window. Please allow popups for this site.');
    }
    
    // Write the HTML content
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Portfolio Export</title>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 800px;
              margin: 0 auto;
              padding: 20px;
            }
            .header {
              text-align: center;
              margin-bottom: 40px;
              border-bottom: 2px solid #e2e8f0;
              padding-bottom: 20px;
            }
            .header h1 {
              color: #1a202c;
              font-size: 2.5em;
              margin-bottom: 10px;
            }
            .header p {
              color: #718096;
              font-size: 1.1em;
            }
            .section {
              margin-bottom: 30px;
            }
            .section h2 {
              color: #2d3748;
              font-size: 1.8em;
              margin-bottom: 15px;
              border-left: 4px solid #3182ce;
              padding-left: 15px;
            }
            .project-card {
              background: #f7fafc;
              border: 1px solid #e2e8f0;
              border-radius: 8px;
              padding: 20px;
              margin-bottom: 20px;
            }
            .project-title {
              font-size: 1.4em;
              font-weight: bold;
              color: #2d3748;
              margin-bottom: 10px;
            }
            .project-content {
              color: #4a5568;
            }
            .block {
              margin-bottom: 10px;
            }
            .heading {
              font-weight: bold;
              margin-top: 20px;
              margin-bottom: 10px;
            }
            .heading.level-1 { font-size: 1.6em; }
            .heading.level-2 { font-size: 1.4em; }
            .heading.level-3 { font-size: 1.2em; }
            .paragraph {
              margin-bottom: 10px;
            }
            @media print {
              body { margin: 0; padding: 15px; }
              .project-card { break-inside: avoid; }
            }
          </style>
        </head>
        <body>
          ${htmlContent}
        </body>
      </html>
    `);
    
    printWindow.document.close();
    
    // Wait for content to load, then trigger print
    setTimeout(() => {
      printWindow.print();
      // Close the window after printing
      setTimeout(() => {
        printWindow.close();
      }, 1000);
    }, 500);
    
  } catch (error) {
    console.error('Simple PDF export error:', error);
    throw error;
  }
}

function generateHTMLContent(editorContent: Block[], projectCards: ProjectCard[]): string {
  let html = `
    <div class="header">
      <h1>Portfolio Export</h1>
      <p>Generated on ${new Date().toLocaleDateString()}</p>
    </div>
  `;
  
  // Add main editor content
  if (editorContent.length > 0) {
    html += `
      <div class="section">
        <h2>Main Content</h2>
        ${editorContent.map(block => renderBlock(block)).join('')}
      </div>
    `;
  }
  
  // Add project cards
  if (projectCards.length > 0) {
    html += `
      <div class="section">
        <h2>Projects</h2>
        ${projectCards.map(card => `
          <div class="project-card">
            <div class="project-title">${escapeHtml(card.title)}</div>
            <div class="project-content">
              ${card.content.map(block => renderBlock(block)).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }
  
  return html;
}

function renderBlock(block: Block): string {
  const getTextContent = (content: any): string => {
    try {
      if (!content) return '';
      if (typeof content === 'string') return content;
      if (Array.isArray(content)) {
        return content.map(c => {
          if (!c) return '';
          if (typeof c === 'string') return c;
          if (typeof c === 'object') {
            if ('text' in c && typeof c.text === 'string') return c.text;
            if ('content' in c && typeof c.content === 'string') return c.content;
            return '';
          }
          return '';
        }).join('');
      }
      if (typeof content === 'object' && content !== null) {
        if ('text' in content && typeof content.text === 'string') return content.text;
        if ('content' in content && typeof content.content === 'string') return content.content;
      }
      return String(content);
    } catch (error) {
      console.warn('Error extracting text content:', error);
      return '';
    }
  };

  const textContent = escapeHtml(getTextContent(block.content) || 'Empty block');
  
  try {
    switch (block.type) {
      case 'heading':
        const level = (block.props as any)?.level || 1;
        return `<div class="block heading level-${level}">${textContent}</div>`;
      case 'paragraph':
        return `<div class="block paragraph">${textContent}</div>`;
      case 'bulletListItem':
        return `<div class="block">• ${textContent}</div>`;
      case 'numberedListItem':
        return `<div class="block">1. ${textContent}</div>`;
      default:
        return `<div class="block">${textContent}</div>`;
    }
  } catch (error) {
    console.warn('Error rendering block:', error);
    return `<div class="block">[Error rendering block]</div>`;
  }
}

function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
