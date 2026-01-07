import { NextResponse } from 'next/server';
import { getCheckins, createCheckin, initDatabase } from '@/lib/db';

// Initialize database on first request
let dbInitialized = false;

async function ensureDatabaseInitialized() {
  if (!dbInitialized) {
    try {
      await initDatabase();
      dbInitialized = true;
    } catch (error) {
      console.error('Database initialization error:', error);
    }
  }
}

// GET /api/checkins - Get all checkins
export async function GET() {
  try {
    await ensureDatabaseInitialized();
    const checkins = await getCheckins();
    return NextResponse.json(checkins, { status: 200 });
  } catch (error) {
    console.error('Error in GET /api/checkins:', error);
    return NextResponse.json(
      { error: 'Failed to fetch checkins' },
      { status: 500 }
    );
  }
}

// POST /api/checkins - Create a new checkin
export async function POST(request) {
  try {
    await ensureDatabaseInitialized();
    const body = await request.json();
    const { date, content } = body;

    // Validate input
    if (!date || !content) {
      return NextResponse.json(
        { error: 'Date and content are required' },
        { status: 400 }
      );
    }

    // Validate date format (YYYY-MM-DD)
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date)) {
      return NextResponse.json(
        { error: 'Date must be in YYYY-MM-DD format' },
        { status: 400 }
      );
    }

    const checkin = await createCheckin(date, content);
    return NextResponse.json(checkin, { status: 201 });
  } catch (error) {
    console.error('Error in POST /api/checkins:', error);
    return NextResponse.json(
      { error: 'Failed to create checkin' },
      { status: 500 }
    );
  }
}

