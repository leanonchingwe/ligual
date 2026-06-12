import { StreamVideoClient } from "@stream-io/video-react-native-sdk";

// Get Stream token from API
export async function getStreamToken(userId: string): Promise<{ apiKey: string; userId: string; token: string }> {
  const response = await fetch("/api/stream/token", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId }),
  });

  if (!response.ok) {
    throw new Error("Failed to get Stream token");
  }

  return response.json();
}

// Create Stream client
export function createStreamClient(
  apiKey: string,
  userId: string,
  token: string,
  userName?: string,
  userImage?: string
): StreamVideoClient {
  return StreamVideoClient.getOrCreateInstance({
    apiKey,
    user: {
      id: userId,
      name: userName || `learner-${userId}`,
      image: userImage,
    },
    token,
  });
}