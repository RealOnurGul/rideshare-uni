/** Tells the user why an action was refused, in the server's own words. */
export async function showError(res: Response) {
  const data = await res.json().catch(() => null);
  alert(data?.error || "Something went wrong. Please try again.");
}
