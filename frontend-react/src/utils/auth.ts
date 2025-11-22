/**
 * Утилиты для работы с авторизацией
 */

const API_BASE_URL = {
  python: 'http://localhost:8000',
  nodejs: 'http://localhost:8001'
};

export interface LoginResponse {
  token: string;
  username: string;
  expires_in: number;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export async function login(
  credentials: LoginCredentials,
  backend: 'python' | 'nodejs' = 'python'
): Promise<LoginResponse> {
  const response = await fetch(`${API_BASE_URL[backend]}/api/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(credentials)
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Ошибка авторизации');
  }

  return response.json();
}

export async function verifyToken(
  token: string,
  backend: 'python' | 'nodejs' = 'python'
): Promise<{ valid: boolean; username?: string }> {
  const response = await fetch(`${API_BASE_URL[backend]}/api/auth/verify`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ token })
  });

  if (!response.ok) {
    return { valid: false };
  }

  return response.json();
}


