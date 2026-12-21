// Reemplazo de `@clerk/react` que usa solo `npm run capturas`: la app arranca con una sesión de
// ejemplo, sin clave de Clerk ni red. Se inyecta con un alias de Vite; el repo del front no se toca.
// Vive fuera del chequeo de tipos de la landing (no tiene React instalado): ver tsconfig.json.
import type { ReactNode } from "react";

const usuario = {
  id: "user_capturas",
  fullName: "Casa Álamo",
  setProfileImage: async () => ({}),
};

export function ClerkProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export function useAuth() {
  return {
    isLoaded: true,
    isSignedIn: true,
    getToken: async () => "token-capturas",
    signOut: async () => {},
  };
}

export function useUser() {
  return { isLoaded: true, user: usuario };
}

function Avatar() {
  return (
    <span
      aria-hidden="true"
      style={{
        display: "inline-block",
        width: 28,
        height: 28,
        borderRadius: 999,
        background: "linear-gradient(135deg, #ff5b2e, #e0307a)",
      }}
    />
  );
}

export function UserButton({ children }: { children?: ReactNode }) {
  void children;
  return <Avatar />;
}
UserButton.MenuItems = ({ children }: { children?: ReactNode }) => <>{children}</>;
UserButton.Action = (_props: unknown) => null;

export const SignIn = () => null;
export const SignUp = () => null;
export const Waitlist = () => null;
