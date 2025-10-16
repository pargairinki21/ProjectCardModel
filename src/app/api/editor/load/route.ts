import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Retrieve from in-memory store
    const data = (global as any).editorData || {
      editorContent: [],
      projectCards: []
    };
    
    return NextResponse.json({ 
      success: true, 
      data,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error loading editor data:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to load editor content' },
      { status: 500 }
    );
  }
}
