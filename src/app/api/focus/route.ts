import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { taskId, duration } = body;

    if (!duration || typeof duration !== 'number') {
      return NextResponse.json(
        { error: 'Duration in seconds is required' },
        { status: 400 }
      );
    }

    const tId = taskId ? parseInt(taskId, 10) : null;
    const newSession = db.createFocusSession(
      isNaN(tId as number) ? null : tId,
      duration
    );

    return NextResponse.json(newSession, { status: 201 });
  } catch (error) {
    console.error('Error logging focus session:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
