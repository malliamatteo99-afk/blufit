export type User = {
  id: string;
  email: string;
  displayName: string;
};

export type Sex = "M" | "F";

export type Profile = {
  birthDate: string; // "AAAA-MM-GG"
  sex: Sex;
  heightCm: number;
  restingHr: number | null;
  maxHr: number | null;
};

export type Me = {
  user: User;
  profile: Profile | null;
};

export type AuthState =
  | { status: "loading" }
  | { status: "anonymous" }
  | { status: "authenticated"; user: User; profile: Profile | null };

export type AuthContextValue = {
  state: AuthState;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  saveProfile: (profile: Profile) => Promise<void>;
};