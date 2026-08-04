import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type User = {
  name: string;
  email: string;
  phone: string;
  membership: string;
  initials: string;
};

const DEFAULT_USER: User = {
  name: "Ananya Sharma",
  email: "ananya.sharma@gmail.com",
  phone: "+91 98450 21134",
  membership: "Premium User",
  initials: "AS",
};

const KEY = "medwise.user";

type AuthValue = {
  user: User | null;
  ready: boolean;
  login: (email?: string, name?: string) => void;
  logout: () => void;
  update: (patch: Partial<User>) => void;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setUser(JSON.parse(raw) as User);
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);

  const value = useMemo<AuthValue>(
    () => ({
      user,
      ready,
      login: (email, name) => {
        const next: User = {
          ...DEFAULT_USER,
          ...(email ? { email } : {}),
          ...(name
            ? {
                name,
                initials: name
                  .split(" ")
                  .map((p) => p[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase(),
              }
            : {}),
        };
        localStorage.setItem(KEY, JSON.stringify(next));
        setUser(next);
      },
      logout: () => {
        localStorage.removeItem(KEY);
        setUser(null);
      },
      update: (patch) =>
        setUser((prev) => {
          if (!prev) return prev;
          const next = { ...prev, ...patch };
          localStorage.setItem(KEY, JSON.stringify(next));
          return next;
        }),
    }),
    [user, ready],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
