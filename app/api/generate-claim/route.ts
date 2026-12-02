import { GoogleGenAI } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY is not configured in the server environment.' },
        { status: 503 }
      );
    }

    const body = await req.json();
    const {
      projectTitle,
      contractor,
      client,
      contractForm,
      sectionTitle,
      existingContent,
      delaySummary,
      evidenceRefs,
      quantumSummary
    } = body;

    if (!sectionTitle || !projectTitle) {
      return NextResponse.json(
        { error: 'Missing required sectionTitle or projectTitle.' },
        { status: 400 }
      );
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
    });

    const prompt = `You are a senior UK construction delay and quantum claims specialist drafting formal contractual prose compliant with the Society of Construction Law (SCL) Delay & Disruption Protocol (2nd Edition) and CPR Part 35.

Draft or refine ONLY the body paragraphs for section "${sectionTitle}".
Do not use markdown headings, bullet symbol asterisks, or conversational preamble — output clean, formal, paginated paragraphs suitable for direct inclusion in an Extension of Time & Loss/Expense submission.

Project: ${projectTitle}
Contractor: ${contractor || 'Main Contractor'}
Employer / Client: ${client || 'Employer'}
Contract Form: ${contractForm || 'NEC4 ECC'}
Quantum Summary: ${quantumSummary || 'N/A'}
Key Delay Events: ${delaySummary || 'Critical path slippage documented in programme comparison.'}
Contemporaneous Evidence References: ${evidenceRefs || 'Project correspondence and site diaries.'}

Current Draft to Refine:
${existingContent || '(Draft fresh section prose from the factual summary above.)'}`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt
    });

    const text = response.text?.trim();
    if (!text) {
      return NextResponse.json(
        { error: 'Gemini API returned an empty response.' },
        { status: 502 }
      );
    }

    return NextResponse.json({ text });
  } catch (err: any) {
    console.error('Error generating claim section:', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to generate claim section via Gemini API.' },
      { status: 502 }
    );
  }
}
