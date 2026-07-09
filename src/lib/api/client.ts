const API_DELAY_MS = 120;

function delay(ms = API_DELAY_MS): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function simulateApi<T>(operation: () => Promise<T>): Promise<T> {
  await delay();
  return operation();
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "Ocorreu um erro inesperado.";
}
