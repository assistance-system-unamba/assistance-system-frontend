"use client";
import { AuthUser } from "@/features/auth/types/auth.types";
import { createContext, useContext, useState, ReactNode } from "react";

type UserContextType = {
  user: AuthUser;
  setUser: (user: AuthUser) => void;
};

// contexto inicial vacío
const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser>(null);

  return (
    <UserContext.Provider value={{ user, setUser }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser debe usarse dentro de UserProvider");
  }
  return context;
}
