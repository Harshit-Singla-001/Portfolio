import fs from 'node:fs';
import path from 'node:path';
import { NextRequest } from 'next/server';
import { getRoleById } from '@/lib/data';

async function fetchPdfFromGitHub(url: string): Promise<ArrayBuffer | null> {
  const headers: Record<string, string> = {
    Accept: 'application/pdf, application/octet-stream',
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  try {
    const res = await fetch(url, {
      headers,
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    return await res.arrayBuffer();
  } catch {
    return null;
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: { role: string } }
) {
  const role = getRoleById(params.role);
  if (!role) {
    return new Response('Role not found', { status: 404 });
  }

  const localCandidates = [
    path.join(process.cwd(), 'public', 'resumes', role.pdfFilename),
    path.join(process.cwd(), 'public', 'resumes', 'resume.pdf'),
  ];
  for (const localPdfPath of localCandidates) {
    if (fs.existsSync(localPdfPath)) {
      const fileBuffer = fs.readFileSync(localPdfPath);
      return new Response(fileBuffer, {
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="${role.pdfFilename}"`,
          'Cache-Control': 'public, max-age=300',
        },
      });
    }
  }

  const reportsRepo = process.env.GITHUB_REPORTS_REPO?.trim();
  const branch = process.env.GITHUB_REPORTS_BRANCH?.trim() || 'main';

  if (reportsRepo) {
    const candidates = [
      `https://raw.githubusercontent.com/${reportsRepo}/${branch}/resumes/${role.pdfFilename}`,
      `https://raw.githubusercontent.com/${reportsRepo}/${branch}/${role.pdfFilename}`,
      `https://raw.githubusercontent.com/${reportsRepo}/${branch}/resumes/resume.pdf`,
      `https://raw.githubusercontent.com/${reportsRepo}/${branch}/resume.pdf`,
    ];

    for (const url of candidates) {
      const pdf = await fetchPdfFromGitHub(url);
      if (pdf) {
        return new Response(pdf, {
          headers: {
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename="${role.pdfFilename}"`,
            'Cache-Control': 'public, max-age=300',
          },
        });
      }
    }
  }

  // Fallback to print-ready HTML resume if no PDF has been uploaded yet
  return Response.redirect(new URL(`/resume/${role.id}`, req.url), 307);
}
