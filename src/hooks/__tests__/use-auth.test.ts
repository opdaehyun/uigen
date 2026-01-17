import { renderHook, act, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, Mock } from "vitest";
import { useAuth } from "@/hooks/use-auth";

const mockPush = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

vi.mock("@/actions", () => ({
  signIn: vi.fn(),
  signUp: vi.fn(),
}));

vi.mock("@/lib/anon-work-tracker", () => ({
  getAnonWorkData: vi.fn(),
  clearAnonWork: vi.fn(),
}));

vi.mock("@/actions/get-projects", () => ({
  getProjects: vi.fn(),
}));

vi.mock("@/actions/create-project", () => ({
  createProject: vi.fn(),
}));

import { signIn as signInAction, signUp as signUpAction } from "@/actions";
import { getAnonWorkData, clearAnonWork } from "@/lib/anon-work-tracker";
import { getProjects } from "@/actions/get-projects";
import { createProject } from "@/actions/create-project";

describe("useAuth", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("initial state", () => {
    it("should return isLoading as false initially", () => {
      const { result } = renderHook(() => useAuth());

      expect(result.current.isLoading).toBe(false);
    });

    it("should return signIn and signUp functions", () => {
      const { result } = renderHook(() => useAuth());

      expect(typeof result.current.signIn).toBe("function");
      expect(typeof result.current.signUp).toBe("function");
    });
  });

  describe("signIn", () => {
    it("should set isLoading to true during sign in", async () => {
      let resolveSignIn: (value: { success: boolean }) => void;
      (signInAction as Mock).mockImplementation(
        () =>
          new Promise((resolve) => {
            resolveSignIn = resolve;
          })
      );
      (getAnonWorkData as Mock).mockReturnValue(null);
      (getProjects as Mock).mockResolvedValue([]);
      (createProject as Mock).mockResolvedValue({ id: "new-project-id" });

      const { result } = renderHook(() => useAuth());

      let signInPromise: Promise<any>;
      act(() => {
        signInPromise = result.current.signIn("test@example.com", "password123");
      });

      expect(result.current.isLoading).toBe(true);

      await act(async () => {
        resolveSignIn!({ success: true });
        await signInPromise;
      });

      expect(result.current.isLoading).toBe(false);
    });

    it("should return success result on successful sign in", async () => {
      (signInAction as Mock).mockResolvedValue({ success: true });
      (getAnonWorkData as Mock).mockReturnValue(null);
      (getProjects as Mock).mockResolvedValue([]);
      (createProject as Mock).mockResolvedValue({ id: "new-project-id" });

      const { result } = renderHook(() => useAuth());

      let signInResult: { success: boolean; error?: string };
      await act(async () => {
        signInResult = await result.current.signIn(
          "test@example.com",
          "password123"
        );
      });

      expect(signInResult!.success).toBe(true);
    });

    it("should return error result on failed sign in", async () => {
      (signInAction as Mock).mockResolvedValue({
        success: false,
        error: "Invalid credentials",
      });

      const { result } = renderHook(() => useAuth());

      let signInResult: { success: boolean; error?: string };
      await act(async () => {
        signInResult = await result.current.signIn(
          "test@example.com",
          "wrongpassword"
        );
      });

      expect(signInResult!.success).toBe(false);
      expect(signInResult!.error).toBe("Invalid credentials");
    });

    it("should not call handlePostSignIn on failed sign in", async () => {
      (signInAction as Mock).mockResolvedValue({
        success: false,
        error: "Invalid credentials",
      });

      const { result } = renderHook(() => useAuth());

      await act(async () => {
        await result.current.signIn("test@example.com", "wrongpassword");
      });

      expect(getAnonWorkData).not.toHaveBeenCalled();
      expect(mockPush).not.toHaveBeenCalled();
    });

    it("should set isLoading to false even if sign in fails", async () => {
      (signInAction as Mock).mockRejectedValue(new Error("Network error"));

      const { result } = renderHook(() => useAuth());

      await act(async () => {
        try {
          await result.current.signIn("test@example.com", "password123");
        } catch {
          // Expected to throw
        }
      });

      expect(result.current.isLoading).toBe(false);
    });
  });

  describe("signUp", () => {
    it("should set isLoading to true during sign up", async () => {
      let resolveSignUp: (value: { success: boolean }) => void;
      (signUpAction as Mock).mockImplementation(
        () =>
          new Promise((resolve) => {
            resolveSignUp = resolve;
          })
      );
      (getAnonWorkData as Mock).mockReturnValue(null);
      (getProjects as Mock).mockResolvedValue([]);
      (createProject as Mock).mockResolvedValue({ id: "new-project-id" });

      const { result } = renderHook(() => useAuth());

      let signUpPromise: Promise<any>;
      act(() => {
        signUpPromise = result.current.signUp("test@example.com", "password123");
      });

      expect(result.current.isLoading).toBe(true);

      await act(async () => {
        resolveSignUp!({ success: true });
        await signUpPromise;
      });

      expect(result.current.isLoading).toBe(false);
    });

    it("should return success result on successful sign up", async () => {
      (signUpAction as Mock).mockResolvedValue({ success: true });
      (getAnonWorkData as Mock).mockReturnValue(null);
      (getProjects as Mock).mockResolvedValue([]);
      (createProject as Mock).mockResolvedValue({ id: "new-project-id" });

      const { result } = renderHook(() => useAuth());

      let signUpResult: { success: boolean; error?: string };
      await act(async () => {
        signUpResult = await result.current.signUp(
          "test@example.com",
          "password123"
        );
      });

      expect(signUpResult!.success).toBe(true);
    });

    it("should return error result when email already exists", async () => {
      (signUpAction as Mock).mockResolvedValue({
        success: false,
        error: "Email already registered",
      });

      const { result } = renderHook(() => useAuth());

      let signUpResult: { success: boolean; error?: string };
      await act(async () => {
        signUpResult = await result.current.signUp(
          "existing@example.com",
          "password123"
        );
      });

      expect(signUpResult!.success).toBe(false);
      expect(signUpResult!.error).toBe("Email already registered");
    });

    it("should return error result when password is too short", async () => {
      (signUpAction as Mock).mockResolvedValue({
        success: false,
        error: "Password must be at least 8 characters",
      });

      const { result } = renderHook(() => useAuth());

      let signUpResult: { success: boolean; error?: string };
      await act(async () => {
        signUpResult = await result.current.signUp("test@example.com", "short");
      });

      expect(signUpResult!.success).toBe(false);
      expect(signUpResult!.error).toBe("Password must be at least 8 characters");
    });

    it("should not call handlePostSignIn on failed sign up", async () => {
      (signUpAction as Mock).mockResolvedValue({
        success: false,
        error: "Email already registered",
      });

      const { result } = renderHook(() => useAuth());

      await act(async () => {
        await result.current.signUp("existing@example.com", "password123");
      });

      expect(getAnonWorkData).not.toHaveBeenCalled();
      expect(mockPush).not.toHaveBeenCalled();
    });

    it("should set isLoading to false even if sign up fails", async () => {
      (signUpAction as Mock).mockRejectedValue(new Error("Network error"));

      const { result } = renderHook(() => useAuth());

      await act(async () => {
        try {
          await result.current.signUp("test@example.com", "password123");
        } catch {
          // Expected to throw
        }
      });

      expect(result.current.isLoading).toBe(false);
    });
  });

  describe("handlePostSignIn - anonymous work flow", () => {
    it("should save anonymous work and redirect to new project", async () => {
      const anonWork = {
        messages: [{ role: "user", content: "Hello" }],
        fileSystemData: { "/App.jsx": "code" },
      };
      (signInAction as Mock).mockResolvedValue({ success: true });
      (getAnonWorkData as Mock).mockReturnValue(anonWork);
      (createProject as Mock).mockResolvedValue({ id: "anon-project-id" });

      const { result } = renderHook(() => useAuth());

      await act(async () => {
        await result.current.signIn("test@example.com", "password123");
      });

      expect(createProject).toHaveBeenCalledWith({
        name: expect.stringMatching(/^Design from/),
        messages: anonWork.messages,
        data: anonWork.fileSystemData,
      });
      expect(clearAnonWork).toHaveBeenCalled();
      expect(mockPush).toHaveBeenCalledWith("/anon-project-id");
    });

    it("should not save anonymous work if messages array is empty", async () => {
      (signInAction as Mock).mockResolvedValue({ success: true });
      (getAnonWorkData as Mock).mockReturnValue({
        messages: [],
        fileSystemData: {},
      });
      (getProjects as Mock).mockResolvedValue([]);
      (createProject as Mock).mockResolvedValue({ id: "new-project-id" });

      const { result } = renderHook(() => useAuth());

      await act(async () => {
        await result.current.signIn("test@example.com", "password123");
      });

      expect(clearAnonWork).not.toHaveBeenCalled();
      expect(getProjects).toHaveBeenCalled();
    });

    it("should not save anonymous work if anonWork is null", async () => {
      (signInAction as Mock).mockResolvedValue({ success: true });
      (getAnonWorkData as Mock).mockReturnValue(null);
      (getProjects as Mock).mockResolvedValue([]);
      (createProject as Mock).mockResolvedValue({ id: "new-project-id" });

      const { result } = renderHook(() => useAuth());

      await act(async () => {
        await result.current.signIn("test@example.com", "password123");
      });

      expect(clearAnonWork).not.toHaveBeenCalled();
      expect(getProjects).toHaveBeenCalled();
    });
  });

  describe("handlePostSignIn - existing projects flow", () => {
    it("should redirect to most recent project if exists", async () => {
      (signInAction as Mock).mockResolvedValue({ success: true });
      (getAnonWorkData as Mock).mockReturnValue(null);
      (getProjects as Mock).mockResolvedValue([
        { id: "project-1", name: "Recent Project" },
        { id: "project-2", name: "Older Project" },
      ]);

      const { result } = renderHook(() => useAuth());

      await act(async () => {
        await result.current.signIn("test@example.com", "password123");
      });

      expect(mockPush).toHaveBeenCalledWith("/project-1");
      expect(createProject).not.toHaveBeenCalled();
    });
  });

  describe("handlePostSignIn - no projects flow", () => {
    it("should create new project if no projects exist", async () => {
      (signInAction as Mock).mockResolvedValue({ success: true });
      (getAnonWorkData as Mock).mockReturnValue(null);
      (getProjects as Mock).mockResolvedValue([]);
      (createProject as Mock).mockResolvedValue({ id: "new-project-id" });

      const { result } = renderHook(() => useAuth());

      await act(async () => {
        await result.current.signIn("test@example.com", "password123");
      });

      expect(createProject).toHaveBeenCalledWith({
        name: expect.stringMatching(/^New Design #\d+$/),
        messages: [],
        data: {},
      });
      expect(mockPush).toHaveBeenCalledWith("/new-project-id");
    });
  });

  describe("handlePostSignIn - signUp flow", () => {
    it("should handle post sign in after successful sign up", async () => {
      const anonWork = {
        messages: [{ role: "user", content: "Build a form" }],
        fileSystemData: { "/App.jsx": "form code" },
      };
      (signUpAction as Mock).mockResolvedValue({ success: true });
      (getAnonWorkData as Mock).mockReturnValue(anonWork);
      (createProject as Mock).mockResolvedValue({ id: "signup-project-id" });

      const { result } = renderHook(() => useAuth());

      await act(async () => {
        await result.current.signUp("newuser@example.com", "password123");
      });

      expect(createProject).toHaveBeenCalledWith({
        name: expect.stringMatching(/^Design from/),
        messages: anonWork.messages,
        data: anonWork.fileSystemData,
      });
      expect(clearAnonWork).toHaveBeenCalled();
      expect(mockPush).toHaveBeenCalledWith("/signup-project-id");
    });

    it("should create new project for new user with no anon work", async () => {
      (signUpAction as Mock).mockResolvedValue({ success: true });
      (getAnonWorkData as Mock).mockReturnValue(null);
      (getProjects as Mock).mockResolvedValue([]);
      (createProject as Mock).mockResolvedValue({ id: "brand-new-project-id" });

      const { result } = renderHook(() => useAuth());

      await act(async () => {
        await result.current.signUp("newuser@example.com", "password123");
      });

      expect(createProject).toHaveBeenCalledWith({
        name: expect.stringMatching(/^New Design #\d+$/),
        messages: [],
        data: {},
      });
      expect(mockPush).toHaveBeenCalledWith("/brand-new-project-id");
    });
  });

  describe("concurrent operations", () => {
    it("should handle multiple sign in attempts correctly", async () => {
      (signInAction as Mock).mockResolvedValue({ success: true });
      (getAnonWorkData as Mock).mockReturnValue(null);
      (getProjects as Mock).mockResolvedValue([{ id: "project-1" }]);

      const { result } = renderHook(() => useAuth());

      await act(async () => {
        const promise1 = result.current.signIn("test@example.com", "password1");
        const promise2 = result.current.signIn("test@example.com", "password2");
        await Promise.all([promise1, promise2]);
      });

      expect(signInAction).toHaveBeenCalledTimes(2);
    });
  });
});
