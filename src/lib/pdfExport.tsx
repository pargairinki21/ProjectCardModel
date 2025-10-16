import React from 'react';
import { Document, Page, Text, View, StyleSheet, pdf } from '@react-pdf/renderer';
import { Block } from '@blocknote/core';

const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    backgroundColor: '#ffffff',
    padding: 30,
  },
  title: {
    fontSize: 24,
    marginBottom: 20,
    fontWeight: 'bold',
  },
  heading: {
    fontSize: 18,
    marginBottom: 10,
    marginTop: 15,
    fontWeight: 'bold',
  },
  paragraph: {
    fontSize: 12,
    marginBottom: 10,
    lineHeight: 1.5,
  },
  projectCard: {
    border: '1px solid #e5e7eb',
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
    backgroundColor: '#f9fafb',
  },
  projectTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  projectContent: {
    fontSize: 11,
    color: '#6b7280',
  },
});

interface PDFDocumentProps {
  editorContent: Block[];
  projectCards: Array<{
    id: string;
    title: string;
    content: Block[];
    previewImage: string;
  }>;
}

const PDFDocument: React.FC<PDFDocumentProps> = ({ editorContent, projectCards }) => {
  const renderBlock = (block: Block, index: number | string) => {
    const getTextContent = (content: any): string => {
      try {
        if (!content) return '';
        if (typeof content === 'string') return content;
        if (Array.isArray(content)) {
          return content.map(c => {
            if (!c) return '';
            if (typeof c === 'string') return c;
            if (typeof c === 'object') {
              // Handle different BlockNote content structures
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

    const textContent = getTextContent(block.content) || 'Empty block';

    try {
      switch (block.type) {
        case 'heading':
          return (
            <Text key={index} style={styles.heading}>
              {textContent}
            </Text>
          );
        case 'paragraph':
          return (
            <Text key={index} style={styles.paragraph}>
              {textContent}
            </Text>
          );
        case 'bulletListItem':
          return (
            <Text key={index} style={styles.paragraph}>
              • {textContent}
            </Text>
          );
        case 'numberedListItem':
          return (
            <Text key={index} style={styles.paragraph}>
              1. {textContent}
            </Text>
          );
        default:
          return (
            <Text key={index} style={styles.paragraph}>
              {textContent}
            </Text>
          );
      }
    } catch (error) {
      console.warn('Error rendering block:', error);
      return (
        <Text key={index} style={styles.paragraph}>
          [Error rendering block]
        </Text>
      );
    }
  };

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.title}>Portfolio Export</Text>
        
        {/* Render main editor content */}
        {editorContent.map((block, index) => renderBlock(block, index))}
        
        {/* Render project cards */}
        {projectCards.length > 0 && (
          <View>
            <Text style={styles.heading}>Projects</Text>
            {projectCards.map((card, index) => (
              <View key={card.id} style={styles.projectCard}>
                <Text style={styles.projectTitle}>{card.title}</Text>
                {card.content.map((block, blockIndex) => 
                  renderBlock(block, `${index}-${blockIndex}`)
                )}
              </View>
            ))}
          </View>
        )}
      </Page>
    </Document>
  );
};

export async function exportToPDF(
  editorContent: Block[],
  projectCards: Array<{
    id: string;
    title: string;
    content: Block[];
    previewImage: string;
  }>
): Promise<void> {
  try {
    console.log('Starting PDF export...', { editorContent, projectCards });
    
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
    
    console.log('Sanitized data:', { sanitizedEditorContent, sanitizedProjectCards });
    
    // Create the PDF document with sanitized data
    const pdfDoc = <PDFDocument editorContent={sanitizedEditorContent} projectCards={sanitizedProjectCards} />;
    
    // Generate the blob
    const blob = await pdf(pdfDoc).toBlob();
    
    console.log('PDF blob created successfully', blob);
    
    // Create download link
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `portfolio-${new Date().toISOString().split('T')[0]}.pdf`;
    link.style.display = 'none';
    
    // Trigger download
    document.body.appendChild(link);
    link.click();
    
    // Cleanup
    setTimeout(() => {
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }, 100);
    
    console.log('PDF export completed successfully');
  } catch (error) {
    console.error('Detailed PDF export error:', error);
    throw new Error(`PDF export failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
