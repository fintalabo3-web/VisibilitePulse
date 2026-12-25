import { createStart } from "@tanstack/react-start";
import { errorCaptureFunctionMiddleware, errorCaptureRequestMiddleware } from "@/lib/error-capture";

// Base44 middleware is deliberately removed: the migrated app must not depend on
// Base44 headers or services for normal requests. Authenticated Supabase actions
// attach and verify the Supabase access token in supabase-user-middleware.
export const startInstance = createStart(() => ({
  requestMiddleware: [errorCaptureRequestMiddleware],
  functionMiddleware: [errorCaptureFunctionMiddleware],
}));
