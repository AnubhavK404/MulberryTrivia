export {}
// Type declarations to align TypeScript with the Reddit/DevVit environment
// This makes the Devvit global available for TS without requiring explicit imports.
declare global {
  // Global Devvit object used as the React.createElement factory when running inside DevVit
  var Devvit: {
    createElement: any;
    Fragment: any;
  };
  // DevvitHost integration surface in the browser window for realtime features
  interface Window {
    devvit?: {
      connectRealtime: (channel: string, onEvent: (event: any) => void) => () => void;
    };
  }
}
