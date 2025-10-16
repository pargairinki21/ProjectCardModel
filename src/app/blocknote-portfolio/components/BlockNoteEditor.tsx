"use client";

import "@blocknote/core/fonts/inter.css";
import { useCreateBlockNote } from "@blocknote/react";
import { BlockNoteView } from "@blocknote/mantine";
import "@blocknote/mantine/style.css";
import { useState, useEffect, useCallback } from "react";
import { ProjectCardComponent } from "./ProjectCard/ProjectCardComponent";
import { saveEditorData, loadEditorData, debounce, EditorData } from "../../../lib/editorUtils";
import { exportToPDF } from "../../../lib/pdfExport";
import { exportToSimplePDF } from "../../../lib/simplePdfExport";

export default function BlockNoteEditor() {
  const [projectCards, setProjectCards] = useState<Array<{
    id: string;
    title: string;
    content: any[];
    previewImage: string;
  }>>([]);
  
  const [isLoading, setIsLoading] = useState(true);
  const [lastSaved, setLastSaved] = useState<string>("");
  const [isExporting, setIsExporting] = useState(false);

  // Creates a new editor instance with basic blocks
  const editor = useCreateBlockNote({
    initialContent: [
      {
        type: "heading",
        props: {
          level: 1,
        },
        content: "Welcome to BlockNote Portfolio Editor",
      },
      {
        type: "paragraph",
        content: "Below you'll see custom Project Card blocks. Click on them to edit project details in a modal.",
      },
    ],
  });

  // Load saved data on component mount
  useEffect(() => {
    const loadSavedData = async () => {
      try {
        const savedData = await loadEditorData();
        if (savedData) {
          setProjectCards(savedData.projectCards);
          setLastSaved(savedData.lastSaved);
          
          // Update editor content if available
          if (savedData.editorContent.length > 0) {
            editor.replaceBlocks(editor.document, savedData.editorContent);
          }
        } else {
          // Initialize with sample data if no saved data
          setProjectCards([
            {
              id: "1",
              title: "Sample Project",
              content: [],
              previewImage: "",
            },
          ]);
        }
      } catch (error) {
        console.error('Error loading saved data:', error);
        // Initialize with sample data on error
        setProjectCards([
          {
            id: "1",
            title: "Sample Project",
            content: [],
            previewImage: "",
          },
        ]);
      } finally {
        setIsLoading(false);
      }
    };

    loadSavedData();
  }, [editor]);

  // Auto-save functionality with debouncing
  const debouncedSave = useCallback(
    debounce(async (editorContent: any[], cards: any[]) => {
      const dataToSave: EditorData = {
        editorContent,
        projectCards: cards,
        lastSaved: new Date().toISOString(),
      };
      
      const success = await saveEditorData(dataToSave);
      if (success) {
        setLastSaved(dataToSave.lastSaved);
      }
    }, 2000),
    []
  );

  const handleProjectCardUpdate = (id: string, newContent: any[], newTitle: string) => {
    const updatedCards = projectCards.map(card => 
      card.id === id 
        ? { 
            ...card, 
            title: newTitle, 
            content: newContent,
            previewImage: newContent.find(block => block.type === "image")?.props?.url || ""
          }
        : card
    );
    
    setProjectCards(updatedCards);
    
    // Auto-save after update
    debouncedSave(editor.document, updatedCards);
  };

  // Save when editor content changes
  useEffect(() => {
    if (!isLoading && projectCards.length > 0) {
      const handleEditorChange = () => {
        debouncedSave(editor.document, projectCards);
      };

      // Listen to editor changes
      editor.onChange(handleEditorChange);
    }
  }, [editor, projectCards, isLoading, debouncedSave]);

  if (isLoading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <div className="text-gray-500">Loading editor...</div>
      </div>
    );
  }

  const handleManualSave = async () => {
    const success = await saveEditorData({
      editorContent: editor.document,
      projectCards,
      lastSaved: new Date().toISOString(),
    });
    
    if (success) {
      setLastSaved(new Date().toISOString());
    }
  };

  const handlePDFExport = async (useSimpleExport = false) => {
    setIsExporting(true);
    try {
      console.log('Exporting PDF with data:', {
        editorContent: editor.document,
        projectCards: projectCards,
        method: useSimpleExport ? 'simple' : 'advanced'
      });
      
      if (useSimpleExport) {
        await exportToSimplePDF(editor.document, projectCards);
      } else {
        // Try advanced export first, fallback to simple if it fails
        try {
          await exportToPDF(editor.document, projectCards);
        } catch (advancedError) {
          console.warn('Advanced PDF export failed, trying simple export:', advancedError);
          
          // Show fallback notification
          const fallbackMessage = document.createElement('div');
          fallbackMessage.className = 'fixed top-4 right-4 bg-blue-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
          fallbackMessage.textContent = 'Using simple export method...';
          document.body.appendChild(fallbackMessage);
          
          setTimeout(() => {
            if (document.body.contains(fallbackMessage)) {
              document.body.removeChild(fallbackMessage);
            }
          }, 2000);
          
          await exportToSimplePDF(editor.document, projectCards);
        }
      }
      
      // Show success message
      const successMessage = document.createElement('div');
      successMessage.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
      successMessage.textContent = 'PDF exported successfully!';
      document.body.appendChild(successMessage);
      
      setTimeout(() => {
        if (document.body.contains(successMessage)) {
          document.body.removeChild(successMessage);
        }
      }, 3000);
      
    } catch (error) {
      console.error('PDF export failed:', error);
      
      // Show detailed error message
      const errorMessage = document.createElement('div');
      errorMessage.className = 'fixed top-4 right-4 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 max-w-md';
      errorMessage.innerHTML = `
        <div class="font-semibold">PDF Export Failed</div>
        <div class="text-sm mt-1">${error instanceof Error ? error.message : 'Unknown error occurred'}</div>
        <div class="text-xs mt-2 opacity-75">Try using browser's Print function (Ctrl/Cmd + P)</div>
      `;
      document.body.appendChild(errorMessage);
      
      setTimeout(() => {
        if (document.body.contains(errorMessage)) {
          document.body.removeChild(errorMessage);
        }
      }, 5000);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-[400px] space-y-6 sm:space-y-8">
      {/* Enhanced Header - Mobile Responsive */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg sm:rounded-xl p-4 sm:p-6 border border-blue-100">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center space-y-4 sm:space-y-0">
          <div className="flex items-center space-x-3 sm:space-x-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg sm:rounded-xl flex items-center justify-center shadow-lg">
              <svg className="w-5 h-5 sm:w-6 sm:h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-gray-900">Portfolio Editor</h2>
              <div className="flex items-center text-xs sm:text-sm text-gray-500 mt-1">
                <div className={`w-2 h-2 rounded-full mr-2 ${lastSaved ? 'bg-green-400' : 'bg-gray-400'}`}></div>
                {lastSaved ? (
                  <>Last saved: {new Date(lastSaved).toLocaleTimeString()}</>
                ) : (
                  <>No saves yet</>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
            <button
              onClick={() => handlePDFExport(false)}
              disabled={isExporting}
              className={`flex items-center justify-center px-3 sm:px-4 py-2 text-white text-xs sm:text-sm font-medium rounded-lg transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 ${
                isExporting 
                  ? 'bg-gray-400 cursor-not-allowed' 
                  : 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700'
              }`}
            >
              {isExporting ? (
                <>
                  <svg className="w-3 h-3 sm:w-4 sm:h-4 mr-2 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span className="hidden sm:inline">Exporting...</span>
                  <span className="sm:hidden">Export...</span>
                </>
              ) : (
                <>
                  <svg className="w-3 h-3 sm:w-4 sm:h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span className="hidden sm:inline">Export PDF</span>
                  <span className="sm:hidden">PDF</span>
                </>
              )}
            </button>
            <button
              onClick={handleManualSave}
              className="flex items-center justify-center px-3 sm:px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-xs sm:text-sm font-medium rounded-lg hover:from-blue-600 hover:to-indigo-700 transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
            >
              <svg className="w-3 h-3 sm:w-4 sm:h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
              </svg>
              <span className="hidden sm:inline">Save Now</span>
              <span className="sm:hidden">Save</span>
            </button>
          </div>
        </div>
      </div>
      
      <BlockNoteView 
        editor={editor} 
        theme="light"
        className="prose max-w-none"
      />
      
      {/* Project Cards Section - Mobile Responsive */}
      <div className="bg-white rounded-lg sm:rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0">
            <div className="flex items-center space-x-3">
              <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg flex items-center justify-center">
                <svg className="w-3 h-3 sm:w-4 sm:h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-gray-900">Project Cards</h3>
                <p className="text-xs sm:text-sm text-gray-500">Manage your portfolio projects</p>
              </div>
            </div>
            <div className="bg-blue-100 text-blue-800 px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium self-start sm:self-auto">
              {projectCards.length} project{projectCards.length !== 1 ? 's' : ''}
            </div>
          </div>
        </div>
        
        <div className="p-4 sm:p-6">
          {/* Render Project Cards */}
          {projectCards.length > 0 ? (
            <div className="space-y-3 sm:space-y-4">
              {projectCards.map((card) => (
                <ProjectCardComponent
                  key={card.id}
                  block={{
                    props: {
                      title: card.title,
                      content: card.content,
                      previewImage: card.previewImage,
                    },
                  }}
                  editor={{
                    updateBlock: (block: any, updates: any) => {
                      handleProjectCardUpdate(card.id, updates.props.content, updates.props.title);
                    },
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-8 sm:py-12">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                <svg className="w-6 h-6 sm:w-8 sm:h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <h4 className="text-base sm:text-lg font-medium text-gray-900 mb-2">No projects yet</h4>
              <p className="text-sm sm:text-base text-gray-500 mb-4 sm:mb-6 px-4">Create your first project card to get started</p>
            </div>
          )}
          
          {/* Enhanced Add New Project Card Button - Mobile Responsive */}
          <button
            onClick={() => {
              const newId = Date.now().toString();
              const newCards = [...projectCards, {
                id: newId,
                title: "New Project",
                content: [],
                previewImage: "",
              }];
              setProjectCards(newCards);
              debouncedSave(editor.document, newCards);
            }}
            className="w-full group relative overflow-hidden bg-gradient-to-r from-blue-50 to-purple-50 hover:from-blue-100 hover:to-purple-100 border-2 border-dashed border-blue-200 hover:border-blue-300 rounded-lg sm:rounded-xl p-4 sm:p-6 transition-all duration-300 hover:shadow-md"
          >
            <div className="flex items-center justify-center space-x-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                <svg className="w-4 h-4 sm:w-5 sm:h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              </div>
              <div className="text-left">
                <div className="text-base sm:text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors duration-200">
                  Add Project Card
                </div>
                <div className="text-xs sm:text-sm text-gray-500">
                  Create a new project with rich content
                </div>
              </div>
            </div>
            
            {/* Animated background */}
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-500 opacity-0 group-hover:opacity-5 transition-opacity duration-300"></div>
          </button>
        </div>
      </div>
    </div>
  );
}
