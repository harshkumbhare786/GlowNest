import type { ReactNode } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ShopProvider } from "@/components/shop-provider";
import { AuthPage } from "@/pages/auth-page";

const navigateMock = vi.fn();
const registerMock = vi.fn();
const loginMock = vi.fn();
const googleAuthMock = vi.fn();
const signInWithGooglePopupMock = vi.fn();

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to, ...props }: { children: ReactNode; to: string }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
  useNavigate: () => navigateMock,
}));

vi.mock("@/lib/firebase", () => ({
  signInWithGooglePopup: () => signInWithGooglePopupMock(),
}));

vi.mock("@/lib/api", () => ({
  getAuthToken: () => null,
  setAuthToken: (token: string | null) => {
    if (token) localStorage.setItem("glownest.token", token);
    else localStorage.removeItem("glownest.token");
  },
  authApi: {
    register: (payload: unknown) => registerMock(payload),
    login: (payload: unknown) => loginMock(payload),
    googleAuth: (idToken: string) => googleAuthMock(idToken),
    requestPasswordResetOtp: vi.fn(),
    verifyResetOtp: vi.fn(),
    resetPassword: vi.fn(),
    getMe: vi.fn(),
    updateMe: vi.fn(),
    uploadAvatar: vi.fn(),
    removeAvatar: vi.fn(),
    uploadImage: vi.fn(),
  },
}));

function renderAuth(initialMode: "signin" | "signup" = "signin") {
  return render(
    <ShopProvider>
      <AuthPage initialMode={initialMode} />
    </ShopProvider>,
  );
}

describe("AuthPage", () => {
  beforeEach(() => {
    localStorage.clear();
    navigateMock.mockReset();
    registerMock.mockReset();
    loginMock.mockReset();
    googleAuthMock.mockReset();
    signInWithGooglePopupMock.mockReset();
  });

  it("renders sign-in form and Google sign-in button by default", () => {
    renderAuth("signin");

    expect(screen.getByRole("button", { name: /sign in with google/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /forgot password/i })).toHaveAttribute("href", "/forgot-password");
  });

  it("validates 10-digit phone number and strong password on signup", () => {
    renderAuth("signup");

    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: "Riya Verma" } });
    fireEvent.change(screen.getByLabelText(/email address/i), { target: { value: "riya@example.com" } });
    fireEvent.change(screen.getByLabelText(/phone number/i), { target: { value: "12345" } });
    fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: "weak" } });
    fireEvent.change(screen.getByLabelText(/confirm password/i), { target: { value: "different" } });

    fireEvent.click(screen.getByRole("button", { name: /^create account$/i }));

    expect(registerMock).not.toHaveBeenCalled();
    expect(screen.getByText(/phone number must be exactly 10 digits/i)).toBeInTheDocument();
    expect(screen.getByText(/use 8\+ chars with uppercase, lowercase, and a number/i)).toBeInTheDocument();
    expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument();
  });

  it("registers a new user through the backend API when all fields are valid", async () => {
    registerMock.mockResolvedValue({
      token: "jwt-token-123",
      user: {
        id: "mongo-user-1",
        name: "Riya Verma",
        email: "riya@example.com",
        phone: "9876543210",
        role: "customer",
        provider: "email",
      },
    });

    renderAuth("signup");

    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: "Riya Verma" } });
    fireEvent.change(screen.getByLabelText(/email address/i), { target: { value: "riya@example.com" } });
    fireEvent.change(screen.getByLabelText(/phone number/i), { target: { value: "9876543210" } });
    fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: "Secret123" } });
    fireEvent.change(screen.getByLabelText(/confirm password/i), { target: { value: "Secret123" } });

    fireEvent.click(screen.getByRole("button", { name: /^create account$/i }));

    await waitFor(() => {
      expect(registerMock).toHaveBeenCalledWith({
        name: "Riya Verma",
        email: "riya@example.com",
        phone: "9876543210",
        password: "Secret123",
      });
      expect(navigateMock).toHaveBeenCalledWith({ to: "/account" });
    });

    expect(localStorage.getItem("glownest.token")).toBe("jwt-token-123");
  });

  it("signs in with Firebase Google Auth and verifies token on backend", async () => {
    signInWithGooglePopupMock.mockResolvedValue({
      idToken: "firebase-id-token",
      name: "Ananya Sharma",
      email: "ananya.sharma@gmail.com",
    });
    googleAuthMock.mockResolvedValue({
      token: "jwt-google-456",
      user: {
        id: "mongo-user-2",
        name: "Ananya Sharma",
        email: "ananya.sharma@gmail.com",
        phone: "",
        role: "customer",
        provider: "google",
      },
    });

    renderAuth("signin");

    fireEvent.click(screen.getByRole("button", { name: /sign in with google/i }));

    await waitFor(() => {
      expect(signInWithGooglePopupMock).toHaveBeenCalledTimes(1);
      expect(googleAuthMock).toHaveBeenCalledWith("firebase-id-token");
      expect(navigateMock).toHaveBeenCalledWith({ to: "/account" });
    });

    expect(localStorage.getItem("glownest.token")).toBe("jwt-google-456");
  });
});
