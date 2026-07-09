export async function startMockServer(): Promise<void> {
  if (typeof window === "undefined") return;

  const [{ setupWorker }, { handlers }] = await Promise.all([
    import("msw/browser"),
    import("./handlers"),
  ]);

  const worker = setupWorker(...handlers);

  await worker.start({
    onUnhandledRequest: "bypass",
    quiet: true,
  });
}
