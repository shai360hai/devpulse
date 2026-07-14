import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const snippetId = parseInt(id, 10);

    if (isNaN(snippetId)) {
      return NextResponse.json({ error: 'Invalid ID format' }, { status: 400 });
    }

    const deleted = db.deleteSnippet(snippetId);
    if (!deleted) {
      return NextResponse.json({ error: 'Snippet not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting snippet:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
