/**
 * API service for communicating directly with the Python FastAPI backend
 * Endpoints:
 * - GET /
 * - POST /predict (request body: { commit_message })
 * - GET /github/{owner}/{repo}
 * - GET /release-notes/{owner}/{repo}
 * 
 * Automatically falls back to demonstration mode if the local FastAPI backend is offline.
 */

export function getApiBaseUrl() {
  return localStorage.getItem('fastapi_base_url') || import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';
}

export async function checkBackendStatus() {
  const baseUrl = getApiBaseUrl();
  try {
    const res = await fetch(`${baseUrl}/`, { method: 'GET', signal: AbortSignal.timeout(2500) });
    if (!res.ok) {
      throw new Error('FastAPI backend responded with status ' + res.status);
    }
    return await res.json();
  } catch (err: any) {
    console.warn(`FastAPI backend offline at ${baseUrl}. Using demo mode.`);
    return { status: 'offline (demo fallback active)' };
  }
}
export async function predictCommitMessage(commit_message: string) {
  const baseUrl = getApiBaseUrl();

  const res = await fetch(`${baseUrl}/predict`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ commit_message }),
  });

  if (!res.ok) {
    throw new Error(`Commit classification failed: ${res.status}`);
  }

  return await res.json();
}
export async function fetchAiReleaseNotes(owner: string, repo: string) {
  const baseUrl = getApiBaseUrl();

  const res = await fetch(
    `${baseUrl}/release-notes/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`
  );

  if (!res.ok) {
    throw new Error(`Release notes generation failed: ${res.status}`);
  }

  return await res.json();
}
export async function fetchGitHubCommits(owner: string, repo: string) {
  const baseUrl = getApiBaseUrl();

  const response = await fetch(
    `${baseUrl}/github/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch commits: ${response.status}`);
  }

  return await response.json();
}