"use client";

import React, { useState } from "react";
import { ProjectCardBlockProps } from "./types";
import { ProjectCardModal } from "./ProjectCardModal";

export function ProjectCardComponent({ block, editor }: ProjectCardBlockProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { title, previewImage, content } = block.props;

  const handleCardClick = () => {
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
  };

  const handleContentUpdate = (newContent: any[], newTitle: string) => {
    // Extract first image from content for preview
    const firstImage = newContent.find(
      (block) => block.type === "image" && block.props?.url
    );
    const newPreviewImage = firstImage?.props?.url || "";

    // Update the block props
    editor.updateBlock(block, {
      props: {
        title: newTitle,
        content: newContent,
        previewImage: newPreviewImage,
      },
    });
  };

  return (
    <>
      <div
        className="project-card group bg-white border border-gray-200 rounded-lg sm:rounded-xl p-4 sm:p-6 cursor-pointer hover:shadow-xl hover:border-blue-300 transition-all duration-300 transform hover:-translate-y-1 mb-4 sm:mb-6"
        onClick={handleCardClick}
      >
        <div className="flex items-start space-x-4 sm:space-x-6">
          {/* Preview Image or Placeholder - Mobile Responsive */}
          <div className="flex-shrink-0">
            {previewImage ? (
              <div className="relative">
                <img
                  src={previewImage}
                  alt={title}
                  className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-lg shadow-md"
                />
                <div className="absolute inset-0 bg-blue-500 opacity-0 group-hover:opacity-10 rounded-lg transition-opacity duration-300"></div>
              </div>
            ) : (
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg flex items-center justify-center shadow-md">
                <svg
                  className="w-6 h-6 sm:w-8 sm:h-8 text-blue-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                  />
                </svg>
              </div>
            )}
          </div>

          {/* Content - Mobile Responsive */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0 pr-2">
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 truncate group-hover:text-blue-600 transition-colors duration-200">
                  {title}
                </h3>
                <p className="text-xs sm:text-sm text-gray-500 mt-1 sm:mt-2 flex items-center">
                  <svg className="w-3 h-3 sm:w-4 sm:h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  <span className="hidden sm:inline">Click to edit project details</span>
                  <span className="sm:hidden">Tap to edit</span>
                </p>
                
                {/* Content Preview - Mobile Responsive */}
                {content && content.length > 0 && (
                  <div className="mt-2 sm:mt-3">
                    <div className="flex flex-wrap items-center gap-1 sm:gap-2 text-xs text-gray-400">
                      <span className="bg-gray-100 px-2 py-1 rounded-full">
                        {content.length} block{content.length !== 1 ? 's' : ''}
                      </span>
                      {previewImage && (
                        <span className="bg-green-100 text-green-600 px-2 py-1 rounded-full">
                          <span className="hidden sm:inline">Has image</span>
                          <span className="sm:hidden">📷</span>
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Arrow Icon - Mobile Responsive */}
              <div className="flex-shrink-0">
                <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gray-50 group-hover:bg-blue-50 rounded-full flex items-center justify-center transition-colors duration-200">
                  <svg
                    className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 group-hover:text-blue-500 transition-colors duration-200"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Border Animation */}
        <div className="h-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full mt-3 sm:mt-4 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>
      </div>

      <ProjectCardModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        title={title}
        content={content}
        onUpdate={handleContentUpdate}
      />
    </>
  );
}
