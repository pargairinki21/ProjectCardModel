import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    
    // For now, we'll use localStorage simulation on the server
    // In a real app, this would save to a database
    
    // Store in a simple in-memory store (resets on server restart)
    (global as any).editorData = data;
    
    return NextResponse.json({ 
      success: true, 
      message: 'Editor content saved successfully',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error saving editor data:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to save editor content' },
      { status: 500 }
    );
  }
}
