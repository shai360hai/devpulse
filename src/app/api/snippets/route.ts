import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const snippets = db.getSnippets();
    return NextResponse.json(snippets);
  } catch (error) {
    console.error('Error fetching snippets:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, description, code, language, tags } = body;

    if (!title || !code || !language) {
      return NextResponse.json(
        { error: 'Title, code, and language are required fields' },
        { status: 400 }
      );
    }

    const newSnippet = db.createSnippet({
      title,
      description: description || '',
      code,
      language,
      tags: Array.isArray(tags) ? tags : []
    });

    return NextResponse.json(newSnippet, { status: 201 });
  } catch (error) {
    console.error('Error creating snippet:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
