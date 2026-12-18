import "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      name?: string | null;
      role?: string;
      studioId?: string;
      studioName?: string;
    };
  }
  interface User {
    role?: string;
    studioId?: string;
    studioName?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: string;
    studioId?: string;
    studioName?: string;
  }
}
