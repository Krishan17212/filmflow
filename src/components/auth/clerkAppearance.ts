// Makes Clerk's sign in / sign up cards match the Cinematic theme
export const clerkAppearance = {
  variables: {
    colorPrimary: "var(--primary)",
    colorPrimaryForeground: "var(--primary-foreground)",
    colorBackground: "var(--card)",
    colorForeground: "var(--foreground)",
    colorMuted: "var(--secondary)",
    colorMutedForeground: "var(--muted-foreground)",
    colorInput: "var(--secondary)",
    colorInputForeground: "var(--foreground)",
    colorBorder: "var(--border)",
    colorDanger: "var(--destructive)",
    borderRadius: "0.75rem",
    fontFamily: "var(--font-sans)",
  },
  elements: {
    rootBox: "w-full max-w-[400px]",
    cardBox: "w-full rounded-[20px] border border-border shadow-[var(--soft)]",
    headerTitle: "text-xl font-extrabold",
  },
};
