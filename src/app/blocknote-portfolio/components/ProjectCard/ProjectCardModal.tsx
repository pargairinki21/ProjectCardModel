"use client";

import React, { useState, useEffect } from "react";
import { Modal, Button, TextInput } from "@mantine/core";
import { useCreateBlockNote } from "@blocknote/react";
import { BlockNoteView } from "@blocknote/mantine";
import { Block } from "@blocknote/core";

interface ProjectCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  content: Block[];
  onUpdate: (content: Block[], title: string) => void;
}

export function ProjectCardModal({
  isOpen,
  onClose,
  title,
  content,
  onUpdate,
}: ProjectCardModalProps) {
  const [projectTitle, setProjectTitle] = useState(title);
  const [hasChanges, setHasChanges] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 640);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Create a nested editor instance with proper image support
  const nestedEditor = useCreateBlockNote({
    initialContent: content.length > 0 ? content : [
      {
        type: "paragraph",
        content: "Start building your project...",
      },
    ],
    uploadFile: async (file: File) => {
      // Handle file upload - for now return a placeholder
      // In a real app, you'd upload to a server and return the URL
      return URL.createObjectURL(file);
    },
  });

  useEffect(() => {
    setProjectTitle(title);
  }, [title]);

  const handleSave = () => {
    const currentContent = nestedEditor.document;
    onUpdate(currentContent, projectTitle);
    setHasChanges(false);
    onClose();
  };

  const handleClearContent = () => {
    const confirmClear = window.confirm(
      "Are you sure you want to clear all content? This action cannot be undone."
    );
    if (confirmClear) {
      nestedEditor.replaceBlocks(nestedEditor.document, [
        {
          type: "paragraph",
          content: "Start building your project...",
        },
      ]);
      setHasChanges(true);
    }
  };

  const handleAddSampleImage = () => {
    const imageUrl = prompt("Enter image URL:");
    if (imageUrl && imageUrl.trim()) {
      try {
        // Insert a proper image block
        nestedEditor.insertBlocks(
          [
            {
              type: "image",
              props: {
                url: imageUrl.trim(),
                caption: "",
              },
            },
          ],
          nestedEditor.getTextCursorPosition().block,
          "after"
        );
        setHasChanges(true);
      } catch (error) {
        console.error("Error adding image:", error);
        alert("Failed to add image. Please check the URL and try again.");
      }
    }
  };

  const handleClose = () => {
    if (hasChanges) {
      const confirmClose = window.confirm(
        "You have unsaved changes. Are you sure you want to close?"
      );
      if (!confirmClose) return;
    }
    setHasChanges(false);
    onClose();
  };

  // Handle ESC key to close modal
  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        handleClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscKey);
    }

    return () => {
      document.removeEventListener('keydown', handleEscKey);
    };
  }, [isOpen, hasChanges]);

  const handleTitleChange = (value: string) => {
    setProjectTitle(value);
    setHasChanges(true);
  };

  const handleEditorChange = () => {
    setHasChanges(true);
  };

  return (
    <>
      {/* Custom styles for BlockNote in modal */}
      <style jsx global>{`
        .bn-container .bn-slash-menu {
          z-index: 10000 !important;
          position: fixed !important;
          background: white !important;
          border: 1px solid #e2e8f0 !important;
          border-radius: 8px !important;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15) !important;
          max-height: 300px !important;
          overflow-y: auto !important;
        }
        
        .bn-container .bn-side-menu {
          z-index: 9999 !important;
        }
        
        .bn-container {
          position: relative !important;
          z-index: 1 !important;
        }
        
        .bn-editor {
          min-height: 200px !important;
          padding: 8px !important;
        }
      `}</style>
      
      <Modal
      opened={isOpen}
      onClose={handleClose}
      closeOnClickOutside={false}
      closeOnEscape={false}
      title={
        <div className="flex items-center space-x-2 sm:space-x-3">
          <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <svg className="w-3 h-3 sm:w-4 sm:h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-gray-900">Edit Project</h3>
            <p className="text-xs sm:text-sm text-gray-500">Customize your project content</p>
          </div>
        </div>
      }
      size="xl"
      fullScreen={isMobile} // Full screen on mobile
      centered
      overlayProps={{
        backgroundOpacity: 0.55,
        blur: 3,
      }}
      styles={{
        content: {
          maxHeight: isMobile ? "100vh" : "90vh",
          borderRadius: isMobile ? "0px" : "16px",
          overflow: "hidden",
          margin: isMobile ? "0" : "auto",
        },
        header: {
          backgroundColor: "#f8fafc",
          borderBottom: "1px solid #e2e8f0",
          padding: isMobile ? "16px 16px" : "20px 24px",
        },
        body: {
          padding: isMobile ? "16px" : "24px",
          height: isMobile ? "calc(100vh - 120px)" : "calc(90vh - 140px)",
          display: "flex",
          flexDirection: "column",
          position: "relative",
          zIndex: 1,
        },
        root: {
          zIndex: 1000,
        },
      }}
    >
      <div className="space-y-4 sm:space-y-6 flex flex-col h-full">
        {/* Enhanced Title Input - Mobile Responsive */}
        <div className="flex-shrink-0">
          <TextInput
            label={
              <div className="flex items-center space-x-2 mb-2">
                <svg className="w-3 h-3 sm:w-4 sm:h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a.997.997 0 01-1.414 0l-7-7A1.997 1.997 0 013 12V7a4 4 0 014-4z" />
                </svg>
                <span className="font-medium text-gray-700 text-sm sm:text-base">Project Title</span>
              </div>
            }
            value={projectTitle}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="Enter an amazing project title..."
            size={isMobile ? "md" : "lg"}
            styles={{
              input: {
                borderRadius: isMobile ? "8px" : "12px",
                border: "2px solid #e2e8f0",
                fontSize: isMobile ? "14px" : "16px",
                padding: isMobile ? "10px 12px" : "12px 16px",
                transition: "all 0.2s",
                "&:focus": {
                  borderColor: "#3b82f6",
                  boxShadow: "0 0 0 3px rgba(59, 130, 246, 0.1)",
                },
              },
            }}
          />
        </div>

        {/* Enhanced Editor Container - Mobile Responsive */}
        <div className="flex-1 min-h-0">
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <div className="flex items-center space-x-2">
              <svg className="w-3 h-3 sm:w-4 sm:h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span className="font-medium text-gray-700 text-sm sm:text-base">Project Content</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={handleAddSampleImage}
                className="text-xs text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-2 py-1 rounded transition-colors"
              >
                + Image
              </button>
              <button
                onClick={handleClearContent}
                className="text-xs text-red-600 hover:text-red-800 bg-red-50 hover:bg-red-100 px-2 py-1 rounded transition-colors"
              >
                Clear All
              </button>
              <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-full">
                <span className="hidden sm:inline">Rich Editor</span>
                <span className="sm:hidden">Editor</span>
              </span>
            </div>
          </div>
          
          <div className="h-full border-2 border-gray-200 rounded-lg sm:rounded-xl overflow-hidden bg-white shadow-sm relative">
            <div className="h-full overflow-auto p-3 sm:p-6">
              <div className="min-h-[300px] relative">
                <BlockNoteView
                  editor={nestedEditor}
                  theme="light"
                  onChange={handleEditorChange}
                  slashMenu={true}
                  sideMenu={true}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Action Buttons - Mobile Responsive */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center pt-4 sm:pt-6 border-t border-gray-200 flex-shrink-0 space-y-3 sm:space-y-0">
          <div className="flex items-center space-x-2 text-xs sm:text-sm text-gray-500 order-2 sm:order-1">
            {hasChanges && (
              <>
                <div className="w-2 h-2 bg-orange-400 rounded-full animate-pulse"></div>
                <span>Unsaved changes</span>
              </>
            )}
          </div>
          
          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3 order-1 sm:order-2">
            <Button 
              variant="outline" 
              onClick={handleClose}
              size={isMobile ? "md" : "lg"}
              fullWidth={isMobile}
              styles={{
                root: {
                  borderRadius: isMobile ? "8px" : "10px",
                  border: "2px solid #e2e8f0",
                  color: "#64748b",
                  fontWeight: 500,
                  fontSize: isMobile ? "14px" : "16px",
                  "&:hover": {
                    backgroundColor: "#f1f5f9",
                    borderColor: "#cbd5e1",
                  },
                },
              }}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSave} 
              disabled={!hasChanges}
              size={isMobile ? "md" : "lg"}
              fullWidth={isMobile}
              styles={{
                root: {
                  background: hasChanges 
                    ? "linear-gradient(135deg, #3b82f6 0%, #6366f1 100%)"
                    : "#e2e8f0",
                  borderRadius: isMobile ? "8px" : "10px",
                  fontWeight: 600,
                  fontSize: isMobile ? "14px" : "16px",
                  color: hasChanges ? "white" : "#94a3b8",
                  border: "none",
                  "&:hover": {
                    background: hasChanges 
                      ? "linear-gradient(135deg, #2563eb 0%, #4f46e5 100%)"
                      : "#e2e8f0",
                    transform: hasChanges ? "translateY(-1px)" : "none",
                  },
                },
              }}
            >
              <div className="flex items-center justify-center space-x-2">
                <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>Save Changes</span>
              </div>
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  </>
  );
}
